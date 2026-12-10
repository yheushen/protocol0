// pnpm e2e: plays the story of the click-through in the real window, with the example groups.
// Each step clicks what the click-through clicked and checks what the screen must show. Every number on the
// screen comes from the record. Where the real record differs from a prepared number of the click-through,
// the comment says why.
import { test, expect, type Page } from '@playwright/test';
import { join } from 'node:path';
import { ready, Copy, FolderStore, newKeyPair, publicOf, TWO_OF_THREE } from 'protocol0';
import { launch } from './launch';

const clock = { now: () => Date.now() };

/** A group "Makers" with 8 members, made by another person on this computer's shared folder. */
async function makers(home: string) {
  await ready();
  const keys = Array.from({ length: 8 }, () => newKeyPair());
  const names = ['Mo', 'Pia', 'Raj', 'Sol', 'Tess', 'Uri', 'Vic', 'Wen'];
  const founder = Copy.start({
    key: keys[0],
    me: { name: names[0] },
    name: 'Makers',
    clock,
    settings: { constitution: TWO_OF_THREE },
    founders: keys.slice(1).map((k, i) => ({ name: names[i + 1], key: publicOf(k) })),
    subchats: [{ id: 'general', name: 'General' }, { id: 'newcomers', name: 'Newcomers', guests: true }],
    meta: { kit: 'talk' },
  });
  const { code } = founder.invite();
  const folder = new FolderStore(join(home, 'records'));
  folder.save(founder);
  /** Mo's computer comes online: it takes the join and shares the keys with the new guest. */
  const answer = async () => {
    founder.receive((await folder.pull(founder.id, 0)).items);
    folder.save(founder);
  };
  return { code, answer };
}

async function count(page: Page, id: string, attr = 'data-signed', value = 'yes'): Promise<number> {
  return await page.getByTestId(id).locator(`[${attr}="${value}"]`).count();
}

