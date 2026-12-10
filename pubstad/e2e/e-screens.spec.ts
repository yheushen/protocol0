// The Record with "Try to break this group" and "Export study counts", and the Helper, in the real window.
import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ready, Copy, FolderStore, newKeyPair, publicOf } from 'protocol0';
import { launch, withExamples } from './launch';

const CHECKS = resolve(__dirname, 'checks');
const load = (f: string) => readFileSync(resolve(CHECKS, f), 'utf8').replace('export const', 'const');

/** The 3 checks of the screens: no lone word, no spill, and every set of squares has rows of equal length. */
async function looks(page: Page, name: string) {
  await page.waitForTimeout(300);
  const lone = await page.evaluate(`(() => { ${load('lone-words.js')}; return findLoneWords(); })()`);
  const spill = await page.evaluate(`(() => { ${load('spills.js')}; return findSpills(); })()`);
  const rows = await page.evaluate(() => {
    const bad: string[] = [];
    for (const g of document.querySelectorAll('.squares')) {
      const tops = new Map<number, number>();
      for (const b of g.querySelectorAll('button')) {
        const t = Math.round(b.getBoundingClientRect().top);
        tops.set(t, (tops.get(t) ?? 0) + 1);
      }
      if (new Set(tops.values()).size > 1) bad.push(JSON.stringify([...tops.values()]));
    }
    return bad;
  });
  expect({ name, lone, spill, rows }).toEqual({ name, lone: [], spill: [], rows: [] });
}

type Bridge = { invoke: (n: string, ...a: unknown[]) => Promise<any> };

test('Flood Relief Network Record shows 7 entries, the 4 tests refuse, and the Helper is off until a decision turns it on', async () => {
  test.setTimeout(300_000);
  const { app, page } = await launch();
  try {
    await withExamples(page);
    await page.getByTestId('nav.overview').click();
    await expect(page.getByTestId('title')).toHaveText('Flood Relief Network');

    // Record: newest entries
    await page.getByTestId('tab-record').click();
    await expect(page.getByTestId('screen-record')).toBeVisible();
    await expect(page.getByTestId('rv.head')).toHaveText('The record of 1,262 entries');
    const items = page.getByTestId('entries-item');
    await expect(items).toHaveCount(7);
    const nos = await items.evaluateAll((els) => els.map((e) => e.getAttribute('data-no')));
    expect(nos).toEqual(['1262', '1261', '1260', '1259', '1258', '1257', '1256']);
    await expect(page.getByTestId('chain-item')).toHaveCount(5);
    const rows = await page.locator('[data-testid="entries"] tbody tr').allInnerTexts();
    console.log(rows.join('\n'));
    expect(rows[0]).toContain('1,262');
    // the last 3 entries are the signatures of Riverside on network decision 9, this morning
    for (const r of rows.slice(0, 3)) expect(r).toContain('Signature on network decision 9');
    await expect(page.getByTestId('rv.checked')).toContainText('1,262 entries');
    await looks(page, 'record newest');

    // Record: try to break this group
    await page.getByTestId('rv.tests').click();
    await expect(page.getByTestId('test.none')).toBeVisible();
    for (const which of ['old', 'one', 'removed', 'maker']) {
      await page.getByTestId(`tests.${which}`).click();
      await expect(page.getByTestId('test.shown')).toBeVisible({ timeout: 60_000 });
      const shown = await page.getByTestId('test.refusedBy').innerText();
      console.log(which, shown, '|', await page.getByTestId('test.text').innerText());
      const m = /Refused by (\d+) of (\d+) copies/.exec(shown);
      expect(m).not.toBeNull();
      expect(m![1]).toBe(m![2]);
      expect(Number(m![2])).toBeGreaterThan(0);
      await expect(page.getByTestId('test.lines-item')).toHaveCount(Number(m![2]));
      if (which === 'maker') await expect(page.getByTestId('test.text')).toHaveText(/^No copy takes orders from the maker of Pubstad/);
      await looks(page, `record test ${which}`);
    }
    await expect(page.getByTestId('rv.testsBox')).toContainText('These 4 attacks belong to the 15 tests of protocol0 and anyone can run all 15 with pnpm attack');

    // D6: export study counts
    await page.getByTestId('study.export').click();
    await expect(page.getByTestId('study.saved')).toContainText('study-counts');
    await expect(page.getByTestId('study.saved')).toContainText('holds no words of posts and no names');
    await looks(page, 'record export');

    // Helper: off in Flood Relief Network, and the built-in brain does not answer while it is off (board FlagHelper)
    await page.getByTestId('tab-helper').click();
    await expect(page.getByTestId('screen-helper')).toBeVisible();
    await expect(page.getByTestId('caption')).toHaveText('The helper of the network');
    await expect(page.getByTestId('hp.title')).toHaveText('The helper is off for Flood Relief Network');
    await expect(page.getByTestId('hp.lead')).toHaveText('Turning it on needs a network decision that 4 of the 6 towns sign.');
    await expect(page.getByTestId('hp.useBox')).toHaveCount(0);
    await expect(page.getByTestId('hp.pages-item')).toHaveCount(2);
    await expect(page.getByTestId('hp.pages-item')).toHaveText(['Rules', 'Boat rota']);
    await expect(page.getByTestId('hp.can').locator('[data-yes="yes"]')).toHaveCount(3);
    await expect(page.getByTestId('hp.can').locator('[data-yes="no"]')).toHaveCount(2);
    await looks(page, 'helper off');
    const off = await page.evaluate(async () => {
      const b = (window as unknown as { pubstad: Bridge }).pubstad;
      const status = await b.invoke('status');
      const id = status.groups.find((g: { example: string }) => g.example === 'flood').id;
      return (await b.invoke('ask', id, 'What does network decision 9 change')).answer as string;
    });
    expect(off).toContain('The helper is off for this group');

    // "Propose to turn it on" writes a network decision that opens pages to the helper, and it waits for 4 of the 6 towns
    await page.getByTestId('hp.turnOn').click();
    await expect(page.getByTestId('hp.lead')).toHaveText('Network decision 12 would turn it on. 0 of 6 towns have signed, and it needs 4.');
    await expect(page.getByTestId('hp.title')).toHaveText('The helper is off for Flood Relief Network');
    await expect(page.getByTestId('hp.turnOn')).toHaveCount(0);
    await expect(page.getByTestId('hp.openDecision')).toBeVisible();
    await looks(page, 'helper waiting');

    // The towns decide it (made-up volunteers sign). Then the helper is on.
    await page.evaluate(async () => {
      const b = (window as unknown as { pubstad: Bridge }).pubstad;
      const status = await b.invoke('status');
      const id = status.groups.find((g: { example: string }) => g.example === 'flood').id;
      const data = await b.invoke('group', id);
      const p = data.view.proposals.find((x: { status: string; change: { type: string; settings?: { helperPages?: string[] } } }) => x.status === 'open' && x.change.type === 'constitution' && x.change.settings?.helperPages?.length);
      await b.invoke('act', id, { type: 'exampleSign', proposal: p.code });
    });
    await page.getByTestId('tab-overview').click();
    await page.getByTestId('tab-helper').click();
    await expect(page.getByTestId('hp.title')).toHaveText('The helper is on for Flood Relief Network');
    await expect(page.getByTestId('hp.lead')).toHaveText('Network decision 12 opened 2 pages to it.');
    await expect(page.getByTestId('hp.pages-item')).toHaveCount(2);
    for (const id of ['hp.ask1', 'hp.ask2', 'hp.ask3']) {
      await page.getByTestId(id).click();
      await expect(page.getByTestId('hp.answer')).not.toBeEmpty({ timeout: 30_000 });
      const text = await page.getByTestId('hp.answer').innerText();
      console.log(id, text);
      expect(text).not.toContain('I answer from the record only');
      expect(text).not.toContain('The helper is off');
    }
    await looks(page, 'helper on');
    await page.getByTestId('hp.trySign').click();
    await expect(page.getByTestId('hp.refused')).toContainText(/Refused by (\d+) of \1 copies\. The helper has no signature/, { timeout: 60_000 });
    await looks(page, 'helper refused');
  } finally {
    await app.close();
  }
});

