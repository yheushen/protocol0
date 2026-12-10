// The outside screens in the real window: First start, Your groups, Start a group, Join with a code, You, Apps.
import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { canvasFault } from '../src/parts/canvas';
import { launch, withExamples } from './launch';

/** True when the area under the tabs does not need to scroll. */
const fits = (page: Page) =>
  page.evaluate(() => {
    const body = document.querySelector('.body') as HTMLElement;
    return body.scrollHeight <= body.clientHeight + 1;
  });

const CHECKS = resolve(__dirname, 'checks');
const checkSource = (file: string) => readFileSync(resolve(CHECKS, file), 'utf8').replace(/^export /m, '');

/** The lone-word check and the spill check of the reference, run on the screen that is open. Both must find nothing. */
async function looksClean(page: Page): Promise<void> {
  const lone = await page.evaluate(`(() => { ${checkSource('lone-words.js')}; return findLoneWords(); })()`);
  expect(lone, 'lines that end with 1 word alone').toEqual([]);
  const spills = await page.evaluate(`(() => { ${checkSource('spills.js')}; return findSpills(); })()`);
  expect(spills, 'texts that spill out of their box').toEqual([]);
}

/** The rows of a set of squares: every row has the same number of squares. */
async function rowsAreEqual(page: Page, testId: string): Promise<number[]> {
  const rows = await page.evaluate((id) => {
    const tops = [...document.querySelectorAll(`[data-testid="${id}"] [data-signed]`)].map((e) => Math.round(e.getBoundingClientRect().top));
    const count = new Map<number, number>();
    for (const t of tops) count.set(t, (count.get(t) ?? 0) + 1);
    return [...count.values()];
  }, testId);
  expect(new Set(rows).size, `${testId} has rows of different length: ${rows.join(',')}`).toBe(1);
  return rows;
}

/** The town blocks of the Flood card on Your groups: the town, its frame, its width and its rows, top to bottom. */
async function townBlocks(page: Page): Promise<{ id: string; signed: string; cols: string; rows: number[]; frame: string }[]> {
  return page.getByTestId('g.cells').locator('[data-town]').evaluateAll((els) =>
    els.map((e) => {
      const set = e.querySelector('[data-squares]')!;
      const tops = new Map<number, number>();
      for (const c of set.children) {
        const t = Math.round(c.getBoundingClientRect().top);
        tops.set(t, (tops.get(t) ?? 0) + 1);
      }
      return {
        id: e.getAttribute('data-town') ?? '',
        signed: e.getAttribute('data-town-signed') ?? '',
        cols: set.getAttribute('data-cols') ?? '',
        rows: [...tops.keys()].sort((a, b) => a - b).map((k) => tops.get(k)!),
        frame: getComputedStyle(e).borderTopColor,
      };
    }),
  );
}

const bridge = <T,>(page: Page, name: string, ...args: unknown[]) =>
  page.evaluate(([n, a]) => (window as unknown as { pubstad: { invoke: (n: string, ...a: unknown[]) => Promise<unknown> } }).pubstad.invoke(n as string, ...(a as unknown[])), [name, args] as const) as Promise<T>;

