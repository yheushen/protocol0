// The screens Overview, Decide and Members in the new shell, with the example groups open.
// It follows the story of the click-through on the real record, and it runs the 3 screen checks
// of e2e/checks (lone words, spills) plus "every set of squares has rows of equal length".
// The towns of Flood Relief Network are blocks of squares, as on the boards, so the screens of the network
// check the canvas rule instead (canvasFault of src/parts/canvas.ts), and the exact rows of each town.
import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch } from './launch';
import { canvasFault } from '../src/parts/canvas';

const T = (page: Page, id: string) => page.getByTestId(id);
const tab = (page: Page, name: string) => T(page, `tab-${name}`).click();
const signedSquares = (page: Page, id: string) => page.locator(`[data-testid="${id}"] [data-signed="yes"]`);
const CHECKS = resolve(__dirname, 'checks');
const checkSource = (file: string) => readFileSync(resolve(CHECKS, file), 'utf8').replace(/export const \w+ = /, 'return ');

/** The main screens do not scroll at 1280 by 800. */
const expectFits = async (page: Page) =>
  expect(await page.evaluate(() => document.querySelector('.body')!.scrollHeight <= document.querySelector('.body')!.clientHeight + 1)).toBe(true);

/** The lone-word check and the spill check of the reference both find nothing on the screen that is open. */
async function expectClean(page: Page, what: string) {
  const size = await page.evaluate(() => [window.innerWidth, window.innerHeight]);
  expect(size[0], 'the window is 1280 wide').toBeGreaterThanOrEqual(1280);
  for (const file of ['lone-words.js', 'spills.js']) {
    // the message after signing belongs to the shell, so it stays out of the check of this screen
    const toast = (await T(page, 'toast.text').count()) ? ((await T(page, 'toast.text').textContent()) ?? '').trim() : '';
    const found = (await page.evaluate((src) => (new Function(src)() as () => string[])(), checkSource(file))).filter((x) => x !== toast);
    expect(found, `${what}: ${file}`).toEqual([]);
  }
}

/** The rows of every set of squares on the screen, top to bottom, with the test id of the set. */
async function squareRows(page: Page): Promise<{ id: string; rows: number[]; n: number }[]> {
  return page.evaluate(() => {
    const out: { id: string; rows: number[]; n: number }[] = [];
    for (const el of document.querySelectorAll('.squares, [data-squares]')) {
      const tops = new Map<number, number>();
      for (const c of el.children) {
        const r = c.getBoundingClientRect();
        if (r.width === 0) continue;
        const k = Math.round(r.top);
        tops.set(k, (tops.get(k) ?? 0) + 1);
      }
      const rows = [...tops.keys()].sort((a, b) => a - b).map((k) => tops.get(k)!);
      out.push({ id: el.getAttribute('data-testid') ?? '', rows, n: rows.reduce((a, b) => a + b, 0) });
    }
    return out;
  });
}

/** Every set of squares on the screen keeps the canvas rule: equal rows, a shorter last row allowed, never 1 square alone on a row. */
async function expectCanvasRows(page: Page, what: string): Promise<{ id: string; rows: number[] }[]> {
  const sets = await squareRows(page);
  for (const s of sets) expect(canvasFault(s.rows), `${what}: ${s.n} squares in rows ${s.rows.join(',')}`).toBe('');
  return sets;
}

/** The rows of the 6 town blocks of Flood Relief Network: 8 wide as on the boards, 7 wide for Hill End (41) and Northgate (33). */
const TOWN_ROWS = [
  [7, 7, 7, 7, 7, 6],
  [8, 8, 8, 6],
  [7, 7, 7, 7, 5],
  [8, 8, 8, 8, 8, 6],
  [8, 8, 8, 4],
  [8, 8, 8, 8, 4],
];

