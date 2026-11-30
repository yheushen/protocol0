// Talk in Flood Relief Network (threads and chat), the Renters Forum and the Riders Forum, in the real window.
// It also checks the sub chat column, the pinned decision card, the tools on hover, how the moderators were chosen,
// the look checks (lone words, spills, equal rows of squares) and the notification settings and lines.
import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch, withExamples } from './launch';

const CHECKS = resolve(__dirname, 'checks');

/** The two checks of the reference run in the page. Each returns a list, and an empty list is a pass. */
async function lookIsClean(page: Page, label: string): Promise<void> {
  const lone = readFileSync(resolve(CHECKS, 'lone-words.js'), 'utf8').replace('export const findLoneWords =', 'window.__lone =');
  const spill = readFileSync(resolve(CHECKS, 'spills.js'), 'utf8').replace('export const findSpills =', 'window.__spill =');
  await page.evaluate(`${lone}\n${spill}`);
  const lones = await page.evaluate(() => (window as unknown as { __lone: () => string[] }).__lone());
  const spills = await page.evaluate(() => (window as unknown as { __spill: () => string[] }).__spill());
  expect(lones, `${label}: lines that end with 1 word alone`).toEqual([]);
  expect(spills, `${label}: text that spills out of its box`).toEqual([]);
}

/** Every set of squares on the screen has rows of equal length, and its rows stay inside the number it was given. */
async function squaresAreEven(page: Page): Promise<number> {
  const sets = await page.evaluate(() =>
    [...document.querySelectorAll('.squares')].map((box) => {
      const rows = new Map<number, number>();
      for (const b of box.querySelectorAll('button')) {
        const top = Math.round(b.getBoundingClientRect().top);
        rows.set(top, (rows.get(top) ?? 0) + 1);
      }
      return { id: box.getAttribute('data-testid') ?? '', cols: Number(box.getAttribute('data-cols') ?? 0), rows: [...rows.values()] };
    }),
  );
  for (const s of sets) {
    expect(new Set(s.rows).size, `squares ${s.id} have rows of ${s.rows.join(', ')}`).toBe(1);
    expect(s.cols, `squares ${s.id} are given a number per row`).toBeGreaterThan(0);
  }
  return sets.length;
}