test('First start shows 3 steps, the words stay hidden until asked, and the example groups open on request', async () => {
  const { app, page } = await launch();
  try {
    const start = page.getByTestId('screen-start');
    await expect(start).toContainText('Welcome to Pubstad');
    await expect(start).toContainText('Make your key');
    await expect(start).toContainText('Write down the 24 words');
    await expect(start).toContainText('Start a community or join one');
    // Before the key, steps 2 and 3 are dimmed and cannot be used.
    await expect(page.getByTestId('start.step1')).toHaveAttribute('data-off', 'no');
    await expect(page.getByTestId('start.step2')).toHaveAttribute('data-off', 'yes');
    await expect(page.getByTestId('start.step3')).toHaveAttribute('data-off', 'yes');
    await expect(page.getByTestId('start.community')).toBeDisabled();
    await expect(page.getByTestId('start.join')).toBeDisabled();
    await expect(page.getByTestId('title')).toHaveText('Start on this computer');
    // The first start asks for a name only: the key is made from it, and the app keeps no email.
    // run 13: the name field starts empty with a grey hint, and no key is made before a name is typed
    await expect(page.getByTestId('start-name')).toHaveValue('');
    await expect(page.getByTestId('start-name')).toHaveAttribute('placeholder', 'Type your name');
    await expect(page.getByTestId('start-email')).toHaveCount(0);
    await expect(start.locator('input')).toHaveCount(1);
    await looksClean(page);

    // The key is made and the screen stays: step 2 shows the words only after a click.
    await page.getByTestId('start-name').fill('Yheu-Shen'); // run 13: the name starts empty, so the test types it
    await page.getByTestId('make-key').click();
    await expect(page.getByTestId('start.made')).toBeVisible();
    await expect(page.getByTestId('start.step2')).toHaveAttribute('data-off', 'no');
    await expect(page.getByTestId('screen-start')).toBeVisible();
    await expect(page.getByTestId('start.wordsShown')).toHaveCount(0);
    // With the words hidden the first start fits 1280 by 800 without scrolling.
    expect(await fits(page)).toBe(true);
    await page.getByTestId('start.words').click();
    await expect(page.getByTestId('start.word')).toHaveCount(24);
    await expect(page.getByTestId('start.wordsShown.warning')).toHaveText('Anyone who has these words can use your key, so never type them into a website or a chat.');
    await expect(page.getByTestId('start.community')).toBeEnabled();
    await expect(page.getByTestId('start.join')).toBeEnabled();
    // With the words shown the page may scroll. The look checks still find nothing.
    await looksClean(page);

    // No example group exists until the user asks.
    await expect(page.getByTestId('side.group.flood')).toHaveCount(0);
    await expect(page.getByTestId('open-examples')).toHaveText('Open the 6 example groups');
    await page.getByTestId('open-examples').click();
    await page.getByTestId('nav.overview').waitFor({ timeout: 120_000 });
    await expect(page.getByTestId('title')).toHaveText('Your groups');
  } finally {
    await app.close();
  }
});

