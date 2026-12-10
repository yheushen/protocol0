// Keep (pages), Teams and the community tab, played in the real window against the click-through.
import { test, expect } from '@playwright/test';
import { launch, withExamples } from './launch';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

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

/** The screen under the tabs must not scroll at 1280 by 800. */
async function fits(page: Page) {
  const [scroll, client] = await page.evaluate(() => {
    const b = document.querySelector('.body') as HTMLElement;
    return [b.scrollHeight, b.clientHeight];
  });
  expect(scroll).toBeLessThanOrEqual(client + 1);
}

test('Keep, Teams and the community tab follow the click-through', async () => {
  const { app, page } = await launch();
  const t = (id: string) => page.getByTestId(id);
  try {
    await withExamples(page);

    // ---- Flood Relief Network, Keep (board FlagKeep)
    await t('nav.overview').click();
    await t('tab-keep').click();
    await expect(t('caption')).toHaveText('Pages of the network');
    // under each page name: the network decision that changed it, or the team that keeps it
    await expect(t('kp.constitution')).toContainText('The charter');
    await expect(t('kp.constitution')).toContainText('Changed by network decision 5');
    await expect(t('kp.netrules')).toContainText('Changed by network decision 7');
    await expect(t('kp.fund')).toContainText('Changed by network decision 8');
    await expect(t('kp.schedule')).toContainText('Kept by the Boat crews team');
    await expect(t('kp-notes')).toContainText('Kept by the Treasurers team');
    // the rule book that the first town keeps belongs to Hill End, so the network leaves it out of its list
    await expect(t('kp.rules')).toHaveCount(0);
    await expect(t('pg.fund')).toBeVisible();
    await expect(t('fund.rows-item')).toHaveCount(3);
    // the caption says who changes the page, with the numbers of the record
    await expect(t('fund.caption')).toHaveText('A page of the network. It changes only by a network decision that 4 of the 6 towns sign. This is version 4.');
    await expect(t('pg.history')).toBeVisible();
    await expect(t('hist-item')).toHaveCount(3);
    await expect(t('hist-item').first()).toContainText('n08');
    await expect(t('hist-item').first()).toContainText('Network decision 8. Share 2 boats with Old Quay');
    await expect(t('hist-item').first()).toContainText('5 of 6 towns signed');
    await t('pg.versions').click();
    await expect(t('hist-item')).toHaveCount(4);
    await t('pg.versions').click();
    await expect(t('hist-item')).toHaveCount(3);
    await looks(page, 'keep fund');
    await expect(t('fund.waiting')).toContainText('Repairs in Hill End where the river broke its bank, paid out $40,000');
    await expect(t('fund.waiting')).toContainText('3 of 6 towns have signed, and it needs 4.');
    await expect(t('fund.open9')).toHaveText('Open network decision 9');
    await expect(t('fund.changed')).toHaveCount(0);

    await t('kp.constitution').click();
    await expect(t('pg.constitution')).toBeVisible();
    await expect(t('con.heading')).toHaveText('The charter of Flood Relief Network');
    await expect(t('con.caption')).toContainText('The charter of the network. It changes only by a network decision that 4 of the 6 towns sign.');
    await expect(t('con.open11')).toContainText('Network decision 11 would change Article 3.');
    await expect(t('con.open11')).toContainText('0 of 6 towns have signed, and it needs 4.');
    await expect(t('con.go11')).toBeVisible();
    await looks(page, 'keep constitution');

    await t('kp.schedule').click();
    await expect(t('pg.schedule')).toBeVisible();
    await expect(t('sched.title')).toHaveText('Boat rota for the week of 23 November');
    await expect(t('sched.rows-item')).toHaveCount(3);
    await expect(t('sched.waiting')).toContainText('5 of 12 members of the Boat crews team have signed. It needs 7.');
    await looks(page, 'keep schedule');

    await t('kp.netrules').click();
    await expect(t('pg.netrules')).toBeVisible();
    await expect(t('rules.rows-item')).toHaveCount(4);
    await expect(t('rules.caption')).toContainText('that 4 of the 6 towns sign');
    await expect(t('rules.waiting')).toContainText('1 of 6 towns have signed, and it needs 4.');
    await looks(page, 'keep rules');

    // ---- Flood Relief Network, the real-use controls
    await t('kp.fund').click();
    await expect(t('pg.edit')).toBeVisible();
    await t('pg.edit').click();
    await expect(t('pg.content')).toHaveValue(/Donations when the fund opened/);
    await fits(page);
    await t('pg.cancel').click();
    await t('kp.schedule').click();
    await expect(t('pg.edit')).toBeVisible();
    // the notes of the treasurers: every volunteer reads them, and only the treasurers propose a change
    await t('kp-notes').click();
    await expect(t('pg.edit')).toHaveCount(0);
    await expect(t('pg.notes')).toContainText('Payment 4 is posted on the page Relief fund.');
    await t('kp.constitution').click();
    // the numbers inside the user's town (46 volunteers), and the charter that needs 4 of the 6 towns
    await expect(t('con.settings')).toContainText('More than half (24 of 46)');
    await expect(t('con.settings')).toContainText('4 of the 6 towns');
    await expect(t('con.settings')).toContainText('14 days');
    await fits(page);
    await t('con.edit').click();
    await expect(t('con.rulePage')).toHaveValue('half');
    await expect(t('con.constitution')).toHaveValue('half');
    await fits(page);
    await t('con.cancel').click();
    await t('pg.add').click();
    await expect(t('pg.newName')).toBeVisible();
    await fits(page);
    await t('pg.add').click();

    // ---- Flood Relief Network, the 6 towns and the 2 teams (board FlagTeams)
    await t('tab-teams').click();
    await expect(t('caption')).toHaveText('6 towns and 2 teams with their own decisions');
    await expect(page.locator('[data-testid^="town-card-"]')).toHaveCount(6);
    for (const [id, name, size] of [['hillend', 'Hill End', 41], ['millane', 'Mill Lane', 30], ['northgate', 'Northgate', 33], ['riverside', 'Riverside', 46], ['oldquay', 'Old Quay', 28], ['elmbridge', 'Elm Bridge', 36]] as const) {
      await expect(t(`town-card-${id}`)).toContainText(name);
      await expect(t(`town-card-${id}`)).toContainText(`${size} volunteers`);
      await expect(t(`rt.cells-${id}`).locator('[data-signed]')).toHaveCount(size);
      // Each town is a block 25 squares wide, as the board FlagTeams wraps it
      await expect(t(`rt.cells-${id}`)).toHaveAttribute('data-cols', '25');
    }
    await expect(t('town-card-riverside')).toContainText('Your town that fills the sandbags');
    await expect(t('rm-card-treasurers')).toContainText('Treasurers team');
    await expect(t('rm-card-treasurers')).toContainText('3 members');
    await expect(t('rm-card-treasurers')).toContainText('Pays out only what the network decides');
    await expect(t('rm-card-boats')).toContainText('Boat crews team');
    await expect(t('rm-card-boats')).toContainText('12 members');
    await expect(t('rm.cells-boats').locator('[data-mine="yes"]')).toHaveCount(1);
    await expect(t('teams.note')).toHaveText(
      'A new town needs a network decision that 4 of the 6 towns sign. A new team needs a decision of 1 town, and that town hears an objection to a team decision.',
    );
    await looks(page, 'teams');
    await t('rm.boats').click();
    await expect(t('team.name')).toHaveText('Boat crews team');
    await expect(t('team.version')).toContainText('The member list of this team is at version');
    await looks(page, 'team boats');
    await expect(t('team.cells').locator('button')).toHaveCount(12);
    await expect(t('team.dLine')).toHaveText('5 of 12 members have signed. It needs 7.');
    await expect(t('team.stays')).toContainText('What stays with the network');
    await expect(t('team.stays')).toContainText('It needs 4 of 6 towns');
    await t('team.sign').click();
    await expect(t('team.dLine')).toHaveText('6 of 12 members have signed. It needs 7.');
    await expect(t('team.sign')).toHaveCount(0);
    await t('team.more').click();
    await expect(t('team.dLine')).toHaveText('7 of 12 members have signed. It needed 7, so it is decided.');
    await expect(t('team.passed')).toBeVisible();
    await t('team.openPage').click();
    await expect(t('pg.schedule')).toBeVisible();
    await expect(t('sched.title')).toHaveText('Boat rota for the week of 30 November');
    await expect(t('sched.rows-item')).toHaveCount(3);
    await expect(t('sched.changed')).toContainText('Decision 8 of the Boat crews team changed this page.');

    await t('tab-teams').click();
    await t('rm.treasurers').click();
    await expect(t('team.notMember')).toBeVisible();
    await expect(t('team.cells').locator('button')).toHaveCount(3);
    await expect(t('team.dLine')).toHaveText('1 of 3 members have signed. It needs 2.');
    await t('rm.back').click();
    // a town: its volunteers on network decision 9, and the decisions of the town itself
    await t('rt.oldquay').click();
    await expect(t('town.kicker')).toHaveText('A town of the network with 28 volunteers. It signs a network decision once 15 of them agree.');
    await expect(t('town.net')).toHaveText('9 of its 28 volunteers have signed network decision 9, and the town signs at 15.');
    await expect(t('town.cells').locator('button')).toHaveCount(28);
    await expect(t('town.cells').locator('[data-signed="yes"]')).toHaveCount(9);
    await expect(t('town.decisions-item')).toHaveCount(1);
    await expect(t('town.decisions-item')).toContainText('Make the Boat crews team');
    await looks(page, 'town Old Quay');
    await t('rm.back').click();
    await t('rt.hillend').click();
    await expect(t('town.net')).toHaveText('The town signed network decision 9 with 25 of its 41 volunteers.');
    await t('rm.back').click();
    await t('rm.make').click();
    // a new team is a decision of the user's town, so the form lists the 46 volunteers of Riverside
    await expect(page.locator('[data-testid^="rm.member-"]')).toHaveCount(46);
    await expect(t('rm.page-schedule')).toBeVisible();
    await expect(t('rm.power-hide-post')).toBeVisible();
    await expect(t('rm.page-constitution')).toHaveCount(0);
    await fits(page);
    await t('rm.cancel').click();

    // ---- Scam List Central
    await t('nav.groups').click();
    await t('nav.scam').click();
    await expect(t('sc.version')).toHaveText('This is version 9.');
    await expect(t('sc.rows-item')).toHaveCount(3);
    await expect(t('sc.waiting')).toContainText('2 of 5 members have signed, and it needs 3. Yours is missing.');
    await looks(page, 'scam keep');
    await t('tab-community').click();
    await looks(page, 'scam community');
    await expect(t('net.line')).toHaveText('2 of 5 groups have signed. Your group needs 1 more signature, and yours is missing.');
    await expect(t('net.centralLine')).toHaveText('2 of 5. Not yet.');
    await expect(t('net.canSign')).toBeVisible();
    await t('tab-keep').click();
    await t('sc.sign').click();
    await expect(t('sc.rows-item')).toHaveCount(4);
    await expect(t('sc.version')).toHaveText('This is version 10.');
    await expect(t('sc.listed')).toBeVisible();
    await expect(t('sc.waiting')).toHaveCount(0);
    await t('tab-community').click();
    await expect(t('net.done')).toBeVisible();
    await expect(t('net.line')).toHaveText('3 of 5 groups have signed, so the site is on the shared list.');
    await expect(t('net.centralLine')).toHaveText('3 of 5. Signed.');
  } finally {
    await app.close();
  }
});