test('the story of the click-through plays in the real window', async () => {
  const { app, page, dirs } = await launch();
  const t = (id: string) => page.getByTestId(id).first();
  const items = (id: string) => page.getByTestId(`${id}-item`);
  const story = () => page.getByTestId('story-text');
  const waits = () => page.locator('[data-testid^="g.wait"]');
  /** The entries in the record of Flood Relief Network, from the record itself. */
  const entries = async () => {
    const s = await page.evaluate(() => (window as unknown as { pubstad: { invoke: (n: string) => Promise<{ groups: { id: string; example: string | null }[] }> } }).pubstad.invoke('status'));
    const id = s.groups.find((g) => g.example === 'flood')!.id;
    return await page.evaluate((x) => (window as unknown as { pubstad: { invoke: (n: string, a: string) => Promise<{ view: { entries: unknown[] } }> } }).pubstad.invoke('group', x).then((d) => d.view.entries.length), id);
  };
  try {
    // Step 1. Make your key.
    await expect(t('title')).toHaveText('Start on this computer');
    await t('start-name').fill('Yheu-Shen'); // run 13: the name starts empty, so the test types it
    await t('make-key').click();
    // D1: the first start stays on its screen and offers the 24 words, then start or join, and the examples on request.
    await expect(t('start.words')).toBeVisible();
    await t('open-examples').click();
    await expect(t('nav.overview')).toBeVisible({ timeout: 120_000 });
    await expect(t('title')).toHaveText('Your groups');
    await expect(story()).toHaveText(/^Step 2 of 8/);
    // The card of Flood Relief Network shows the 6 towns small, each a block of its volunteers;
    // 3 towns signed network decision 9, with 105 of the 214 volunteers.
    await expect(t('g.cells').locator('[data-town]')).toHaveCount(6);
    await expect(t('g.cells').locator('[data-town-signed="yes"]')).toHaveCount(3);
    await expect(t('g.cells').locator('button')).toHaveCount(214);
    await expect(t('g.cells').locator('[data-signed="yes"]')).toHaveCount(105);
    await expect(t('g.fishcells').locator('button')).toHaveCount(60);
    await expect(t('g.landcells').locator('button')).toHaveCount(150);
    await expect(t('g.fcells').locator('button')).toHaveCount(12);
    await expect(t('g.rcells').locator('button')).toHaveCount(12);
    await expect(t('g.wait4')).toHaveText('Sign the pause for Finn');

    // Step 2. Open the network Flood Relief Network.
    await t('nav.overview').click();
    await expect(t('title')).toHaveText('Flood Relief Network');
    await expect(page.locator('[data-testid^="tab-"]')).toHaveCount(8);
    await expect(t('m.open')).toHaveText('4');
    await expect(t('m.waiting')).toHaveText('4');
    await expect(items('rows')).toHaveCount(4);
    await expect(story()).toHaveText(/^Step 3 of 8/);
    // A row of the overview opens that decision on Decide (board FlagOverview).
    await items('rows').nth(3).click();
    await expect(t('d.kicker')).toContainText('Decision 8 of the Boat crews team');
    await expect(t('d.cells').locator('button')).toHaveCount(12);

    // Step 3. Read the thread on money for Hill End in Talk.
    await t('story-go').click();
    await expect(items('thread.posts')).toHaveCount(5);
    await expect(t('thread.hasDecision')).toBeVisible();
    await expect(t('thread.hasDecision')).toContainText('This thread became network decision 9 of the towns.');
    await t('thread.post').click();
    await expect(items('thread.posts')).toHaveCount(6);
    await expect(t('thread.posted')).toBeVisible();
    expect(await entries()).toBe(1263);
    await t('tv.chat').click();
    await expect(items('chat.posts')).toHaveCount(9);
    await t('tv.threads').click();
    await expect(story()).toHaveText(/^Step 4 of 8/);

    // Step 4. Sign network decision 9 in Decide. Riverside has 23 of the 24 signatures it needs, so the user's
    // signature brings in Riverside as the 4th of 6 towns: the decision takes effect, and step 5 is never needed.
    await t('story-go').click();
    await expect(t('d.count')).toHaveText('3');
    await expect(t('d.sign')).toHaveText('Sign for Riverside');
    await expect(t('d.cells').locator('button')).toHaveCount(214);
    await expect(t('dl.open')).toHaveText('Open 4');
    await expect(page.getByTestId('dl.item')).toHaveCount(4);
    expect(await count(page, 'd.cells')).toBe(105);
    await t('d.cells').locator('button').nth(10).click();
    await expect(t('d.picked')).toHaveText(/^Volunteer \d+ has (already|not yet) signed this decision\.$/);
    await t('d.object').click();
    await expect(t('d.objForm')).toBeVisible();
    await t('d.file').click();
    await expect(items('d.objs')).toHaveCount(2);
    await expect(t('d.objLine')).toHaveText('2 objections');
    expect(await entries()).toBe(1264);
    await t('d.sign').click();
    await expect(t('d.count')).toHaveText('4');
    await expect(t('d.passed')).toBeVisible();
    // The decision takes effect at the user's signature, so no extra entry.
    expect(await entries()).toBe(1265);
    expect(await count(page, 'd.cells')).toBe(106);
    await expect(story()).toHaveText(/^Step 6 of 8/);

    // Step 6. See the changed page in Keep.
    await t('d.openPage').click();
    await expect(t('pg.fund')).toBeVisible();
    await expect(items('fund.rows')).toHaveCount(4);
    await expect(items('fund.rows').nth(3)).toContainText('$40,000');
    await expect(t('fund.changed')).toBeVisible();
    await expect(story()).toHaveText(/^Step 7 of 8/);

    // Step 7. Find your signature in the Record.
    await t('story-go').click();
    await expect(items('entries')).toHaveCount(7);
    await expect(items('entries').first()).toContainText('Page Relief fund changed');
    await expect(story()).toHaveText(/^Step 8 of 8/);

    // Step 8. Try to break the group in the Record.
    await t('story-go').click();
    await expect(t('test.none')).toBeVisible();
    await t('tests.old').click();
    await expect(t('test.shown')).toBeVisible({ timeout: 60_000 });
    await expect(story()).toHaveText(/^The story is done/);
    for (const which of ['tests.one', 'tests.removed', 'tests.maker']) {
      await t(which).click();
      await expect(t('test.shown')).toBeVisible({ timeout: 60_000 });
    }
    await expect(t('test.text')).toHaveText(/^No copy takes orders/, { timeout: 60_000 });

    // Towns and teams (board FlagTeams).
    await t('tab-teams').click();
    await expect(page.locator('[data-testid^="town-card-"]')).toHaveCount(6);
    await t('rm.boats').click();
    await expect(t('team.sign')).toBeVisible();
    await expect(t('team.cells').locator('button')).toHaveCount(12);
    await t('team.sign').click();
    await expect(t('team.dLine')).toHaveText(/^6 of 12/);
    await t('team.more').click();
    await expect(t('team.passed')).toBeVisible();
    await t('rm.back').click();
    await t('rm.treasurers').click();
    await expect(t('team.notMember')).toBeVisible();
    await expect(t('team.cells').locator('button')).toHaveCount(3);
    await t('rm.back').click();
    await t('rt.riverside').click();
    await expect(t('town.kicker')).toHaveText('A town of the network with 46 volunteers. It signs a network decision once 24 of them agree. It is your town.');
    await expect(t('town.cells').locator('button')).toHaveCount(46);
    await t('rm.back').click();
    await t('rt.hillend').click();
    await expect(t('town.cells').locator('button')).toHaveCount(41);
    await t('rm.back').click();

    // Keep.
    await t('tab-keep').click();
    await t('kp.schedule').click();
    await expect(t('pg.schedule')).toBeVisible();
    await expect(t('sched.changed')).toBeVisible();
    await expect(items('sched.rows')).toHaveCount(3);
    await expect(t('sched.title')).toHaveText('Boat rota for the week of 30 November');
    await t('kp.constitution').click();
    await expect(t('pg.constitution')).toBeVisible();
    await expect(t('con.open11')).toBeVisible();
    await t('kp.netrules').click();
    await expect(items('rules.rows')).toHaveCount(4);

    // Talk: a proposal from a thread becomes network decision 12.
    await t('tab-talk').click();
    await t('th.t2').click();
    await expect(t('thread.propose')).toBeVisible();
    await expect(page.getByTestId('thread.hasDecision')).toHaveCount(0);
    await t('th.t3').click();
    await expect(page.locator('[data-testid="thread.posts-item"][data-hidden="yes"]')).toHaveCount(1);
    await t('th.t2').click();
    await t('thread.propose').click();
    await expect(t('d.kicker')).toContainText('Network decision 12.');
    await expect(page.getByTestId('dl.item').filter({ hasText: 'Network decision 12' })).toHaveCount(1);
    // The proposal counts as the proposer's signature: 1 of 214 volunteers, and no town yet.
    await expect(t('d.count')).toHaveText('0');
    await expect(t('d.line')).toContainText('1 of the 214 volunteers have signed so far.');
    await t('d.more').click();
    await expect(t('d.passed')).toBeVisible();
    await expect(t('d.count')).toHaveText('4');
    await t('d.openPage').click();
    await expect(t('pg.netrules')).toBeVisible();
    await expect(items('rules.rows')).toHaveCount(5);

    // Network decisions 10 and 11.
    await t('tab-decide').click();
    await page.getByTestId('dl.item').filter({ hasText: 'Network decision 10' }).click();
    await expect(t('d.kicker')).toContainText('Network decision 10.');
    await expect(t('d.count')).toHaveText('1');
    await t('d.more').click();
    await expect(t('d.passed')).toBeVisible();
    await t('d.openPage').click();
    await expect(items('rules.rows').nth(1)).toContainText('400 sandbags');
    await expect(items('rules.rows')).toHaveCount(5);
    await t('tab-decide').click();
    await page.getByTestId('dl.item').filter({ hasText: 'Network decision 11' }).click();
    await t('d.sign').click();
    await expect(t('d.count')).toHaveText('0');
    await expect(t('d.line')).toContainText('6 of the 214 volunteers');
    await t('d.more').click();
    await expect(t('d.passed')).toBeVisible();
    await expect(t('d.count')).toHaveText('4');
    await t('d.openPage').click();
    await expect(t('pg.constitution')).toBeVisible();
    await expect(page.getByTestId('con.open11')).toHaveCount(0);
    await expect(t('pg.constitution')).toContainText('Spending more than $2,000 from the fund needs a network decision.');

    // Overview filters.
    // Every open decision of the user is decided now (decision 8 of the Boat crews team in Teams); the filters moved to Decide.
    await t('tab-overview').click();
    await expect(t('m.open')).toHaveText('0');
    await expect(t('m.waiting')).toHaveText('0');
    await t('tab-decide').click();
    await expect(t('dl.open')).toHaveText('Open 0');
    await t('dl.decided').click();
    const decidedCount = Number((await t('dl.decided').innerText()).replace(/\D/g, ''));
    expect(decidedCount).toBeGreaterThan(15);
    await expect(page.getByTestId('dl.item')).toHaveCount(decidedCount);
    await t('dl.objections').click();
    await expect(page.getByTestId('dl.item')).toHaveCount(2);
    await t('dl.item').first().click();
    await expect(t('d.kicker')).toContainText('Objection to network decision 9');
    await t('dl.open').click();

    // Members.
    await t('tab-members').click();
    await expect(t('caption')).toContainText('214 volunteers in 6 towns');
    // Board FlagMembers lists each volunteer with the town and every team of that volunteer, so the teams are counted on the list.
    await expect(page.getByTestId('mem.row')).toHaveCount(7);
    await t('mem.more').click();
    await expect(page.getByTestId('mem.row')).toHaveCount(214);
    await expect(page.getByTestId('mem.team').filter({ hasText: 'Boat crews team' })).toHaveCount(12);
    await expect(page.getByTestId('mem.team').filter({ hasText: 'Treasurers team' })).toHaveCount(3);
    await t('mem.makeCode').click();
    await expect(t('mem.codeShown')).toBeVisible();

    // Helper.
    await t('tab-helper').click();
    await expect(t('hp.title')).toHaveText('The helper is off for Flood Relief Network');
    await t('hp.turnOn').click();
    await t('hp.openDecision').click();
    await t('d.more').click();
    await expect(t('d.passed')).toBeVisible();
    await t('tab-helper').click();
    await expect(t('hp.title')).toHaveText('The helper is on for Flood Relief Network');
    await t('hp.ask1').click();
    await expect(t('hp.answer')).toBeVisible();
    await t('hp.ask3').click();
    await t('hp.trySign').click();
    await expect(t('hp.refused')).toBeVisible({ timeout: 60_000 });

    // Bay Fishers Co-op: decision 14 needs 40 of 60 families (board FlagFishers).
    await t('nav.groups').click();
    await t('nav.fishers').click();
    await expect(t('title')).toHaveText('Bay Fishers Co-op');
    await t('tab-decide').click();
    await expect(t('d.kicker')).toContainText('Decision 14 of the co-op.');
    await expect(t('d.count')).toHaveText('37');
    await t('d.sign').click();
    await expect(t('d.count')).toHaveText('38');
    await expect(t('d.more')).toHaveText('Let 2 more families sign');
    await t('d.more').click();
    await expect(t('d.passed')).toBeVisible();
    await expect(t('d.count')).toHaveText('40');

    // Greenfield Land Trust: decision 6 needs 113 of 150 households (board FlagLand).
    await t('nav.groups').click();
    await t('nav.land').click();
    await expect(t('title')).toHaveText('Greenfield Land Trust');
    await t('tab-decide').click();
    await expect(t('d.kicker')).toContainText('Decision 6 of the trust.');
    await expect(t('d.count')).toHaveText('98');
    await t('d.sign').click();
    await expect(t('d.count')).toHaveText('99');
    await expect(t('d.more')).toHaveText('Let 14 more households sign');
    await t('d.more').click();
    await expect(t('d.passed')).toBeVisible();
    await expect(t('d.count')).toHaveText('113');

    // The Renters Forum. The co-op and the trust have decided, so the riders, the renters and the Scam List wait.
    await t('nav.groups').click();
    await expect(waits()).toHaveText(['Sign the pause for Finn', 'Let Mia in and hide 1 post', 'Sign network decision 4']);
    await expect(t('g.forumLine')).toHaveText(/^A join request/);
    await t('nav.forum').click();
    await expect(t('title')).toHaveText('Renters Forum');
    await expect(page.getByText('Talk kit', { exact: true })).toBeVisible();
    await expect(items('fo.posts')).toHaveCount(3);
    await expect(t('fo.join.sign')).toBeVisible();
    await t('p.hide').click();
    await expect(items('fo.posts').nth(2)).toContainText('Hidden by 7 of 12');
    await expect(page.getByTestId('p.hide')).toHaveCount(0);
    await t('fo.join.sign').click();
    await expect(t('fo.join.line')).toHaveText(/^6 of 12/);
    await t('fo.join.more').click();
    await expect(t('fo.join.done')).toBeVisible();
    await expect(t('fo.memberLine')).toHaveText(/^13 members/);
    await expect(t('caption')).toContainText('13 renters');
    await t('ft.general').click();
    await expect(t('fo.title')).toHaveText('General');
    await t('ft.heating').click();
    await expect(t('fo.kicker')).toHaveText('Sub chat inside Repairs');
    await t('ft.letters').click();
    await t('ft.newcomers').click();
    await t('ft.repairs').click();
    await t('fo.openSub').click();
    await expect(t('fo.title')).toHaveText('Moving out');
    await expect(t('fo.empty')).toBeVisible();
    await t('fo.post').click();
    await expect(items('fo.posts')).toHaveCount(1);
    await expect(t('fo.posted')).toBeVisible();
    await t('ft.deposits').click();
    await t('tab-decide').click();
    // The decisions of the forum are on Decide, like every group: 5 decisions, and none is open.
    await expect(t('dl.open')).toHaveText('Open 0');
    await expect(t('dl.decided')).toHaveText('Decided 5');

    await t('nav.groups').click();
    await expect(waits()).toHaveText(['Sign the pause for Finn', 'Sign network decision 4']);
    await expect(t('g.forumLine')).toHaveText(/^Nothing waits/);
    await expect(t('g.ridersTop')).toHaveText(/^The moderators decide on a pause, and 6 of 12/);
    await expect(t('g.ridersLine')).toHaveText(/^You are a moderator/);
    await expect(story()).toHaveText('The story is done. Next, open the Riders Forum.');

    // The Riders Forum: the pause and the appeal.
    await t('story-go').click();
    await expect(t('title')).toHaveText('Riders Forum');
    await expect(t('rf.title')).toHaveText('Road warnings');
    await expect(items('rf.posts')).toHaveCount(3);
    await t('p.openMods').click();
    await expect(t('rf.title')).toHaveText('Moderators');
    await expect(t('rf.kicker')).toHaveText(/^Closed sub chat/);
    await expect(items('rf.posts')).toHaveCount(2);
    await expect(t('rf.pause.cells').locator('button')).toHaveCount(12);
    expect(await count(page, 'rf.pause.cells')).toBe(6);
    await expect(t('rf.pause.line')).toHaveText('6 of 12 moderators have signed, and it needs 7.');
    await t('rf.pause.sign').click();
    await expect(t('rf.pause.done')).toBeVisible();
    await expect(t('rf.appeal.sign')).toBeVisible();
    await expect(t('rf.appeal.line')).toHaveText(/^64 of 300/);
    await expect(story()).toHaveText('The story is done. A member appeals in the Riders Forum.');
    await t('rft.roads').click();
    await expect(t('rf.title')).toHaveText('Road warnings');
    await expect(page.getByTestId('p.openMods')).toHaveCount(0);
    await expect(t('rf.appeal.sign')).toBeVisible();
    await t('rft.flooded').click();
    await expect(t('rf.kicker')).toHaveText('Sub chat inside Road warnings');
    await t('rft.pay').click();
    await t('rft.general').click();
    await t('rft.newcomers').click();
    await t('rf.post').click();
    await expect(t('rf.posted')).toBeVisible();
    await expect(items('rf.posts')).toHaveCount(2);
    await expect(items('rf.posts').nth(1)).toContainText('You');
    await t('tab-decide').click();
    // 6 decisions: the pause and the others are decided, and the appeal of all members is the 1 open item.
    await expect(t('dl.open')).toHaveText('Open 0');
    await expect(t('dl.objections')).toHaveText('Objections 1');
    await expect(t('dl.decided')).toHaveText('Decided 5');
    await expect(t('d.count')).toHaveText('64');
    await t('tab-talk').click();
    await t('rf.appeal.sign').click();
    await expect(t('rf.appeal.line')).toHaveText(/^65 of 300/);
    await expect(t('rf.appeal.more')).toHaveText('Let 86 more members sign');
    await t('rf.appeal.more').click();
    await expect(t('rf.appeal.done')).toBeVisible({ timeout: 60_000 });
    await expect(t('rf.appeal.line')).toHaveText(/^151 of 300/);
    await expect(story()).toHaveText('The story is done. Next, open the Renters Forum.');
    await t('tab-decide').click();
    await expect(t('dl.open')).toHaveText('Open 0');
    await t('dl.objections').click();
    await t('dl.item').first().click();
    await expect(t('d.state')).toContainText('Decided');
    await expect(t('d.count')).toHaveText('151');
    await t('nav.groups').click();
    await expect(t('g.ridersTop')).toHaveText(/^The pause ended/);
    await expect(t('g.ridersLine')).toHaveText(/^Nothing waits/);

    // The Scam List.
    await t('nav.scam').click();
    await expect(t('title')).toHaveText('Scam List Central');
    await expect(items('sc.rows')).toHaveCount(3);
    await expect(t('sc.waiting')).toBeVisible();
    await t('tab-community').click();
    await expect(t('net.sign')).toBeVisible();
    await t('tab-keep').click();
    await t('sc.sign').click();
    await expect(t('sc.listed')).toBeVisible();
    await expect(items('sc.rows')).toHaveCount(4);
    await t('tab-community').click();
    await expect(t('net.done')).toBeVisible();

    // Start a group.
    await t('nav.groups').click();
    await t('tab-startGroup').click();
    await t('sg.o.two').click();
    await t('sg.o.inside').click();
    await t('sg.start').click();
    await expect(t('title')).toHaveText('Your groups');
    await expect(items('g.extra')).toHaveCount(1);
    await expect(items('g.extra').first()).toContainText('1 member. 2 of every 3. You are the only member.');

    // Join with a code from a real group on this computer.
    const mk = await makers(dirs.home);
    await t('tab-join').click();
    await page.getByTestId('j.code').fill(mk.code);
    await t('j.join').click();
    await expect(t('j.done')).toBeVisible({ timeout: 30_000 });
    await mk.answer();
    await t('nav.groups').click();
    await expect(items('g.extra')).toHaveCount(2);
    await expect(items('g.extra').nth(1)).toContainText('8 members. You are a guest with no vote.', { timeout: 30_000 });
    await expect(t('g.wait1')).toHaveText('Nothing waits for you.');

    // You and Apps.
    await t('nav.you').click();
    await t('y.link').click();
    await expect(t('y.shown')).toBeVisible();
    await t('nav.apps').click();
    await t('ap.approve').click();
    await expect(t('ap.shown')).toBeVisible();

    // The Record of Flood Relief Network again.
    await t('nav.groups').click();
    await t('nav.overview').click();
    await t('tab-record').click();
    await t('rv.newest').click();
    await expect(items('entries')).toHaveCount(7);

    // Start again: the example groups are made again. Your key stays, so the story starts at step 2.
    await t('story-reset').click();
    await expect(story()).toHaveText(/^Step 2 of 8/, { timeout: 120_000 });
    await t('nav.overview').click();
    await expect(t('m.entries')).toHaveText('1,262');

    // A second path: the decision passes with no signature of the user.
    await t('tab-decide').click();
    await expect(t('d.more')).toHaveText('Let 1 more town sign');
    await t('d.more').click();
    await expect(t('d.passed')).toBeVisible();
    await expect(t('d.count')).toHaveText('4');
    // Riverside signed without the user: square 105 is the user's, and it stays empty.
    await expect(t('d.cells').locator('button').nth(104)).toHaveAttribute('data-mine', 'yes');
    await expect(t('d.cells').locator('button').nth(104)).toHaveAttribute('data-signed', 'no');
    await t('nav.groups').click();
    await t('nav.riders').click();
    await expect(page.getByTestId('rf.pause.sign')).toHaveCount(0);
    await t('rft.moderators').click();
    await expect(t('rf.pause.sign')).toBeVisible();
    await expect(page.getByTestId('rf.appeal.sign')).toHaveCount(0);
    await t('rf.pause.sign').click();
    await expect(t('rf.appeal.sign')).toBeVisible();
    await expect(t('rf.appeal.more')).toHaveText('Let 87 more members sign');
    await t('rf.appeal.more').click();
    await expect(t('rf.appeal.done')).toBeVisible({ timeout: 60_000 });
    await expect(t('rf.appeal.line')).toHaveText(/^151 of 300/);
  } finally {
    await app.close();
  }
});