test('Your groups counts its lines from the records and passes the look checks', async () => {
  const { app, page } = await launch();
  try {
    await withExamples(page);

    // The caption counts the groups on this Mac (board FlagHome).
    await expect(page.getByTestId('caption')).toHaveText('This Mac holds 6 groups and every app that runs protocol0 can open them.');
    // The waits list at the start state, 1 line for each group in the order of the cards (board FlagHome).
    // Flood Relief Network waits for 4 signatures: network decisions 9, 10 and 11, and decision 8 of the Boat crews team.
    await expect(page.getByTestId('g.wait1')).toHaveText('Sign network decision 9 and 3 more');
    await expect(page.getByTestId('g.wait2')).toHaveText('Sign the bay closure or object');
    await expect(page.getByTestId('g.wait3')).toHaveText('Sign the sale of the north field or object');
    await expect(page.getByTestId('g.wait4')).toHaveText('Sign the pause for Finn');
    await expect(page.getByTestId('g.wait5')).toHaveText('Let Mia in and hide 1 post');
    await expect(page.getByTestId('g.wait6')).toHaveText('Sign network decision 4');
    await expect(page.getByTestId('g.wait7')).toHaveCount(0);

    // The cards.
    await expect(page.getByTestId('g.floodLine')).toHaveText('Network decision 9 has 3 of 6 towns and your town is missing.');
    await expect(page.getByTestId('g.fishersLine')).toHaveText('Decision 14 has 37 of the 40 signatures it needs, and yours is missing.');
    await expect(page.getByTestId('g.landLine')).toHaveText('Decision 6 has 98 of the 113 signatures it needs, and yours is missing.');
    await expect(page.getByTestId('g.forumJoin')).toHaveText('Mia asks to join, and 5 of 12 members have signed.');
    await expect(page.getByTestId('g.forumLine')).toHaveText('A join request and a post wait for your signature.');
    await expect(page.getByTestId('net.short')).toHaveText('2 of 5 groups have signed, and yours is missing.');
    await expect(page.getByTestId('g.ridersTop')).toHaveText('The moderators decide on a pause, and 6 of 12 have signed.');
    await expect(page.getByTestId('g.ridersLine')).toHaveText('You are a moderator, and your signature is missing.');

    // The squares carry the record: 12 renters, the 214 volunteers of the 6 towns (105 signed, your square outlined),
    // 60 families, 150 households, and 12 moderators; signed ones are counted.
    for (const [id, all, signed] of [['g.fcells', 12, 5], ['g.cells', 214, 105], ['g.fishcells', 60, 37], ['g.landcells', 150, 98], ['g.rcells', 12, 6]] as const) {
      await expect(page.getByTestId(id).locator('[data-signed]')).toHaveCount(all);
      await expect(page.getByTestId(id).locator('[data-signed="yes"]')).toHaveCount(signed);
      await expect(page.getByTestId(id).locator('[data-mine="yes"]')).toHaveCount(1);
    }
    await expect(page.getByTestId('net.cells').locator('[data-signed]')).toHaveCount(25);

    // Rows of equal length: 12 is 1 row of 12, 60 is 3 rows of 20, 150 is 10 rows of 15,
    // the network of Scam List Central is 5 rows of 5.
    expect(await rowsAreEqual(page, 'g.fcells')).toEqual([12]);
    expect(await rowsAreEqual(page, 'g.fishcells')).toEqual([20, 20, 20]);
    expect(await rowsAreEqual(page, 'g.landcells')).toEqual([15, 15, 15, 15, 15, 15, 15, 15, 15, 15]);
    expect(await rowsAreEqual(page, 'g.rcells')).toEqual([12]);
    expect(await rowsAreEqual(page, 'net.cells')).toEqual([5, 5, 5, 5, 5]);
    // The 6 towns are blocks of squares, 3 on a row, as on the board FlagHome: 3 towns signed (a blue frame),
    // your square in Riverside, and each block keeps the canvas rule (8 wide, 7 for Hill End and Northgate).
    await expect(page.getByTestId('g.cells')).toHaveAttribute('data-cols', '3');
    await expect(page.getByTestId('g.cells').locator('[data-town]')).toHaveCount(6);
    await expect(page.getByTestId('g.cells').locator('[data-town-signed="yes"]')).toHaveCount(3);
    await expect(page.getByTestId('g.cells').locator('[data-town="riverside"] [data-mine="yes"]')).toHaveCount(1);
    expect(await townBlocks(page)).toEqual([
      { id: 'hillend', signed: 'yes', cols: '7', rows: [7, 7, 7, 7, 7, 6], frame: 'rgb(27, 50, 209)' },
      { id: 'millane', signed: 'yes', cols: '8', rows: [8, 8, 8, 6], frame: 'rgb(27, 50, 209)' },
      { id: 'northgate', signed: 'yes', cols: '7', rows: [7, 7, 7, 7, 5], frame: 'rgb(27, 50, 209)' },
      { id: 'riverside', signed: 'no', cols: '8', rows: [8, 8, 8, 8, 8, 6], frame: 'rgb(220, 223, 230)' },
      { id: 'oldquay', signed: 'no', cols: '8', rows: [8, 8, 8, 4], frame: 'rgb(220, 223, 230)' },
      { id: 'elmbridge', signed: 'no', cols: '8', rows: [8, 8, 8, 8, 4], frame: 'rgb(220, 223, 230)' },
    ]);
    // the 3 towns of a row of blocks stand side by side: 2 rows of 3
    const tops = await page.getByTestId('g.cells').locator('[data-town]').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
    expect([...new Set(tops)].length).toBe(2);
    for (const b of await townBlocks(page)) expect(canvasFault(b.rows), `town ${b.id}`).toBe('');

    // The screen shows no email: the block "You on this computer" with the email is gone (board FlagHome).
    await expect(page.getByTestId('g.me')).toHaveCount(0);
    expect(await page.locator('body').innerText()).not.toContain('@');
    await expect(page.getByTestId('open-examples')).toHaveCount(0);

    // 6 cards are taller than the window: the list scrolls inside the main area and the last card can be reached
    // (board FlagHome). The look checks find nothing.
    expect(await fits(page)).toBe(false);
    await page.getByTestId('nav.scam').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('nav.scam')).toBeInViewport();
    await looksClean(page);

    // The 6 cards open their groups (test ids as the other screen tests use them).
    for (const [id, title] of [['nav.overview', 'Flood Relief Network'], ['nav.fishers', 'Bay Fishers Co-op'], ['nav.land', 'Greenfield Land Trust']] as const) {
      await page.getByTestId(id).click();
      await expect(page.getByTestId('title')).toHaveText(title);
      await page.getByTestId('nav.groups').click();
    }
    await page.getByTestId('nav.forum').click();
    await expect(page.getByTestId('title')).toHaveText('Renters Forum');
    await page.getByTestId('nav.groups').click();
    await page.getByTestId('nav.scam').click();
    await expect(page.getByTestId('title')).toHaveText('Scam List Central');
    await page.getByTestId('nav.groups').click();
    await page.getByTestId('nav.riders').click();
    await expect(page.getByTestId('title')).toHaveText('Riders Forum');
  } finally {
    await app.close();
  }
});