test('the Moderators team shows how it was chosen, and a rival list shows as replaced', async () => {
  test.setTimeout(240_000);
  const { app, page } = await launch();
  const t = (id: string) => page.getByTestId(id);
  try {
    await withExamples(page);
    await t('nav.groups').click();
    await t('nav.riders').click();
    await t('tab-teams').click();
    await expect(t('teams.head')).toHaveText('1 team with their own decisions');
    await looks(page, 'riders teams');
    await t('rm-mods').click();
    await expect(t('team.name')).toHaveText('Moderators team');
    // C2: the decision that chose them, its 12 names, its signatures and 2 lines on who signs what
    await expect(t('team.chosenTitle')).toHaveText(/^Decision \d+\. Choose 12 moderators for 2026$/);
    await expect(t('team.chosenLine')).toContainText(/^\d+ of \d+ members signed it, and it needed \d+\.$/);
    await expect(t('team.chosenNames-item')).toHaveCount(12);
    await expect(t('team.chosenCells').locator('button')).toHaveCount(300);
    await expect(t('team.whoSigns').locator('div')).toHaveCount(2);
    await expect(t('team.whoSigns')).toContainText('A team decision needs 7 of its 12 members.');
    await looks(page, 'riders moderators');

    // 2 rival lists. The first to reach its number takes effect, the second is replaced.
    const made = await page.evaluate(async () => {
      type Bridge = { invoke: (n: string, ...a: unknown[]) => Promise<any> };
      const b = (window as unknown as { pubstad: Bridge }).pubstad;
      const status = await b.invoke('status');
      const id = status.groups.find((g: { example: string }) => g.example === 'riders').id;
      const data = await b.invoke('group', id);
      const team = data.view.teams.find((x: { id: string }) => x.id === 'mods');
      const a = await b.invoke('act', id, { type: 'propose', change: { type: 'team.members', team: 'mods', members: team.members.slice(0, 11) }, title: 'First list of 11 moderators', body: { type: 'group', id: data.view.groups[0]?.id } });
      const c = await b.invoke('act', id, { type: 'propose', change: { type: 'team.members', team: 'mods', members: [...team.members.slice(0, 10), team.members[11]] }, title: 'Second list of 11 moderators', body: { type: 'group', id: data.view.groups[0]?.id } });
      const done = await b.invoke('act', id, { type: 'exampleSign', proposal: a.code });
      const view = done.data.view;
      return { okA: a.ok, okC: c.ok, errA: a.error, errC: c.error, status: view.proposals.map((p: { code: string; status: string }) => [p.code, p.status]).filter((x: [string, string]) => x[0] === a.code || x[0] === c.code), a: a.code, c: c.code };
    });
    expect({ a: made.errA, c: made.errC }).toEqual({ a: undefined, c: undefined });
    expect(made.okA && made.okC).toBe(true);
    expect(made.status.find((x: string[]) => x[0] === made.a)![1]).toBe('decided');
    expect(made.status.find((x: string[]) => x[0] === made.c)![1]).toBe('replaced');
    await t('tab-overview').click();
    await t('tab-teams').click();
    await t('rm-mods').click();
    const replaced = page.locator('[data-testid="team.proposals-item"][data-status="replaced"]');
    await expect(replaced).toHaveCount(1);
    await expect(replaced).toContainText('Second list of 11 moderators');
    await expect(replaced).toContainText('Replaced. A later decision changed who is in this team, so this proposal never takes effect.');
    await looks(page, 'riders replaced');
  } finally {
    await app.close();
  }
});