/** Every set of squares on the screen has rows of equal length and no square alone. Returns the number of sets. */
async function expectEqualRows(page: Page, what: string): Promise<number> {
  const sets = await page.evaluate(() => {
    const out: { rows: number[]; n: number }[] = [];
    for (const el of document.querySelectorAll('.squares, [data-squares]')) {
      const tops = new Map<number, number>();
      for (const c of el.children) {
        const r = c.getBoundingClientRect();
        if (r.width === 0) continue;
        const k = Math.round(r.top);
        tops.set(k, (tops.get(k) ?? 0) + 1);
      }
      const rows = [...tops.values()];
      out.push({ rows, n: rows.reduce((a, b) => a + b, 0) });
    }
    return out;
  });
  for (const s of sets) {
    expect(new Set(s.rows).size, `${what}: ${s.n} squares in rows ${s.rows.join(',')}`).toBe(1);
    expect(s.rows[0], `${what}: no square stands alone`).toBeGreaterThan(1);
  }
  return sets.length;
}

const bridge = (page: Page, name: string, ...args: unknown[]) =>
  page.evaluate(([n, a]) => (window as unknown as { pubstad: { invoke: (n: string, ...a: unknown[]) => Promise<any> } }).pubstad.invoke(n as string, ...(a as unknown[])), [name, args] as const);

async function openExamples(page: Page) {
  await T(page, 'start-name').fill('Yheu-Shen'); // run 13: the name starts empty, so the test types it
  await T(page, 'make-key').click();
  await T(page, 'open-examples').click();
  await T(page, 'side.group.flood').waitFor({ timeout: 120_000 });
}
const openGroup = async (page: Page, example: string, section: string) => {
  await T(page, `side.group.${example}`).click();
  await tab(page, section);
};
const groupId = async (page: Page, example: string): Promise<string> => (await bridge(page, 'status')).groups.find((g: { example: string }) => g.example === example).id;
const search = async (page: Page, text: string) => {
  await page.keyboard.press('Control+k');
  await T(page, 'search.input').fill(text);
  await T(page, 'search.hit').first().click();
};
const dayWord = '(today|yesterday|on \\d+ \\w+)';