test('Start a group with 2 of every 3 and no kit to pick gives a card in Other groups, and its relays go into the constitution', async () => {
  const { app, page } = await launch();
  try {
    await page.getByTestId('start-name').fill('Yheu-Shen'); // run 13: the name starts empty, so the test types it
    await page.getByTestId('make-key').click();
    await page.getByTestId('start.community').click();
    await expect(page.getByTestId('screen-start-group')).toBeVisible();
    expect(await fits(page)).toBe(true);
    await looksClean(page);
    await expect(page.getByTestId('sg.o.half')).toContainText('With 5 members a change needs 3 signatures.');
    await expect(page.getByTestId('sg.o.two')).toContainText('With 5 members a change needs 4 signatures.');
    await expect(page.getByTestId('sg.o.all')).toContainText('With 5 members a change needs 5 signatures.');
    // Run 10: there is no kit to pick, every new group starts with talk and a page
    await expect(page.locator('[data-testid="sg.o.talk"], [data-testid="sg.o.decide"], [data-testid="sg.o.keep"], [data-testid="sg.o.empty"]')).toHaveCount(0);
    await page.getByTestId('sg.o.two').click();
    await expect(page.getByTestId('sg.o.two')).toHaveAttribute('data-on', 'yes');

    // The relay addresses: relay.protocol0.org shows as a placeholder, not as a value.
    await expect(page.getByTestId('sg.relays')).toHaveAttribute('placeholder', 'relay.protocol0.org');
    await expect(page.getByTestId('sg.relays')).toHaveValue('');

    // An address that is not http or https is refused and nothing starts.
    await page.getByTestId('sg.relays').fill('ftp://127.0.0.1:9');
    await page.getByTestId('sg.start').click();
    await expect(page.getByTestId('sg.error')).toContainText('Every copy refused this because');
    await expect(page.getByTestId('sg.error')).toContainText('http or https');
    await expect(page.getByTestId('screen-start-group')).toBeVisible();

    // A bare host gets https. These 2 addresses stay on this Mac, so the test calls no outside server.
    await page.getByTestId('sg.relays').fill('127.0.0.1:9\nhttp://127.0.0.1:19/');
    await page.getByTestId('sg.start').click();
    await expect(page.getByTestId('screen-groups')).toBeVisible();
    const item = page.getByTestId('g.extra-item');
    await expect(item).toHaveCount(1);
    await expect(item).toContainText('New group');
    await expect(item).toHaveText(/1 member\. 2 of every 3\. You are the only member\.$/);
    await expect(page.getByTestId('g.wait1')).toHaveText('Nothing waits for you.');
    const status = await bridge<{ groups: { id: string }[] }>(page, 'status');
    const data = await bridge<{ view: { settings: { relays: string[] } } }>(page, 'group', status.groups[0]!.id);
    expect(data.view.settings.relays).toEqual(['https://127.0.0.1:9', 'http://127.0.0.1:19']);
    // With no group of the examples, the screen offers no way to see them except its empty state and Settings.
    await expect(page.getByTestId('open-examples')).toHaveCount(0);
    // A click opens the group.
    await item.click();
    await expect(page.getByTestId('title')).toHaveText('New group');
  } finally {
    await app.close();
  }
});