test('real-use controls in a group you start alone', async () => {
  const { app, page } = await launch();
  const t = (id: string) => page.getByTestId(id);
  try {
    await t('start-name').fill('Yheu-Shen'); // run 13: the name starts empty, so the test types it
    await t('make-key').click();
    // The first start stays on its screen after the key is made; Your groups opens from the sidebar.
    await t('nav.groups').click();
    await expect(t('title')).toHaveText('Your groups');
    const id = await page.evaluate(async () => {
      const r = await (window as unknown as { pubstad: { invoke: (n: string, ...a: unknown[]) => Promise<{ id: string }> } }).pubstad.invoke('startGroup', {
        name: 'Solo',
        kit: 'decide',
        threshold: 'half',
        inside: false,
      });
      return r.id;
    });
    await t(`open-group-${id}`).click();
    await expect(t('title')).toHaveText('Solo');
    await t('tab-keep').click();

    // a new version of the rules page is decided at once, 1 of 1
    await t('kp.rules').click();
    await t('pg.edit').click();
    await t('pg.content').fill('| No. | Text | By |\n| 1 | Be kind to each other. | Set by decision 1 |');
    await t('pg.propose').click();
    await expect(t('pg.rules')).toBeVisible();
    await expect(t('rules.rows-item')).toHaveCount(1);
    await expect(t('rules.caption')).toContainText('This is version 2.');

    // a new page
    await t('pg.add').click();
    await t('pg.newName').fill('Garden notes');
    await t('pg.newContent').fill('Water the garden early.');
    await t('pg.addPropose').click();
    const added = page.locator('[data-testid^="kp-garden-notes-"]');
    await expect(added).toBeVisible();
    await expect(page.locator('[data-testid^="pg.garden-notes-"]')).toContainText('Water the garden early.');

    // relays and a number in the constitution, read back
    await t('kp.constitution').click();
    await t('con.edit').click();
    await t('con.relays').fill('http://127.0.0.1:9, http://127.0.0.1:10');
    await t('con.rulePage').selectOption('two');
    await t('con.propose').click();
    await expect(t('pg.constitution')).toContainText('http://127.0.0.1:9, http://127.0.0.1:10');
    await expect(t('pg.constitution')).toContainText('2 of every 3 (1 of 1)');
    await fits(page);

    // a new team
    await t('tab-teams').click();
    await expect(t('teams.none')).toBeVisible();
    await t('rm.make').click();
    await t('rm.newName').fill('Garden team');
    await t('rm.power-hide-post').check();
    await t('rm.propose').click();
    await expect(t('team.name')).toHaveText('Garden team');
    await expect(t('team.cells').locator('button')).toHaveCount(1);
    await t('rm.back').click();
    await expect(page.locator('[data-testid^="rm-garden-"]').first()).toBeVisible();
  } finally {
    await app.close();
  }
});

