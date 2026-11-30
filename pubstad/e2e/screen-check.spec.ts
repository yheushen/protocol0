// pnpm check:screens: opens each of the 15 screens of the boards in the real window at 1280 by 800,
// with the example groups, and runs 3 checks on each. It also opens the screens of Flood Relief Network (boards
// FlagHome, FlagOverview, FlagDecide, FlagKeep, FlagMembers, FlagTeams, FlagHelper, FlagYou) and the decisions of
// Bay Fishers Co-op (FlagFishers) and Greenfield Land Trust (FlagLand). The 3 checks: no line ends with 1 word alone, no text spills
// out of its box, and every set of squares keeps the canvas rule: the rows of a set are equal, except that the
// last row may be shorter, and a row never holds 1 square alone. The rule is canvasFault of src/parts/canvas.ts, the same
// function that the unit tests check. It saves a screenshot of each screen to docs/screens/ so the screens can be
// compared with the boards. A second test shows that the square check fails the sets that break the rule.
import { test, expect, type Page } from '@playwright/test';
import { readFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch, withExamples } from './launch';
import { canvasFault } from '../src/parts/canvas';

const ROOT = resolve(__dirname, '..', '..');
const CHECKS = resolve(__dirname, 'checks');
const SHOTS = resolve(ROOT, 'docs', 'screens');
const fn = (file: string, name: string) => `(() => { ${readFileSync(resolve(CHECKS, file), 'utf8').replace(/export const/g, 'const')}; return ${name}(); })()`;
const LONE = fn('lone-words.js', 'findLoneWords');
const SPILLS = fn('spills.js', 'findSpills');

/** Every set of squares: the number of squares on each row, row by row. A pass keeps the canvas rule (canvasFault is ''). */
// A set of squares is any element whose children are all squares (each square carries data-signed),
// so the standard squares, the small grids of Your groups and the map of the overview are all found.
const ROWS = `(() => [...document.querySelectorAll('body *')].filter((s) => s.offsetParent !== null && s.children.length > 1 && [...s.children].every((c) => c.hasAttribute('data-signed'))).map((s) => {
  const tops = new Map();
  for (const c of s.children) { const t = Math.round(c.getBoundingClientRect().top); tops.set(t, (tops.get(t) || 0) + 1); }
  return { id: s.getAttribute('data-testid') || '', rows: [...tops.keys()].sort((a, b) => a - b).map((k) => tops.get(k)) };
}))()`;

interface SquareSet { id: string; rows: number[] }
interface Result { screen: string; lone: string[]; spills: string[]; squares: (SquareSet & { fault: string })[] }

/** The sets of squares that break the canvas rule, each with the reason. */
const breaksCanvas = (sets: SquareSet[]) => sets.map((x) => ({ ...x, fault: canvasFault(x.rows) })).filter((x) => x.fault !== '');
const results: Result[] = [];

async function check(page: Page, name: string): Promise<void> {
  await page.waitForTimeout(400);
  await page.evaluate(() => document.fonts.ready);
  const lone = (await page.evaluate(LONE)) as string[];
  const spills = (await page.evaluate(SPILLS)) as string[];
  const sets = (await page.evaluate(ROWS)) as SquareSet[];
  const squares = breaksCanvas(sets);
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: resolve(SHOTS, `${name}.png`) });
  results.push({ screen: name, lone, spills, squares });
  console.log(`${name}: ${lone.length} lone words, ${spills.length} spills, ${squares.length} sets of squares that break the canvas rule (of ${sets.length} sets)`);
}