test('Overview, Decide and Members of Flood Relief Network', async () => {
  test.setTimeout(180_000);
  const { app, page } = await launch();
  try {
    await openExamples(page);

    // ----- Overview: 3 numbers over the table, the waiting count in red over the right column (board FlagOverview)
    await T(page, 'side.group.flood').click();
    await expect(T(page, 'screen-overview')).toBeVisible();
    await expect(T(page, 'm.members')).toHaveText('214');
    await expect(T(page, 'm.open')).toHaveText('4');
    await expect(T(page, 'm.waiting')).toHaveText('4');
    await expect(T(page, 'm.entries')).toHaveText('1,262');
    await expect(T(page, 'm.waiting')).toHaveCSS('color', 'rgb(217, 45, 45)');
    await expect(T(page, 'm.members')).toHaveCSS('color', 'rgb(49, 51, 63)');
    await expect(T(page, 'screen-overview')).toContainText('Volunteers');
    // under each number 1 grey line says what it means, with a day in good words
    await expect(T(page, 'm.members.line')).toHaveText('4 of 6 towns decide for the network.');
    await expect(T(page, 'm.open.line')).toHaveText(new RegExp(`^The next open decision ends ${dayWord}\\.$`));
    await expect(T(page, 'm.entries.line')).toHaveText(new RegExp(`^The last entry was written ${dayWord} at \\d\\d:\\d\\d\\.$`));
    await expect(T(page, 'm.waiting.line')).toHaveText('Decisions 9, 10, 11 and 1 more');
    expect(await page.locator('body').innerText()).not.toMatch(/on Today|on today/);
    // the open decisions have a thin bar with a mark at the number needed: towns for a network decision
    await expect(T(page, 'rows-item')).toHaveCount(4);
    for (let i = 0; i < 4; i++) {
      const row = T(page, 'rows-item').nth(i);
      const bar = row.getByTestId('bar');
      const [count, needed, size] = (await Promise.all(['data-count', 'data-needed', 'data-size'].map((a) => bar.getAttribute(a)))).map(Number);
      const b = (await bar.boundingBox())!;
      const m = (await row.getByTestId('bar.mark').boundingBox())!;
      expect(Math.abs(m.x - b.x - (needed! / size!) * b.width), `mark of row ${i} stands at the number needed`).toBeLessThanOrEqual(2);
      expect(count).toBeLessThan(needed!);
    }
    await expect(T(page, 'rows-item').nth(0)).toContainText('Send the next $40,000 from the relief fund to Hill End');
    await expect(T(page, 'rows-item').nth(0)).toContainText('The network needs 4 towns');
    await expect(T(page, 'rows-item').nth(0)).toContainText('3 of 6');
    await expect(T(page, 'rows-item').nth(1)).toContainText('1 of 6');
    await expect(T(page, 'rows-item').nth(2)).toContainText('0 of 6');
    await expect(T(page, 'rows-item').nth(3)).toContainText('The Boat crews team, needs 7');
    await expect(T(page, 'rows-item').nth(3)).toContainText('5 of 12');
    await expect(T(page, 'rows-item').nth(3)).toContainText('8');
    // the right column: the 6 towns as blocks of squares, a blue frame on each town that signed network decision 9
    await expect(T(page, 'map')).toContainText('The 6 towns of the network');
    await expect(T(page, 'map')).toContainText('214 volunteers');
    for (const [id, name, size, signed, framed] of [
      ['hillend', 'Hill End', 41, 25, 'yes'],
      ['millane', 'Mill Lane', 30, 17, 'yes'],
      ['northgate', 'Northgate', 33, 20, 'yes'],
      ['riverside', 'Riverside', 46, 23, 'no'],
      ['oldquay', 'Old Quay', 28, 9, 'no'],
      ['elmbridge', 'Elm Bridge', 36, 11, 'no'],
    ] as const) {
      await expect(T(page, `town-${id}`)).toContainText(name);
      await expect(T(page, `town-${id}`)).toHaveAttribute('data-town-signed', framed);
      await expect(T(page, `town-${id}-squares`).locator('[data-signed]')).toHaveCount(size);
      await expect(T(page, `town-${id}-squares`).locator('[data-signed="yes"]')).toHaveCount(signed);
    }
    await expect(T(page, 'town-riverside-squares').locator('[data-mine="yes"]')).toHaveCount(1);
    await expect(T(page, 'map.note')).toHaveText('The charter, the relief fund and the list of towns stay with all 6 towns.');
    await expectFits(page);
    await expectClean(page, 'Overview of Flood Relief Network');
    // 1 block of squares for each town, as on the board FlagOverview, each keeping the canvas rule
    expect((await expectCanvasRows(page, 'Overview of Flood Relief Network')).map((x) => x.rows)).toEqual(TOWN_ROWS);
    for (const [id, cols] of [['hillend', 7], ['millane', 8], ['northgate', 7], ['riverside', 8], ['oldquay', 8], ['elmbridge', 8]] as const) {
      await expect(T(page, `town-${id}-squares`)).toHaveAttribute('data-cols', String(cols));
    }
    // a click on a row opens that decision
    await T(page, 'rows-item').nth(3).click();
    await expect(T(page, 'd.kicker')).toContainText('Decision 8 of the Boat crews team.');
    await expect(page.locator('[data-testid="d.cells"] .sq')).toHaveCount(12);
    await expect(T(page, 'd.who')).toHaveText('Only the 12 members of the Boat crews team can sign here.');

    // ----- Decide: network decision 9, the puzzle of 214 squares in 6 town blocks (board FlagDecide)
    await tab(page, 'overview');
    await tab(page, 'decide');
    await expect(T(page, 'caption')).toHaveText('Decisions of the 6 towns');
    await expect(T(page, 'dl.open')).toHaveText('Open 4');
    await expect(T(page, 'dl.item')).toHaveCount(4);
    await expect(T(page, 'dl.item').first()).toContainText('Network decision 9');
    await expect(T(page, 'dl.item').first()).toContainText('3 of 6');
    await expect(T(page, 'd.kicker')).toHaveText(new RegExp(`^Network decision 9\\. It ends ${dayWord}\\.$`));
    await expect(T(page, 'd.title')).toHaveText('Send the next $40,000 from the relief fund to Hill End where the river broke its bank');
    await expect(T(page, 'd.count')).toHaveText('3');
    await expect(T(page, 'd.of')).toHaveText('of 6 towns have signed and it needs 4.');
    await expect(T(page, 'd.line')).toHaveText('105 of the 214 volunteers have signed so far. Riverside is your town and it signs once 24 of its 46 volunteers agree.');
    await expect(page.locator('[data-testid="d.cells"] .sq')).toHaveCount(214);
    await expect(signedSquares(page, 'd.cells')).toHaveCount(105);
    await expect(page.locator('[data-testid="d.cells"] [data-mine="yes"]')).toHaveCount(1);
    await expect(T(page, 'd.town')).toHaveCount(6);
    await expect(page.locator('[data-testid="d.town"][data-town-signed="yes"]')).toHaveCount(3);
    await expect(T(page, 'd.townLine')).toHaveText(['The town signed', 'The town signed', 'The town signed', '23 of 46 volunteers', '9 of 28 volunteers', '11 of 36 volunteers']);
    // the blue frame: a town that signed has a 2 px blue border
    await expect(page.locator('[data-testid="d.town"][data-town="hillend"]')).toHaveCSS('border-top-color', 'rgb(27, 50, 209)');
    await expect(page.locator('[data-testid="d.town"][data-town="riverside"] .nw-ptown-name')).toHaveCSS('color', 'rgb(217, 45, 45)');
    await expect(T(page, 'd.sign')).toHaveText('Sign for Riverside');
    await expect(T(page, 'd.changes')).toHaveText('It changes the page Relief fund. It changes no member.');
    await expect(T(page, 'd.who')).toHaveText('Each of the 6 towns signs once after more than half of its own volunteers agree.');
    await expect(T(page, 'd.objLine')).toHaveText('1 objection');
    await expect(T(page, 'd.objs-item').first()).toContainText('Split the money between Hill End and Old Quay.');
    await expect(T(page, 'd.objs-item').first()).toContainText('Jack, 2 of 6 towns signed');
    // the 2 buttons side by side have the same width
    const sign = (await T(page, 'd.sign').boundingBox())!;
    const object = (await T(page, 'd.object').boundingBox())!;
    expect(Math.abs(sign.width - object.width)).toBeLessThanOrEqual(1);
    await expectFits(page);
    await expectClean(page, 'Decide of Flood Relief Network');
    // 1 block of squares for each town, as on the board FlagDecide, each keeping the canvas rule
    // (41 is 5 rows of 7 and 1 of 6, 46 is 5 rows of 8 and 1 of 6)
    expect((await expectCanvasRows(page, 'Decide of Flood Relief Network')).map((x) => x.rows)).toEqual(TOWN_ROWS);
    // square 1 is Ruth of Hill End, who has not signed; square 105 is you, the first volunteer of Riverside
    await page.locator('[data-testid="d.cells"] .sq').nth(0).click();
    await expect(T(page, 'd.picked')).toHaveText('Ruth has not yet signed this decision.');
    await page.locator('[data-testid="d.cells"] .sq').nth(104).click();
    await expect(T(page, 'd.picked')).toHaveText('This square is you. You have not signed yet.');
    // an objection first, while it is open
    await T(page, 'd.object').click();
    await expect(T(page, 'd.objForm')).toBeVisible();
    await expect(T(page, 'd.myObj')).toHaveValue('Old Quay flooded too and needs money for its own repairs.');
    await T(page, 'd.file').click();
    await expect(T(page, 'd.objForm')).toHaveCount(0);
    await expect(T(page, 'd.objLine')).toHaveText('2 objections');
    await expect(T(page, 'd.objs-item')).toHaveCount(2);
    await expect(T(page, 'd.objs-item').nth(1)).toContainText('You');
    await expect(T(page, 'd.objs-item').nth(1)).toContainText('0 of 6 towns signed');
    await expect(T(page, 'd.object')).toBeDisabled();
    // the user's signature brings Riverside in at 24 of 46, the 4th town: the decision takes effect
    await T(page, 'd.sign').click();
    await expect(T(page, 'toast.text')).toContainText('You signed and 4 of 6 towns have signed, so the change of the page is decided.');
    await expect(T(page, 'd.count')).toHaveText('4');
    await expect(T(page, 'd.passed')).toBeVisible();
    await expect(T(page, 'd.more')).toHaveCount(0);
    await expect(signedSquares(page, 'd.cells')).toHaveCount(106);
    await expect(page.locator('[data-testid="d.town"][data-town-signed="yes"]')).toHaveCount(4);
    await expect(T(page, 'd.townLine').nth(3)).toHaveText('The town signed');
    await expect(T(page, 'd.kicker')).toHaveText(new RegExp(`^Network decision 9\\. It was decided ${dayWord}\\.$`));
    await expect(T(page, 'd.state')).toContainText('Decided');
    await expect(T(page, 'd.line')).toHaveText('The page Relief fund has changed in the record.');
    await expect(T(page, 'd.openPage')).toContainText('Relief fund');
    await expectClean(page, 'Decide of Flood Relief Network, decided');

    // network decision 10 and network decision 11
    await T(page, 'dl.item').filter({ hasText: 'Network decision 10' }).click();
    await expect(T(page, 'd.kicker')).toContainText('Network decision 10.');
    await expect(T(page, 'd.count')).toHaveText('1');
    await expect(T(page, 'd.more')).toHaveText('Let 3 more towns sign');
    await T(page, 'd.more').click();
    await expect(T(page, 'd.count')).toHaveText('4');
    await expect(T(page, 'd.passed')).toBeVisible();
    await T(page, 'dl.item').filter({ hasText: 'Network decision 11' }).click();
    await expect(T(page, 'd.kicker')).toContainText('Network decision 11.');
    await T(page, 'd.sign').click();
    await expect(T(page, 'toast.text')).toContainText('You signed and 0 of 6 towns have signed, and it needs 4 towns.');
    await expect(T(page, 'd.count')).toHaveText('0');
    await expect(T(page, 'd.line')).toHaveText('6 of the 214 volunteers have signed so far. Riverside is your town and it signs once 24 of its 46 volunteers agree.');
    await expect(T(page, 'd.more')).toHaveText('Let 4 more towns sign');
    await T(page, 'd.more').click();
    await expect(T(page, 'd.count')).toHaveText('4');
    await expect(T(page, 'd.passed')).toBeVisible();

    // the filters: only the Boat crews team decision is open now, and the numbers come from the record
    await expect(T(page, 'dl.open')).toHaveText('Open 1');
    await T(page, 'dl.decided').click();
    const view = (await bridge(page, 'group', await groupId(page, 'flood'))).view;
    const myTown = view.members.find((m: { id: string }) => m.id === view.me.id).group;
    const mineTeams = view.teams.filter((t: { members: string[] }) => t.members.includes(view.me.id)).map((t: { id: string }) => t.id);
    const decided = view.proposals.filter(
      (p: any) =>
        p.status === 'decided' &&
        p.change.type !== 'object' &&
        (p.body.type === 'community' || (p.body.type === 'group' && p.body.id === myTown) || (p.body.type === 'team' && mineTeams.includes(p.body.id))),
    ).length;
    await expect(T(page, 'dl.decided')).toHaveText(`Decided ${decided}`);
    await expect(T(page, 'dl.item')).toHaveCount(decided);
    await T(page, 'dl.objections').click();
    await expect(T(page, 'dl.objections')).toHaveText('Objections 2');
    await expect(T(page, 'dl.item')).toHaveCount(2);
    await T(page, 'dl.item').first().click();
    await expect(T(page, 'd.kicker')).toContainText('Objection to network decision 9.');
    await expect(T(page, 'd.count')).toHaveText('2');
    await expect(T(page, 'd.changes')).toHaveText('It stops or undoes network decision 9 when 4 towns sign it.');
    await expect(T(page, 'd.who')).toHaveText('Each of the 6 towns signs an objection to a network decision once more than half of its volunteers agree.');
    await expectClean(page, 'Decide of Flood Relief Network, an objection');
    await tab(page, 'overview');
    await expect(T(page, 'm.open')).toHaveText('1');
    await expect(T(page, 'm.waiting')).toHaveText('1');
    await expect(T(page, 'm.waiting.line')).toHaveText('Decisions 8');

    // search opens the decision it names on Decide
    await search(page, 'Keep 400 sandbags');
    await expect(T(page, 'screen-decide')).toBeVisible();
    await expect(T(page, 'd.kicker')).toContainText('Network decision 10.');
    await expect(T(page, 'd.title')).toHaveText('Keep 400 sandbags in every town from October to March');

    // ----- Members: each volunteer with their town (board FlagMembers)
    await tab(page, 'members');
    await expect(T(page, 'caption')).toHaveText('214 volunteers in 6 towns. Each volunteer signs in their own town.');
    await expect(T(page, 'head.actions').getByTestId('mem.makeCode')).toBeVisible();
    await expect(T(page, 'mem.row')).toHaveCount(7);
    await expect(T(page, 'mem.town')).toHaveText(['Hill End', 'Mill Lane', 'Northgate', 'Old Quay', 'Elm Bridge', 'Hill End', 'Riverside']);
    await expect(T(page, 'mem.more')).toHaveText('207 more members');
    await expect(T(page, 'mem.team').first()).toHaveText('Founder, Treasurers team');
    await expect(T(page, 'mem.row').filter({ hasText: 'Founder' })).toHaveCount(1);
    await expect(T(page, 'mem.guests')).toContainText('2 guests are waiting');
    await expect(T(page, 'mem.remove')).toHaveText(
      'A removal needs more than half of the volunteers of their town. The removed volunteer keeps what was written before the removal and cannot read anything after it.',
    );
    await expectFits(page);
    await expectClean(page, 'Members of Flood Relief Network');
    await T(page, 'mem.more').click();
    await expect(T(page, 'mem.row')).toHaveCount(214);
    await expect(T(page, 'mem.row').filter({ hasText: 'You' })).toHaveCount(1);
    await expect(T(page, 'mem.team').filter({ hasText: 'Boat crews team' })).toHaveCount(12);
    await expect(T(page, 'mem.team').filter({ hasText: 'Treasurers team' })).toHaveCount(3);
    for (const [town, size] of [['Hill End', 41], ['Mill Lane', 30], ['Northgate', 33], ['Riverside', 46], ['Old Quay', 28], ['Elm Bridge', 36]] as const) {
      await expect(T(page, 'mem.town').filter({ hasText: new RegExp(`^${town}$`) })).toHaveCount(size);
    }
    await T(page, 'mem.more').click();
    await expect(T(page, 'mem.row')).toHaveCount(7);

    // invite with a code: only what the action returns
    await expect(T(page, 'mem.codeShown')).toHaveCount(0);
    await T(page, 'mem.makeCode').click();
    await expect(T(page, 'mem.codeShown')).toContainText('Email this code');
    await expect(T(page, 'mem.codeShown')).toContainText('The code works once.');
    await expect(T(page, 'mem.code')).toHaveText(/\S{8,}/);
    await T(page, 'mem.copy').click();
    await expect(T(page, 'mem.copied')).toBeVisible();

    // guests: the 2 who wait to join Riverside, let one in to post, and propose one as a member (a decision of Riverside)
    await expect(T(page, 'mem.guests-item')).toHaveCount(2);
    await expect(T(page, 'mem.guests-item').first()).toContainText('Asked to join Riverside');
    await expect(T(page, 'mem.guests-item').first()).toContainText('Letting Nora in needs 24 of the 46 volunteers of Riverside.');
    await expect(T(page, 'mem.letIn')).toHaveCount(1);
    await T(page, 'mem.letIn').click();
    await expect(T(page, 'mem.letIn')).toHaveCount(0);
    await expect(T(page, 'mem.guests-item').nth(1)).toContainText('A member let this guest post.');
    const a = (await T(page, 'mem.admit').first().boundingBox())!;
    const b = (await T(page, 'mem.admit').nth(1).boundingBox())!;
    expect(Math.abs(a.width - b.width)).toBeLessThanOrEqual(1);
    await T(page, 'mem.admit').nth(1).click();
    await expect(T(page, 'mem.guests-item').nth(1).getByTestId('mem.signed')).toBeVisible();
    await expect(T(page, 'mem.guests-item').nth(1)).toContainText('1 of the 46 volunteers of Riverside have signed so far.');
    await tab(page, 'decide');
    await expect(T(page, 'dl.open')).toHaveText('Open 2');
    await expect(T(page, 'dl.item').filter({ hasText: 'Decision 3 of Riverside' })).toHaveCount(1);

    // search names a volunteer: Members shows that row
    const named = view.members.filter((m: { name: string; status: string }) => /^Volunteer \d+$/.test(m.name) && m.status === 'member')[60].name as string;
    await search(page, named);
    await expect(T(page, 'screen-members')).toBeVisible();
    await expect(T(page, 'mem.row')).toHaveCount(214);
    await expect(page.locator('[data-testid="mem.row"].on')).toContainText(named);
    await expect(page.locator('[data-testid="mem.row"].on')).toBeInViewport();
  } finally {
    await app.close();
  }
});