/** Run 10: a screenshot for the report, saved only when RUN10_SHOTS is set. */
async function shot(page: Page, name: string) {
  if (process.env.RUN10_SHOTS) await page.screenshot({ path: resolve(__dirname, '..', '..', 'docs', 'build-run-10', 'screens', name) });
}

test('Run 10 item 1: a decision shows the text and the settings it changes, before and after', async () => {
  test.setTimeout(240_000);
  const { app, page } = await launch();
  const t = (id: string) => page.getByTestId(id);
  try {
    // an example group: network decision 9 is open and changes the page Relief fund
    await withExamples(page);
    await t('side.group.flood').click();
    await t('tab-decide').click();
    await expect(t('d.title')).toHaveText('Send the next $40,000 from the relief fund to Hill End where the river broke its bank');
    await expect(t('d.changes')).toHaveText('It changes the page Relief fund. It changes no member.');
    await expect(t('d.textBefore')).toContainText('| 3 October | 2 boats shared with Old Quay |');
    await expect(t('d.textAfter')).toContainText('Hill End');
    await expect(t('d.textAfter')).not.toBeEmpty();
    await t('d.textAfter').scrollIntoViewIfNeeded();
    // the new row sits at the end of the page, so both boxes show their end
    await page.evaluate(() => document.querySelectorAll('.b-text-box').forEach((b) => (b.scrollTop = b.scrollHeight)));
    await shot(page, '1.png');

    // a group of your own, 1 of 1: a new rule book and a new number pass at once
    const id = await page.evaluate(async () => {
      const r = await (window as unknown as { pubstad: { invoke: (n: string, ...a: unknown[]) => Promise<{ id: string }> } }).pubstad.invoke('startGroup', {
        name: 'Solo',
        kit: 'decide',
        threshold: 'half',
        inside: false,
      });
      return r.id;
    });
    await t('nav.groups').click();
    await t(`open-group-${id}`).click();
    await t('tab-keep').click();
    await t('kp.rules').click();
    await t('pg.edit').click();
    await t('pg.content').fill('| No. | Text | By |\n| 1 | Be kind to each other. | Set by decision 1 |');
    await t('pg.propose').click();
    await expect(t('rules.caption')).toContainText('This is version 2.');
    await t('kp.constitution').click();
    await t('con.edit').click();
    await t('con.rulePage').selectOption('two');
    await t('con.propose').click();
    await expect(t('pg.constitution')).toContainText('2 of every 3 (1 of 1)');

    await t('tab-decide').click();
    await t('dl.decided').click();
    await page.getByTestId('dl.item').filter({ hasText: 'Change the constitution' }).click();
    await expect(t('d.settings-item')).toHaveText(['A rule or a page. More than half before, 2 of every 3 after.']);
    await page.getByTestId('dl.item').filter({ hasNotText: 'Change the constitution' }).first().click();
    await expect(t('d.textAfter')).toHaveText('| No. | Text | By |\n| 1 | Be kind to each other. | Set by decision 1 |');
    await expect(t('d.textBefore')).toBeVisible();
    await expect(t('d.textBefore')).not.toHaveText('| No. | Text | By |\n| 1 | Be kind to each other. | Set by decision 1 |');
  } finally {
    await app.close();
  }
});