test('the 15 screens pass the lone word, spill and square checks at 1280 by 800', async () => {
  // Screen 8, the first start, needs a fresh data folder with no key.
  const fresh = await launch();
  try {
    await fresh.page.setViewportSize({ width: 1280, height: 800 });
    await fresh.page.getByTestId('make-key').waitFor();
    await check(fresh.page, '08-first-start');
  } finally {
    await fresh.app.close();
  }

  const { app, page } = await launch();
  try {
    await page.setViewportSize({ width: 1280, height: 800 });
    await withExamples(page);
    const t = (id: string) => page.getByTestId(id).first();
    await t('nav.groups').click();
    await check(page, '01-home');

    await t('side.group.flood').click();
    await t('tab-overview').click();
    await check(page, '02-overview');
    await t('tab-decide').click();
    await check(page, '03-decide');
    await t('tab-keep').click();
    await check(page, '10-keep');
    await t('tab-members').click();
    await check(page, '11-members');
    await t('tab-teams').click();
    await check(page, '12-teams');
    await t('tab-helper').click();
    await check(page, '13-helper');

    await t('side.group.fishers').click();
    await t('tab-decide').click();
    await check(page, '14-fishers');
    await t('side.group.land').click();
    await t('tab-decide').click();
    await check(page, '15-land');

    await t('side.group.riders').click();
    await t('tab-talk').click();
    const mods = page.getByTestId('p.openMods');
    if (await mods.count()) await mods.first().click();
    await check(page, '04-talk');
    await t('tab-decide').click();
    await check(page, '05-appeal');
    await t('tab-record').click();
    await check(page, '06-record');

    await t('nav.you').click();
    await check(page, '07-you');
    await t('nav.groups').click();
    await t('tab-join').click();
    await check(page, '09-join');
  } finally {
    await app.close();
  }

  const bad = results.filter((r) => r.lone.length || r.spills.length || r.squares.length);
  for (const r of bad) {
    for (const x of r.lone) console.log(`  ${r.screen} lone word: ${x}`);
    for (const x of r.spills) console.log(`  ${r.screen} spill: ${x}`);
    for (const x of r.squares) console.log(`  ${r.screen} squares ${x.id || '(no id)'}: rows ${x.rows.join(', ')}: ${x.fault}`);
  }
  expect(results).toHaveLength(15);
  expect(bad.map((r) => r.screen), 'screens that fail a check').toEqual([]);
});

test('the square check fails a set with unequal rows before its last row and a last row of 1 square, and passes a canvas set', async () => {
  // 5 sets drawn in the real window, each square placed on its row by the grid, then measured by the same ROWS as above.
  const { app, page } = await launch();
  try {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByTestId('make-key').waitFor();
    const draw: Record<string, number[]> = {
      'canvas-unequal': [8, 7, 8],
      'canvas-lone': [8, 8, 8, 8, 8, 1],
      'canvas-longer': [6, 6, 8],
      'canvas-town': [7, 7, 7, 7, 7, 6],
      'canvas-equal': [8, 8, 8],
    };
    await page.evaluate((sets) => {
      const box = document.createElement('div');
      box.setAttribute('data-testid', 'canvas-sets');
      box.style.cssText = 'position: absolute; left: 0; top: 0; background: #ffffff; padding: 8px; display: flex; gap: 16px; z-index: 10;';
      for (const [id, rows] of Object.entries(sets)) {
        const set = document.createElement('div');
        set.setAttribute('data-testid', id);
        set.style.cssText = 'display: grid; grid-template-columns: repeat(8, 6px); gap: 2px;';
        rows.forEach((n, r) => {
          for (let c = 0; c < n; c++) {
            const sq = document.createElement('i');
            sq.setAttribute('data-signed', 'no');
            sq.style.cssText = `display: block; width: 6px; height: 6px; border: 1px solid #8b8e98; box-sizing: border-box; grid-row: ${r + 1}; grid-column: ${c + 1};`;
            set.appendChild(sq);
          }
        });
        box.appendChild(set);
      }
      document.body.appendChild(box);
    }, draw);
    const sets = ((await page.evaluate(ROWS)) as SquareSet[]).filter((x) => x.id.startsWith('canvas-'));
    // the window measures the rows that were drawn
    expect(Object.fromEntries(sets.map((x) => [x.id, x.rows]))).toEqual(draw);
    expect(Object.fromEntries(breaksCanvas(sets).map((x) => [x.id, x.fault]))).toEqual({
      'canvas-unequal': 'the rows before the last row are not equal',
      'canvas-lone': 'a row holds 1 square alone',
      'canvas-longer': 'the last row is longer than the rows above it',
    });
  } finally {
    await app.close();
  }
});