test('Decide and Members of the Renters Forum and the Riders Forum, with the appeal of 300 squares', async () => {
  test.setTimeout(180_000);
  const { app, page } = await launch();
  try {
    await openExamples(page);

    // ----- Renters Forum: 12 squares are 2 rows of 6
    await openGroup(page, 'renters', 'decide');
    await expect(T(page, 'dl.open')).toHaveText('Open 2');
    await expect(T(page, 'dl.item')).toHaveCount(2);
    await expect(T(page, 'dl.item').first()).toContainText('Let Mia in');
    await expect(T(page, 'dl.item').first()).toContainText('5 of 12');
    await expect(T(page, 'd.kicker')).toContainText('Decision 4 of the group.');
    await expect(page.locator('[data-testid="d.cells"] .sq')).toHaveCount(12);
    await expect(T(page, 'd.cells')).toHaveAttribute('data-cols', '6');
    await expect(T(page, 'd.of')).toHaveText('of 12 members have signed. It needs 7.');
    await expectClean(page, 'Decide of the Renters Forum');
    expect(await expectEqualRows(page, 'Decide of the Renters Forum')).toBe(1);
    await T(page, 'd.sign').click();
    await expect(T(page, 'toast.text')).toContainText('You signed and 6 of 12 have signed');
    await expect(T(page, 'dl.item').first()).toContainText('6 of 12');
    await expect(T(page, 'd.signedOpen')).toBeVisible();
    await T(page, 'dl.item').nth(1).click();
    await expect(T(page, 'd.kicker')).toContainText('Decision 5 of the group.');
    await expect(T(page, 'd.changes')).toHaveText('It hides 1 post. Its words are gone from every copy.');
    await expect(T(page, 'd.sign')).toHaveCount(1);

    // ----- Renters Forum: Members with a guest who waits, and "Sign to let Mia in"
    await tab(page, 'members');
    await expect(T(page, 'mem.row')).toHaveCount(7);
    await expect(T(page, 'mem.more')).toHaveText('5 more members');
    await T(page, 'mem.more').click();
    await expect(T(page, 'mem.row')).toHaveCount(12);
    await expect(T(page, 'mem.guests')).toContainText('1 guest is waiting');
    await expect(T(page, 'mem.guests-item')).toContainText('Mia');
    await expect(T(page, 'mem.guests-item')).toContainText('Letting Mia in needs 7 signatures of the group.');
    await expect(T(page, 'mem.guests-item')).toContainText('6 of 12 members have signed so far.');
    await expect(T(page, 'mem.signed')).toBeVisible();
    await expect(T(page, 'mem.sign')).toHaveCount(0);
    await expectClean(page, 'Members of the Renters Forum');

    // ----- a rival team list that lost shows as closed with plain words (the Boat crews team of Flood Relief Network;
    // the user proposes both lists, so they are decisions of the user's town Riverside)
    const flood = await groupId(page, 'flood');
    const fl = (await bridge(page, 'group', flood)).view;
    const boats = { ...fl.teams.find((t: { id: string }) => t.id === 'boats'), me: fl.me.id };
    const rival = async (title: string, members: string[]) => {
      const r = await bridge(page, 'act', flood, { type: 'propose', change: { type: 'team.members', team: 'boats', members }, title });
      expect(r.error ?? '', title).toBe('');
      return r.code as string;
    };
    const others = boats.members.filter((id: string) => id !== boats.me);
    const winner = await rival('Boat crews team list A', boats.members.filter((id: string) => id !== others[0]));
    await rival('Boat crews team list B', boats.members.filter((id: string) => id !== others[1]));
    await bridge(page, 'act', flood, { type: 'exampleSign', proposal: winner });
    const view = (await bridge(page, 'group', flood)).view;
    const statusOf = (title: string) => view.proposals.find((p: { title: string }) => p.title === title)?.status;
    expect(statusOf('Boat crews team list A')).toBe('decided');
    expect(statusOf('Boat crews team list B')).toBe('replaced');
    await openGroup(page, 'flood', 'decide');
    await T(page, 'dl.closed').click();
    await expect(T(page, 'dl.item')).toHaveCount(1);
    await T(page, 'dl.item').filter({ hasText: 'Boat crews team list B' }).click();
    await expect(T(page, 'd.line')).toHaveText('Another decision changed who is in the team first, so this one is replaced and closed.');
    await expect(T(page, 'd.state')).toContainText('Closed');
    await expect(T(page, 'd.sign')).toHaveCount(0);
    await expect(T(page, 'd.kicker')).toContainText('It is closed.');
    await expect(T(page, 'd.kicker')).toContainText('of Riverside.');
    await expectClean(page, 'Decide of Flood Relief Network, a replaced decision');

    // ----- Riders Forum: the moderators decide, then all 300 members hear the appeal
    await openGroup(page, 'riders', 'decide');
    await expect(T(page, 'dl.open')).toHaveText('Open 1');
    await expect(T(page, 'd.kicker')).toContainText('Decision 2 of the Moderators team.');
    await expect(page.locator('[data-testid="d.cells"] .sq')).toHaveCount(12);
    await expect(T(page, 'd.of')).toHaveText('of 12 members have signed. It needs 7.');
    await T(page, 'd.sign').click();
    await expect(T(page, 'toast.text')).toContainText('You signed and 7 of 12 have signed, so the pause is decided.');
    await expect(T(page, 'd.state')).toContainText('Decided');
    // away and back: with no decision open, the appeal of all members is the open item (board 5)
    await tab(page, 'overview');
    await tab(page, 'decide');
    await expect(T(page, 'dl.objections')).toHaveText('Objections 1');
    await expect(T(page, 'd.kicker')).toHaveText(new RegExp(`^Objection to decision 2 of the Moderators team\\. It ends ${dayWord}\\.$`));
    await expect(page.locator('[data-testid="d.cells"] .sq')).toHaveCount(300);
    await expect(T(page, 'd.cells')).toHaveAttribute('data-cols', '20');
    await expect(T(page, 'd.of')).toHaveText('of 300 members have signed. It needs 151.');
    await expect(T(page, 'd.count')).toHaveText('64');
    await expect(T(page, 'd.who')).toHaveText('All 300 members can sign an objection, even when a team made the decision.');
    await expect(T(page, 'd.reason')).toContainText('warning about a dog');
    await expect(signedSquares(page, 'd.cells')).toHaveCount(64);
    await expectClean(page, 'Decide of the Riders Forum, the appeal');
    expect(await expectEqualRows(page, 'Decide of the Riders Forum, the appeal')).toBe(1);
    const rows = await page.evaluate(() => new Set([...document.querySelectorAll('[data-testid="d.cells"] .sq')].map((e) => Math.round(e.getBoundingClientRect().top))).size);
    expect(rows).toBe(15);

    // ----- Riders Forum: Members of 300 start with 7 rows
    await tab(page, 'members');
    await expect(T(page, 'mem.row')).toHaveCount(7);
    await expect(T(page, 'mem.more')).toHaveText('293 more members');
    await expect(T(page, 'mem.line')).toHaveText('Riders Forum has 300 members, and each member holds 1 signature.');
    await expect(T(page, 'mem.guests')).toContainText('No guest is waiting');
    await expectClean(page, 'Members of the Riders Forum');
  } finally {
    await app.close();
  }
});