test('Talk: Flood Relief Network threads and chat, the Renters Forum cards, the Riders Forum pause and appeal', async () => {
  const { app, page } = await launch();
  const id = (x: string) => page.getByTestId(x);
  // Nothing is cut off: the area under the header has no hidden overflow.
  const fits = async () => { const m = await page.evaluate(() => { const b = document.querySelector('.body') as HTMLElement; return [b.scrollHeight, b.clientHeight, window.innerHeight]; }); expect(m[0]).toBeLessThanOrEqual(m[1] + 1); };
  try {
    await withExamples(page);

    // ----- Flood Relief Network: threads sit in the column of sub chats
    await id('side.group.flood').click();
    await id('tab-talk').click();
    await expect(id('screen-talk')).toBeVisible();
    await expect(id('talk.subs')).toBeVisible();
    await expect(id('thread.posts-item')).toHaveCount(5);
    await expect(id('th.t1')).toContainText('5 posts. This thread became network decision 9 of the towns.');
    // the day of the last post of the thread on sandbags, as the record holds it
    const lastDay = await page.evaluate(async () => {
      const b = (window as unknown as { pubstad: { invoke: (n: string, ...a: unknown[]) => Promise<any> } }).pubstad;
      const s = await b.invoke('status');
      const v = (await b.invoke('group', s.groups.find((g: { example: string }) => g.example === 'flood').id)).view;
      const t = Math.max(...v.posts.filter((p: { subchat: string }) => p.subchat === 'sandbags').map((p: { time: number }) => p.time));
      return new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
    });
    await expect(id('th.t2')).toContainText(`4 posts. The last post is from ${lastDay}.`);
    await expect(id('thread.hasDecision')).toBeVisible();
    await expect(id('thread.kicker')).toHaveText('Thread in Flood Relief Network with 5 posts');
    await expect(page.getByText('AI with no vote')).toBeVisible();
    // The helper answer comes right after the post it answers (Jack's post is the 3rd).
    await expect(id('thread.posts-item').nth(3)).toContainText('The helper');
    await fits();

    // C1: the open network decision 9 is pinned above the posts with 1 square for each town and the Sign button.
    await expect(id('pin.decision')).toBeVisible();
    await expect(id('pin.decision')).toContainText('Network decision 9');
    await expect(id('pin.decision')).toContainText('Send the next $40,000 from the relief fund to Hill End');
    const pinBox = (await id('pin.decision').boundingBox())!;
    const postsBox = (await page.locator('.tk-posts').boundingBox())!;
    expect(pinBox.y + pinBox.height).toBeLessThanOrEqual(postsBox.y + 1);
    await expect(id('pin.cells').locator('button')).toHaveCount(6);
    await expect(id('pin.cells').locator('[data-signed="yes"]')).toHaveCount(3);
    await expect(id('pin.cells').locator('[data-mine="yes"]')).toHaveAttribute('title', 'Riverside');
    expect(await squaresAreEven(page)).toBeGreaterThan(0);
    const before = await id('pin.line').innerText();
    expect(before).toBe('3 of 6 towns have signed, and it needs 4.');
    await id('pin.sign').click();
    // The shell shows the message after signing; Talk builds none. The user's signature brings in Riverside, the 4th town.
    await expect(id('toast.text')).toContainText('You signed and 4 of 6 towns have signed, so the change of the page is decided.');
    await expect(id('pin.line')).not.toHaveText(before);
    await expect(id('pin.line')).toHaveText('4 of 6 towns have signed, and it needs 4.');
    await expect(id('pin.sign')).toHaveCount(0);
    await expect(id('pin.decision')).toContainText('Decided');
    await expect(id('pin.decision')).toContainText('You have signed, and the record keeps your signature.');

    // C1: the tools of a post show only when the pointer is over the post.
    const opacity = (loc: ReturnType<typeof id>) => loc.evaluate((e) => getComputedStyle(e).opacity);
    const postBox = id('thread.posts-item').nth(1);
    expect(await opacity(postBox.getByTestId('p.tools'))).toBe('0');
    await postBox.hover();
    await expect.poll(() => opacity(postBox.getByTestId('p.tools'))).toBe('1');
    await page.mouse.move(2, 2);
    await expect.poll(() => opacity(postBox.getByTestId('p.tools'))).toBe('0');

    await id('thread.post').click();
    await expect(id('thread.posted')).toBeVisible();
    await expect(id('thread.posts-item')).toHaveCount(6);
    await fits();

    // ----- Flood Relief Network: answer Jack's post (the 3rd), the answer shows 1 step in right after her post and her helper answer
    // (the newest 6 posts show, so the first post has moved out)
    await id('thread.posts-item').nth(2).getByTestId('p.answer').click();
    await expect(id('thread.answering')).toBeVisible();
    await id('thread.post').click();
    await expect(id('thread.posts-item')).toHaveCount(6);
    await expect(id('thread.posts-item').nth(3)).toHaveAttribute('data-depth', '1');
    await expect(id('thread.posts-item').nth(3)).toContainText('You');
    await fits();
    // The earlier posts come back on a click.
    await id('talk.earlier').click();
    await expect(id('thread.posts-item')).toHaveCount(7);
    await expect(id('talk.earlier')).toHaveCount(0);

    // ----- Flood Relief Network: chat shows the newest 9 posts
    await id('tv.chat').click();
    await expect(id('chat.posts-item')).toHaveCount(9);
    await expect(id('chat.posts-item').last()).toContainText('in Money for Hill End');
    await id('tv.threads').click();

    // ----- Flood Relief Network: the hidden post in thread 3, hidden by decision 1 of Riverside
    await id('th.t3').click();
    await expect(id('thread.hidden')).toContainText('This post is hidden by decision 1, and 24 of 43 members signed it.');

    // ----- Flood Relief Network: propose a rule of the network from the thread on sandbags
    await id('th.t2').click();
    await id('thread.propose').click();
    await expect(id('screen-decide')).toBeAttached();
    await expect(id('d.kicker')).toContainText('Network decision 12.');
    await id('tab-talk').click();
    await id('th.t2').click();
    await expect(id('thread.hasDecision')).toContainText('This thread became network decision 12 of the towns.');
    await expect(id('thread.propose')).toHaveCount(0);

    // ----- Flood Relief Network: propose to hide a post in thread 3, the card shows under it
    await id('th.t3').click();
    const hideButtons = id('thread.posts-item').getByTestId('p.proposeHide');
    const hideBefore = await hideButtons.count();
    await hideButtons.first().click();
    await expect(id('p.flagged')).toBeVisible();
    await expect(hideButtons).toHaveCount(hideBefore - 1);

    // ----- Renters Forum
    await id('side.group.renters').click();
    await expect(id('fo.title')).toHaveText('Deposits');
    await expect(id('fo.kicker')).toHaveText('Sub chat of the Renters Forum');
    await expect(id('fo.posts-item')).toHaveCount(3);
    await expect(id('fo.join.line')).toHaveText('5 of 12 members have signed, and it needs 7.');
    // The join card is pinned above the posts.
    const joinBox = (await id('fo.join.canSign').boundingBox())!;
    const forumPosts = (await page.locator('.tk-posts').boundingBox())!;
    expect(joinBox.y + joinBox.height).toBeLessThanOrEqual(forumPosts.y + 1);
    await expect(id('p.proposePause')).toHaveCount(0);
    await id('p.hide').click();
    await expect(id('p.hidden')).toHaveText('Hidden by 7 of 12 members. Its words are gone from every copy.');
    await expect(id('toast.text')).toContainText('the hiding of the post is decided');
    await id('fo.join.sign').click();
    await expect(id('fo.join.signed')).toBeVisible();
    await expect(id('fo.join.line')).toContainText('6 of 12');
    await id('fo.join.more').click();
    await expect(id('fo.join.done')).toBeVisible();
    // The box About this group holds the lines it always held.
    await expect(id('talk.about-panel')).toBeHidden();
    await id('talk.about').click();
    await expect(id('talk.about-panel')).toBeVisible();
    await expect(id('fo.memberLine')).toHaveText('13 members who met in this app');
    await id('talk.about').click();
    await expect(id('talk.about-panel')).toBeHidden();
    // answer a post in Deposits: the answer shows 1 step in under it
    await id('fo.posts-item').nth(0).getByTestId('p.answer').click();
    await id('fo.post').click();
    await expect(id('fo.posts-item')).toHaveCount(4);
    await expect(id('fo.posts-item').nth(1)).toHaveAttribute('data-depth', '1');
    await fits();
    await id('ft.general').click();
    await expect(id('fo.title')).toHaveText('General');
    await id('fo.posts-item').nth(0).getByTestId('p.proposeHide').click();
    await expect(id('p.flagged')).toBeVisible();
    await id('ft.heating').click();
    await expect(id('fo.kicker')).toHaveText('Sub chat inside Repairs');
    await id('ft.letters').click();
    await id('ft.repairs').click();
    await id('fo.openSub').click();
    await expect(id('fo.title')).toHaveText('Moving out');
    await expect(id('fo.empty')).toBeVisible();
    await expect(id('fo.hasMoving')).toBeVisible();
    await id('fo.post').click();
    await expect(id('fo.posted')).toBeVisible();
    await expect(id('fo.posts-item')).toHaveCount(1);
    await expect(id('fo.empty')).toHaveCount(0);
    await id('ft.moving').click();
    await expect(id('fo.title')).toHaveText('Moving out');

    // ----- Riders Forum
    await id('side.group.riders').click();
    await expect(id('rf.title')).toHaveText('Road warnings');
    await expect(id('rf.posts-item')).toHaveCount(3);
    await expect(id('p.hidden')).toContainText('Hidden by 8 of 12 moderators');
    await expect(id('p.openMods')).toBeVisible();
    await expect(id('rf.appeal.line')).toHaveCount(0);
    await id('p.openMods').click();
    await expect(id('rf.title')).toHaveText('Moderators');
    await expect(id('rf.kicker')).toContainText('Closed sub chat with 12 members');
    await expect(id('rf.pause.cells').locator('button')).toHaveCount(12);
    await expect(id('rf.pause.line')).toHaveText('6 of 12 moderators have signed, and it needs 7.');
    await id('rf.pause.sign').click();
    await expect(id('toast.text')).toHaveText('You signed and 7 of 12 have signed, so the pause is decided.');
    await expect(id('rf.pause.done')).toContainText('cannot post for 30 days');
    await expect(id('rf.pause.line')).toHaveText('7 of 12 moderators signed the pause.');
    await expect(id('rf.appeal.line')).toContainText('64 of 300 members have signed to end the pause, and it needs 151.');
    await id('rft.roads').click();
    await expect(id('rf.appeal.canSign')).toBeVisible();
    await expect(id('p.openMods')).toHaveCount(0);
    await id('rf.appeal.sign').click();
    await expect(id('rf.appeal.line')).toContainText('65 of 300');
    await id('rf.appeal.more').click();
    await expect(id('rf.appeal.done')).toContainText('151 of 300');
    await id('rf.post').click();
    await expect(id('rf.posted')).toBeVisible();

    // a moderator proposes a pause on a rider's post, and proposes to hide another
    await id('rft.general').click();
    await expect(id('p.proposePause').first()).toBeVisible();
    await id('rf.posts-item').nth(0).getByTestId('p.proposePause').click();
    await expect(id('talk.notice')).toContainText('You proposed a pause for Ruth');
    await id('rf.posts-item').nth(1).getByTestId('p.proposeHide').click();
    await expect(id('p.flagged')).toBeVisible();
    await id('rft.moderators').click();
    await expect(id('rf.pause.canSign')).toBeVisible();
    await fits();
  } finally {
    await app.close();
  }
});