test('Join shows the error of a wrong code and of a text with no code, and the panel for guests', async () => {
  const { app, page } = await launch();
  try {
    await page.getByTestId('start-name').fill('Yheu-Shen'); // run 13: the name starts empty, so the test types it
    await page.getByTestId('make-key').click();
    await page.getByTestId('start.join').click();
    await expect(page.getByTestId('screen-join')).toContainText('What a guest can do');
    await expect(page.getByTestId('screen-join')).toContainText('Each code works only once');
    // The join screen asks for a name only, filled with the name of the key; nothing asks for an email.
    await expect(page.getByTestId('j.name')).toHaveValue('Yheu-Shen');
    await expect(page.getByTestId('screen-join').locator('input')).toHaveCount(1);
    await looksClean(page);
    await page.getByTestId('j.code').fill('nothing-0000-0000');
    await page.getByTestId('j.join').click();
    await expect(page.getByTestId('j.error')).toContainText('Every copy refused this because', { timeout: 30_000 });
    await expect(page.getByTestId('j.done')).toHaveCount(0);
    // A whole pasted text is read; with no code in it the answer says so.
    await page.getByTestId('j.code').fill('You are invited to join a group.\nhttps://127.0.0.1:9');
    await page.getByTestId('j.join').click();
    await expect(page.getByTestId('j.error')).toContainText('no code was found in this text', { timeout: 30_000 });
    // Cancel goes back to Your groups.
    await page.getByTestId('j.cancel').click();
    await expect(page.getByTestId('screen-groups')).toBeVisible();
  } finally {
    await app.close();
  }
});