test('Run 10 item 6: Record marks a refused entry with its reason, in the table and in the chain', async () => {
  const { app, page, dirs } = await launch();
  const t = (id: string) => page.getByTestId(id);
  try {
    await t('start-name').fill('Yheu-Shen'); // run 13: the name starts empty, so the test types it
    await t('make-key').click();
    // Mo and Nia start a group in the shared folder of this computer, and invite the user
    await ready();
    const clock = { now: () => Date.now() };
    const mo = newKeyPair();
    const founder = Copy.start({ key: mo, me: { name: 'Mo' }, name: 'Garden', clock, founders: [{ name: 'Nia', key: publicOf(newKeyPair()) }], subchats: [{ id: 'general', name: 'General' }] });
    const { code } = founder.invite();
    const folder = new FolderStore(join(dirs.home, 'records'));
    folder.save(founder);
    await t('start.join').click();
    await t('j.code').fill(code);
    await t('j.join').click();
    await expect(t('j.done')).toBeVisible({ timeout: 30_000 });
    founder.receive((await folder.pull(founder.id, 0)).items);
    // a key that is on no member list writes an entry: every copy refuses it
    founder.forceWrite({ kind: 'post', subchat: 'general' }, { key: newKeyPair(), text: 'I am not a member.' });
    folder.save(founder);
    await t('nav.groups').click();
    await t('g.extra-item').click();
    await t('tab-record').click();
    await expect(t('entries-refused')).toHaveCount(1, { timeout: 30_000 });
    await expect(t('entries-refused')).toHaveText('Refused');
    await expect(t('entries-why')).toHaveText(/^This copy refused this entry because .+\.$/);
    await expect(page.locator('[data-testid="entries-item"][data-refused="yes"]')).toHaveCount(1);
    await expect(t('chain-refused')).toHaveCount(1);
    await expect(t('chain-why')).toHaveText(/^This copy refused this entry because .+\.$/);
    await expect(t('rv.checked')).toContainText('It refused 1 entry');
    if (process.env.RUN10_SHOTS) await page.screenshot({ path: resolve(__dirname, '..', '..', 'docs', 'build-run-10', 'screens', '6.png') });
  } finally {
    await app.close();
  }
});