test('Talk: how the moderators were chosen, the look checks and the search result', async () => {
  const { app, page } = await launch();
  const id = (x: string) => page.getByTestId(x);
  try {
    await withExamples(page);
    await expect(page.getByTestId('title')).toBeVisible();

    // ----- the look checks at 1280 by 800 with the example groups open
    const size = await page.evaluate(() => [window.innerWidth, window.innerHeight]);
    expect(size[0]).toBe(1280);
    expect(size[1]).toBe(800);

    await id('side.group.flood').click();
    await id('tab-talk').click();
    await expect(id('pin.decision')).toBeVisible();
    await lookIsClean(page, 'Flood Relief Network, Talk, thread 1');
    expect(await squaresAreEven(page)).toBeGreaterThan(0);
    for (const t of ['th.t2', 'th.t3']) {
      await id(t).click();
      await lookIsClean(page, `Flood Relief Network, Talk, ${t}`);
    }
    await id('tv.chat').click();
    await lookIsClean(page, 'Flood Relief Network, Talk, chat');

    await id('side.group.renters').click();
    await expect(id('fo.join.canSign')).toBeVisible();
    await lookIsClean(page, 'Renters Forum, Talk');
    expect(await squaresAreEven(page)).toBeGreaterThan(0);

    await id('side.group.riders').click();
    await expect(id('rf.title')).toHaveText('Road warnings');
    await lookIsClean(page, 'Riders Forum, Road warnings');

    // ----- C2: the Moderators sub chat shows how the moderators were chosen
    await id('p.openMods').click();
    await expect(id('rf.title')).toHaveText('Moderators');
    await expect(id('rf.mods')).toBeVisible();
    await expect(id('rf.mods.title')).toHaveText('Choose 12 moderators for 2026');
    await expect(id('rf.mods.names').locator('span')).toHaveCount(12);
    await expect(id('rf.mods.names')).toContainText('Owen');
    await expect(id('rf.mods.names')).toContainText('Ruth');
    await expect(id('rf.mods.names')).toContainText('You');
    await expect(id('rf.mods.signed')).toHaveText(/^204 of 301 members signed on \d+ \w+ \d{4}, and it needed 151\.$/);
    await expect(id('rf.mods.who1')).toContainText('12 moderators sign to hide a post or to pause a member');
    await expect(id('rf.mods.who2')).toContainText('All 300 members sign an appeal against a pause');
    await expect(id('rf.pause.canSign')).toBeVisible();
    await lookIsClean(page, 'Riders Forum, Moderators');
    expect(await squaresAreEven(page)).toBeGreaterThan(0);
    // The header sits above the pinned card.
    const mods = (await id('rf.mods').boundingBox())!;
    const pin = (await id('rf.pause.canSign').boundingBox())!;
    expect(mods.y + mods.height).toBeLessThanOrEqual(pin.y);
    // The other sub chats of the Riders Forum show no such box.
    await id('rft.roads').click();
    await expect(id('rf.mods')).toHaveCount(0);

    // ----- route.select: a search result opens that sub chat (here a closed one)
    await id('search.open').click();
    await id('search.input').fill('Moderators');
    await id('search.hit').filter({ hasText: 'Sub chat' }).first().click();
    await expect(id('screen-talk')).toBeVisible();
    await expect(id('rf.title')).toHaveText('Moderators');

    // ----- route.select: Flood Relief Network opens the thread that the search names
    await id('search.open').click();
    await id('search.input').fill('Sandbags for the next');
    await id('search.hit').filter({ hasText: 'Sub chat' }).first().click();
    await expect(id('thread.title')).toHaveText('Sandbags for the next flood');

    // ----- a click on a notification asks the window to open an item: the same path, from the main process
    const riders = await page.evaluate(async () => {
      const b = (window as unknown as { pubstad: { invoke: (n: string, ...a: unknown[]) => Promise<any> } }).pubstad;
      const s = await b.invoke('status');
      const g = s.groups.find((x: { example: string }) => x.example === 'riders');
      const d = await b.invoke('group', g.id);
      return { id: g.id as string, mods: d.view.subchats.find((x: { team?: string }) => x.team).id as string };
    });
    await app.evaluate(({ BrowserWindow }, to) => BrowserWindow.getAllWindows()[0].webContents.send('pubstad:open', to), { id: riders.id, tab: 'talk', select: riders.mods });
    await expect(id('rf.title')).toHaveText('Moderators');
  } finally {
    await app.close();
  }
});

test('Notifications: the setting is stored, on by default, and the lines of the app are readable by a test', async () => {
  const { app, page, dirs } = await launch();
  try {
    await withExamples(page);
    const bridge = (name: string, ...args: unknown[]) => page.evaluate(([n, a]) => (window as unknown as { pubstad: { invoke: (n: string, ...a: unknown[]) => Promise<unknown> } }).pubstad.invoke(n as string, ...(a as unknown[])), [name, args] as const);
    expect(await bridge('settings')).toEqual({ notifications: true });
    expect(await bridge('notices')).toEqual([]);
    expect(await bridge('setSettings', { notifications: false })).toEqual({ notifications: false });
    expect(await bridge('settings')).toEqual({ notifications: false });
    // The setting is a file in the pubstad data folder.
    const stored = JSON.parse(readFileSync(resolve(dirs.data, 'settings.json'), 'utf8'));
    expect(stored).toEqual({ notifications: false });
    expect(await bridge('setSettings', { notifications: true })).toEqual({ notifications: true });
    // Opening the example groups, and everything the user did, notified nobody.
    expect(await bridge('notices')).toEqual([]);
  } finally {
    await app.close();
  }
});