test('You shows the key, a link code and 24 recovery words in 2 columns; Apps shows the code and the approve code', async () => {
  const { app, page } = await launch();
  try {
    await withExamples(page);
    await page.getByTestId('nav.you').click();
    await expect(page.getByTestId('screen-you')).toBeVisible();
    await expect(page.getByTestId('y.name')).toHaveText('Yheu-Shen');
    // The You screen shows no email (board FlagYou): a line counts the groups of the user instead.
    await expect(page.getByTestId('y.email')).toHaveCount(0);
    await expect(page.getByTestId('y.groups')).toHaveText('A member of 6 groups');
    expect(await page.getByTestId('y.me').innerText()).not.toContain('@');
    await expect(page.getByTestId('screen-you')).toContainText('Your key has the short code');
    await expect(page.getByTestId('y.made')).toContainText('This computer made your key on');
    await expect(page.getByTestId('y.lose')).toHaveText('More than half of a group can sign your new key in. In Riverside that means 24 of its 46 volunteers.');
    await page.getByTestId('y.link').click();
    await expect(page.getByTestId('y.shown')).toContainText('Type the code');
    await expect(page.getByTestId('y.shown')).toContainText('The code works for 10 minutes.');

    // The words are hidden until the user clicks "Show the words".
    await expect(page.getByTestId('y.wordsShown')).toHaveCount(0);
    await expect(page.getByTestId('y.words')).toHaveText('Show the words');
    await page.getByTestId('y.words').click();
    await expect(page.getByTestId('y.words')).toHaveText('Hide the words');
    await expect(page.getByTestId('y.word')).toHaveCount(24);
    await expect(page.getByTestId('y.wordsShown.warning')).toHaveText('Anyone who has these words can use your key, so never type them into a website or a chat.');
    // 2 columns of 12, read down each column: 1 to 12 on the left, 13 to 24 on the right.
    const boxes = await page.getByTestId('y.word').evaluateAll((els) =>
      els.map((e) => {
        const r = e.getBoundingClientRect();
        return { no: Number(e.querySelector('.o-word-no')!.textContent), left: Math.round(r.left), top: Math.round(r.top) };
      }),
    );
    expect(boxes.map((b) => b.no)).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
    const lefts = [...new Set(boxes.map((b) => b.left))];
    expect(lefts).toHaveLength(2);
    for (const b of boxes) expect(b.left).toBe(b.no <= 12 ? Math.min(...lefts) : Math.max(...lefts));
    for (let i = 1; i < 12; i++) expect(boxes[i]!.top).toBeGreaterThan(boxes[i - 1]!.top);
    for (let i = 0; i < 12; i++) expect(boxes[i + 12]!.top).toBe(boxes[i]!.top);
    // The page has Settings under the words, so it may scroll. The look checks run with the words shown.
    await looksClean(page);
    // The settings part of the examples is there while the example groups are open.
    await expect(page.getByTestId('settings.remove-examples')).toHaveText('Remove the example groups');

    // A wrong phrase is refused.
    await page.getByTestId('y.restoreWords').fill('one two three');
    await page.getByTestId('y.restore').click();
    await expect(page.getByTestId('y.error')).toContainText('Every copy refused this because');
    await page.getByTestId('y.words').click();
    await expect(page.getByTestId('y.wordsShown')).toHaveCount(0);

    await page.getByTestId('nav.apps').click();
    await expect(page.getByTestId('screen-apps')).toBeVisible();
    expect(await fits(page)).toBe(true);
    await looksClean(page);
    await expect(page.getByTestId('ap.protocol')).toContainText('protocol0 0.1');
    await expect(page.getByTestId('ap.protocol')).toContainText('Its code is');
    await expect(page.getByTestId('ap.groups-item')).toHaveCount(6);
    await expect(page.getByTestId('ap.groups')).toContainText('A record with 214 members');
    await expect(page.getByTestId('ap.groups')).toContainText('A record with 150 members');
    await expect(page.getByTestId('ap.groups')).toContainText('A record with 300 members');
    await page.getByTestId('ap.approve').click();
    await expect(page.getByTestId('ap.shown')).toContainText('Type the code');
    await expect(page.getByTestId('ap.shown')).toContainText('in the other app. That app then gets its own key.');
    await expect(page.getByTestId('ap.apps-item')).toHaveCount(1);
    await looksClean(page);
  } finally {
    await app.close();
  }
});

test('with the example groups open, Start a group and Join with a code pass the look checks', async () => {
  const { app, page } = await launch();
  try {
    await withExamples(page);
    await page.getByTestId('tab-startGroup').click();
    await expect(page.getByTestId('screen-start-group')).toBeVisible();
    await looksClean(page);
    await page.getByTestId('nav.groups').click();
    await page.getByTestId('tab-join').click();
    await expect(page.getByTestId('screen-join')).toBeVisible();
    await looksClean(page);
  } finally {
    await app.close();
  }
});

/** Run 10: a screenshot for the report, saved only when RUN10_SHOTS is set. */
async function shot(page: Page, name: string) {
  if (process.env.RUN10_SHOTS) await page.screenshot({ path: resolve(__dirname, '..', '..', 'docs', 'build-run-10', 'screens', name) });
}