test('Run 10 item 5: a member objects to a decision that passed, and the objection undoes it', async () => {
  const { app, page } = await launch();
  const t = (id: string) => page.getByTestId(id);
  try {
    await t('start-name').fill('Yheu-Shen'); // run 13: the name starts empty, so the test types it
    await t('make-key').click();
    const id = await page.evaluate(async () => {
      const r = await (window as unknown as { pubstad: { invoke: (n: string, ...a: unknown[]) => Promise<{ id: string }> } }).pubstad.invoke('startGroup', {
        name: 'Solo',
        kit: 'decide',
        threshold: 'half',
        inside: false,
      });
      return r.id;
    });
    await t('nav.groups').click();
    await t(`open-group-${id}`).click();
    // 1 of 1: a new rule book passes at once
    await t('tab-keep').click();
    await t('kp.rules').click();
    await t('pg.edit').click();
    await t('pg.content').fill('| No. | Text | By |\n| 1 | Be kind to each other. | Set by decision 1 |');
    await t('pg.propose').click();
    await expect(t('rules.caption')).toContainText('This is version 2.');
    await t('tab-decide').click();
    await t('dl.decided').click();
    await expect(t('d.state')).toHaveText('Decided');
    // the decision passed, and the Object button is there
    await expect(t('d.object')).toBeVisible();
    await shot(page, '5.png');
    await t('d.object').click();
    await t('d.myObj').fill('The old rule book was better.');
    await t('d.file').click();
    // the objection needs 1 of 1, so it passes and undoes the decision
    await expect(t('d.state')).toHaveText('Undone');
    await expect(t('d.object')).toHaveCount(0);
    await t('dl.objections').click();
    await t('dl.item').first().click();
    await expect(t('d.changes')).toHaveText(/^It undid decision \d+ because 1 signatures were reached\.$/);
  } finally {
    await app.close();
  }
});