test('Run 10 item 2: the example groups sit apart from your own groups, and the story line stays with them', async () => {
  test.setTimeout(240_000);
  const { app, page } = await launch();
  const t = (id: string) => page.getByTestId(id);
  try {
    await withExamples(page);
    const { id } = await bridge<{ id: string }>(page, 'startGroup', { name: 'Book club', kit: 'talk', threshold: 'half', inside: false });
    await t('nav.groups').click();
    const real = `side.group.${id.slice(0, 8)}`;
    // the sidebar: your groups on top, the 6 examples under their own heading, each marked as made up
    await expect(t('side.examples').locator('.side-label')).toHaveText('Examples');
    await expect(t('side.examples').locator('[data-testid^="side.group."]')).toHaveCount(6);
    await expect(t('side.examples').locator('[data-testid^="side.madeUp."]')).toHaveCount(6);
    await expect(t('side.madeUp.flood')).toHaveText('Made up');
    await expect(t('side.examples').getByTestId(real)).toHaveCount(0);
    await expect(t(real)).toBeVisible();
    // the board: the example cards sit under their own heading, apart from your groups on the side
    await expect(t('g.examplesHead')).toHaveText('Examples');
    await expect(t('g.extra').getByTestId(`open-group-${id}`)).toBeVisible();
    await expect(t('story')).toBeVisible();
    // a real group: no band and no story line
    await t(real).click();
    await expect(t('title')).toHaveText('Book club');
    await expect(t('example.band')).toHaveCount(0);
    await expect(t('story')).toHaveCount(0);
    // an example group: the band and the story line
    await t('side.group.flood').click();
    await expect(t('title')).toHaveText('Flood Relief Network');
    await expect(t('example.band')).toContainText('This is a made-up example group');
    await expect(t('story')).toBeVisible();
    await shot(page, '2.png');
    await t('example.back').click();
    await expect(t('title')).toHaveText('Your groups');
    // You and Apps are not the examples, so the story line is not there
    await t('nav.you').click();
    await expect(t('story')).toHaveCount(0);
  } finally {
    await app.close();
  }
});

test('Run 10 item 3: a code pasted without the relay line under it gets its own message', async () => {
  const { app, page } = await launch();
  try {
    await page.getByTestId('start-name').fill('Yheu-Shen'); // run 13: the name starts empty, so the test types it
    await page.getByTestId('make-key').click();
    await page.getByTestId('start.join').click();
    // a code of the right form that no group answers to, with no relay address
    await page.getByTestId('j.code').fill('bikeclub-AB12-CD34-EF56-GH78-JK90-LM12-NP34');
    await page.getByTestId('j.join').click();
    await expect(page.getByTestId('j.error')).toHaveText('This text has the code but no relay address. Paste the whole invite, with the address on the line under the code.', { timeout: 30_000 });
    await shot(page, '3.png');
  } finally {
    await app.close();
  }
});

test('Run 10 item 4: Start a group has no kit step, and the new group opens with talk and a page and no kit badge', async () => {
  const { app, page } = await launch();
  const t = (id: string) => page.getByTestId(id);
  try {
    await t('start-name').fill('Yheu-Shen'); // run 13: the name starts empty, so the test types it
    await t('make-key').click();
    await t('start.community').click();
    await expect(t('screen-start-group')).toBeVisible();
    await expect(t('screen-start-group')).not.toContainText('What it is mostly for');
    await expect(t('screen-start-group')).toContainText('The group starts with the sub chats General and Newcomers and the page Our list.');
    await shot(page, '4.png');
    await t('sg.name').fill('Book club');
    await t('sg.start').click();
    await t('g.extra-item').click();
    await expect(t('title')).toHaveText('Book club');
    await expect(page.locator('.main-head .pill')).toHaveCount(0);
    await t('tab-talk').click();
    await expect(t('screen-talk')).toContainText('General');
    await expect(t('screen-talk')).toContainText('Newcomers');
    await t('tab-keep').click();
    await expect(t('screen-keep')).toContainText('Our list');
  } finally {
    await app.close();
  }
});
