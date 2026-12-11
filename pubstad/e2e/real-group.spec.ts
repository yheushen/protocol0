// Run 13: a real group (not an example group) in the real window. Its boxes start empty.
import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import type { ActResult, AppStatus, GroupData } from '../src/shared/api';
import { launch, withExamples } from './launch';

const bridge = <T,>(page: Page, name: string, ...args: unknown[]) =>
  page.evaluate(([n, a]) => (window as unknown as { pubstad: { invoke: (n: string, ...a: unknown[]) => Promise<unknown> } }).pubstad.invoke(n as string, ...(a as unknown[])), [name, args] as const) as Promise<T>;

/** Makes a key and starts a group alone through the real window, then opens it. Returns the id of the group. */
async function startAlone(page: Page, name: string, threshold: 'half' | 'two' | 'all' = 'half'): Promise<string> {
  const t = (id: string) => page.getByTestId(id);
  await t('start-name').fill('Yheu-Shen'); // run 13: the name starts empty, so the test types it
  await t('make-key').click();
  await t('start.community').click();
  await t(`sg.o.${threshold}`).click();
  await t('sg.o.alone').click();
  await t('sg.name').fill(name);
  await t('sg.start').click();
  await t('g.extra-item').click();
  await expect(t('title')).toHaveText(name);
  const mine = (await bridge<AppStatus>(page, 'status')).groups.find((g) => g.name === name)!;
  expect(mine.example).toBeNull();
  return mine.id;
}

test('Run 13 fix 1: in a real group the post box, the answer box and the objection box start empty', async () => {
  const { app, page } = await launch();
  const t = (id: string) => page.getByTestId(id);
  try {
    const id = await startAlone(page, 'Field test');

    // The post box starts empty, with its grey hint.
    await t('tab-talk').click();
    await t('ft.general').click();
    await expect(t('fo.draft')).toHaveValue('');
    await expect(t('fo.draft')).toHaveAttribute('placeholder', 'Write to General');
    await expect(t('screen-talk')).not.toContainText('Thank you. That helps me.');

    // After a post, the box is there and empty again.
    await t('fo.draft').fill('First words of my own.');
    await t('fo.post').click();
    await expect(page.getByTestId('fo.posts-item').filter({ hasText: 'First words of my own.' })).toHaveCount(1);
    await expect(t('fo.draft')).toHaveValue('');

    // The answer box starts empty too.
    await page.getByTestId('fo.posts-item').filter({ hasText: 'First words of my own.' }).getByTestId('p.answer').click();
    await expect(t('fo.answering')).toBeVisible();
    await expect(t('fo.draft')).toHaveValue('');

    // The objection box starts empty. A page change decided 1 of 1 can still be objected to.
    const title = 'Add the first rule of the group';
    const rule = await bridge<ActResult>(page, 'act', id, { type: 'propose', change: { type: 'page', page: 'rules', content: 'Rule 1. Be kind.' }, title });
    expect(rule.ok).toBe(true);
    await t('tab-decide').click();
    await expect(t('screen-decide')).toContainText(title);
    await t('d.object').click();
    await expect(t('d.myObj')).toHaveValue('');
    await expect(t('d.objForm')).not.toContainText('I ask for more time to talk about this decision.');
    await expect(t('d.file')).toBeDisabled();
  } finally {
    await app.close();
  }
});

test('Run 13 fix 2: in a real group New sub chat asks for a name, and a member opens as many sub chats as wanted', async () => {
  const { app, page } = await launch();
  const t = (id: string) => page.getByTestId(id);
  const subs = () => page.getByTestId('talk.subs');
  try {
    await startAlone(page, 'Field test');
    await t('tab-talk').click();

    // New sub chat opens a form with a name field. The button waits for a name, and spaces alone are not a name.
    await t('fo.openSub').click();
    await expect(t('fo.subForm')).toBeVisible();
    await expect(t('fo.subName')).toHaveValue('');
    await expect(t('fo.subMake')).toBeDisabled();
    await t('fo.subName').fill('   ');
    await expect(t('fo.subMake')).toBeDisabled();

    // The name is trimmed, the new sub chat opens, and nobody signs.
    await t('fo.subName').fill('  Trips  ');
    await t('fo.subMake').click();
    await expect(t('fo.subForm')).toHaveCount(0);
    await expect(subs().locator('.tk-sub-name', { hasText: /^Trips$/ })).toHaveCount(1);
    await expect(t('fo.title')).toHaveText('Trips');
    await expect(t('fo.subOpened')).toHaveText('The sub chat Trips is open. Nobody signed anything.');
    await expect(subs()).not.toContainText('Moving out');

    // The button stays, so a second and a third sub chat follow, each with its own name.
    for (const name of ['Books', 'Repairs']) {
      await t('fo.openSub').click();
      await t('fo.subName').fill(name);
      await t('fo.subMake').click();
      await expect(t('fo.title')).toHaveText(name);
    }
    for (const name of ['General', 'Newcomers', 'Trips', 'Books', 'Repairs']) {
      await expect(subs().locator('.tk-sub-name', { hasText: new RegExp(`^${name}$`) })).toHaveCount(1);
    }
    await expect(t('fo.openSub')).toBeVisible();
  } finally {
    await app.close();
  }
});

test('Run 13 fix 3: in a real group Our list shows every plain line in order, and the rows of its table', async () => {
  const { app, page } = await launch();
  const t = (id: string) => page.getByTestId(id);
  try {
    const id = await startAlone(page, 'Field test');

    // A version with 2 plain lines, decided 1 of 1, shows both lines in order.
    const two = await bridge<ActResult>(page, 'act', id, { type: 'propose', change: { type: 'page', page: 'list', content: 'test line 1\ntest line 2' }, title: 'Two lines on the list' });
    expect(two.ok).toBe(true);
    await t('tab-keep').click();
    await t('kp.list').click();
    await expect(t('pg.list')).toBeVisible();
    await expect(t('sc.lines-item')).toHaveText(['test line 1', 'test line 2']);
    await expect(t('pg.list')).not.toContainText('Nothing is on the list yet.');

    // A version with plain lines and a table shows the lines and the rows.
    const both = await bridge<ActResult>(page, 'act', id, {
      type: 'propose',
      change: { type: 'page', page: 'list', content: 'First line\n| Item | Who | Note |\n| Tent | Ana | needs a pole |\nLast line' },
      title: 'Lines and a table on the list',
    });
    expect(both.ok).toBe(true);
    await t('tab-talk').click();
    await t('tab-keep').click();
    await t('kp.list').click();
    await expect(t('sc.lines-item')).toHaveText(['First line', 'Last line']);
    await expect(t('sc.rows-item')).toHaveCount(1);
    await expect(t('sc.rows-item')).toContainText('Tent');
  } finally {
    await app.close();
  }
});

test('Run 13 fix 4: in a real group the constitution text names the numbers the group uses, at the start and after a change', async () => {
  const { app, page } = await launch();
  const t = (id: string) => page.getByTestId(id);
  try {
    // A group that starts with 2 of every 3 says so in Article 2 and Article 3.
    await startAlone(page, 'Field test', 'two');
    await t('tab-keep').click();
    await t('kp.constitution').click();
    await expect(t('screen-keep')).toContainText('Article 2. Decisions. A rule or a page needs at least 2 of every 3 members. A proposal ends after 14 days.');
    await expect(t('screen-keep')).toContainText('Article 3. Changes to this constitution. A change needs at least 2 of every 3 members.');
    await expect(t('screen-keep')).not.toContainText('more than half of the members');
  } finally {
    await app.close();
  }

  const second = await launch();
  const p2 = second.page;
  const t2 = (id: string) => p2.getByTestId(id);
  try {
    // A group that starts with more than half changes its numbers. The text follows, with 1 sentence each
    // for the member list and for hiding, because they now have a number of their own.
    await startAlone(p2, 'Second test');
    await t2('tab-keep').click();
    await t2('kp.constitution').click();
    await expect(t2('screen-keep')).toContainText('A rule or a page needs more than half of the members.');
    await t2('con.edit').click();
    await t2('con.rulePage').selectOption('two');
    await t2('con.constitution').selectOption('two');
    await t2('con.memberList').selectOption('all');
    await t2('con.propose').click();
    await expect(t2('con.form')).toHaveCount(0);
    await t2('kp.constitution').click();
    await expect(t2('screen-keep')).toContainText(
      'Article 2. Decisions. A rule or a page needs at least 2 of every 3 members. A change to the member list needs every member. Hiding a post or pausing a member needs more than half of the members. A proposal ends after 14 days.',
    );
    await expect(t2('screen-keep')).toContainText('Article 3. Changes to this constitution. A change needs at least 2 of every 3 members.');
  } finally {
    await second.app.close();
  }
});

test('Run 13 fix 5: an open hide decision shows its post and opens it in Talk; a decided one shows where and who, not the words', async () => {
  // An open hide decision, in the example group Renters Forum (fix 5 holds in every group).
  const first = await launch();
  const page = first.page;
  const t = (id: string) => page.getByTestId(id);
  try {
    await withExamples(page);
    const renters = (await bridge<AppStatus>(page, 'status')).groups.find((g) => g.example === 'renters')!;
    const data = await bridge<GroupData>(page, 'group', renters.id);
    const open = data.view.proposals.find((x) => x.status === 'open' && x.change.type === 'hide')!;
    const post = data.view.posts.find((x) => open.change.type === 'hide' && x.code === open.change.post)!;
    const sub = data.view.subchats.find((x) => x.id === post.subchat)!;
    expect(post.text).toBeTruthy();
    await t('side.group.renters').click();
    await t('tab-decide').click();
    await t('dl.item').filter({ hasText: open.title }).click();
    await expect(t('d.changes')).toHaveText('It hides 1 post. Its words are gone from every copy.');
    await expect(t('d.hidePost.where')).toContainText(`The post is in ${sub.name}.`);
    await expect(t('d.hidePost.words')).toHaveText(post.text!);
    await t('d.hidePost.open').click();
    await expect(t('screen-talk')).toContainText(post.text!);
  } finally {
    await first.app.close();
  }

  // A decided hide decision, in a real group alone: 1 of 1 decides it at once.
  const second = await launch();
  const p2 = second.page;
  const t2 = (id: string) => p2.getByTestId(id);
  try {
    await startAlone(p2, 'Field test');
    await t2('tab-talk').click();
    await t2('ft.general').click();
    await t2('fo.draft').fill('A post with an address in it.');
    await t2('fo.post').click();
    await p2.getByTestId('fo.posts-item').filter({ hasText: 'A post with an address in it.' }).getByTestId('p.proposeHide').click();
    await expect(p2.getByTestId('fo.posts-item').filter({ hasText: 'A post with an address in it.' })).toHaveCount(0);
    await t2('tab-decide').click();
    await t2('dl.decided').click();
    await t2('dl.item').filter({ hasText: 'Hide a post in General' }).click();
    await expect(t2('d.hidePost.where')).toContainText('The post is in General.');
    await expect(t2('d.hidePost.gone')).toHaveText('The post is hidden, so its words show nowhere.');
    await expect(t2('d.hidePost.words')).toHaveCount(0);
    await expect(t2('d.hidePost.open')).toHaveCount(0);
    await expect(t2('screen-decide')).not.toContainText('A post with an address in it.');
  } finally {
    await second.app.close();
  }
});

test('Run 13 fix 6: the first name starts empty with a hint, and no key is made until a name is typed', async () => {
  const { app, page } = await launch();
  const t = (id: string) => page.getByTestId(id);
  try {
    await expect(t('start-name')).toHaveValue('');
    await expect(t('start-name')).toHaveAttribute('placeholder', 'Type your name');
    await expect(t('make-key')).toBeDisabled();
    await t('start-name').fill('   ');
    await expect(t('make-key')).toBeDisabled();
    // The bridge refuses a key without a name too.
    const refused = await page.evaluate(() =>
      (window as unknown as { pubstad: { invoke: (n: string, ...a: unknown[]) => Promise<unknown> } }).pubstad.invoke('makeKey', '   ').then(() => 'made', (e: Error) => e.message),
    );
    expect(refused).toContain('Type your name first');
    expect((await bridge<AppStatus>(page, 'status')).hasKey).toBe(false);

    // A typed name, trimmed, makes the key.
    await t('start-name').fill('  Ana  ');
    await t('make-key').click();
    await expect(t('start.made')).toBeVisible();
    const status = await bridge<AppStatus>(page, 'status');
    expect(status.hasKey).toBe(true);
    expect(status.me?.name).toBe('Ana');
  } finally {
    await app.close();
  }
});

// Run 15: rename, close, leave and remove from this computer, in a real group alone (1 of 1 decides at once).

test('Run 15: a real group renames itself by decision, and the decision shows the name before and after', async () => {
  const { app, page } = await launch();
  const t = (id: string) => page.getByTestId(id);
  try {
    const id = await startAlone(page, 'Field test');
    await t('tab-keep').click();
    await t('kp.constitution').click();
    await t('con.rename').click();
    await expect(t('con.renameForm')).toBeVisible();
    // An empty name is not sent.
    await t('con.renameSend').click();
    await expect(t('con.renameError')).toContainText('Type a new name of 1 to 60 characters first.');
    await t('con.renameName').fill('  Riverside Pantry  ');
    await t('con.renameSend').click();
    // The decision opens in Decide, with Before and After.
    await expect(t('screen-decide')).toBeVisible();
    await expect(t('d.title')).toHaveText('Rename the group to Riverside Pantry');
    await expect(t('d.textBefore')).toHaveText('Field test');
    await expect(t('d.textAfter')).toHaveText('Riverside Pantry');
    await expect(t('d.state')).toContainText('Decided');
    // The header and the sidebar show the new name.
    await expect(t('title')).toHaveText('Riverside Pantry');
    await expect(t(`side.group.${id.slice(0, 8)}`)).toHaveAttribute('data-name', 'Riverside Pantry');
    await t('tab-talk').click();
    await expect(t('title')).toHaveText('Riverside Pantry');
    await t('nav.groups').click();
    await expect(t('g.extra-item')).toContainText('Riverside Pantry');
  } finally {
    await app.close();
  }
});

test('Run 15: a closed group reads only, and the objection to the closing opens it again', async () => {
  const { app, page } = await launch();
  const t = (id: string) => page.getByTestId(id);
  try {
    const id = await startAlone(page, 'Field test');
    await t('tab-keep').click();
    await t('kp.constitution').click();
    await t('con.close').click();
    await expect(t('con.closeLine')).toHaveText('Once it passes nobody writes here except to object, and every member keeps the full record.');
    await t('con.closeYes').click();
    await expect(t('screen-decide')).toBeVisible();
    await expect(t('d.title')).toHaveText('Close the group');
    // Closed next to the name, in the header and the sidebar, and 1 line that names the decision.
    await expect(t('head.closed')).toHaveText('Closed');
    await expect(t(`side.closed.${id.slice(0, 8)}`)).toHaveText('Closed');
    await expect(t('head.closedLine')).toHaveText('Decision 1 closed this group. Members can still object to it in Decide.');
    // Every way to write is gone.
    await t('tab-talk').click();
    await t('ft.general').click();
    await expect(t('fo.draft')).toHaveCount(0);
    await expect(t('fo.openSub')).toHaveCount(0);
    await t('tab-keep').click();
    await expect(t('pg.add')).toHaveCount(0);
    await t('kp.constitution').click();
    await expect(t('con.edit')).toHaveCount(0);
    await expect(t('con.moves')).toHaveCount(0);
    await t('tab-members').click();
    await expect(t('mem.makeCode')).toHaveCount(0);
    await expect(t('mem.leave')).toHaveCount(0);
    // The Object button stays on the closing decision.
    await t('tab-decide').click();
    await t('dl.decided').click();
    await t('dl.item').filter({ hasText: 'Close the group' }).click();
    await t('d.object').click();
    await t('d.myObj').fill('We still need this group.');
    await t('d.file').click();
    // 1 of 1 signs the objection at once: the group is open again.
    await expect(t('head.closed')).toHaveCount(0);
    await expect(t('head.closedLine')).toHaveCount(0);
    await expect(t(`side.closed.${id.slice(0, 8)}`)).toHaveCount(0);
    await t('tab-talk').click();
    await t('ft.general').click();
    await t('fo.draft').fill('Open again.');
    await t('fo.post').click();
    await expect(page.getByTestId('fo.posts-item').filter({ hasText: 'Open again.' })).toHaveCount(1);
  } finally {
    await app.close();
  }
});

test('Run 15: Leave this group asks first, writes the leave, and the group then reads only', async () => {
  const { app, page } = await launch();
  const t = (id: string) => page.getByTestId(id);
  try {
    const id = await startAlone(page, 'Field test');
    await t('tab-members').click();
    await t('mem.leaveButton').click();
    await expect(t('mem.leaveText')).toHaveText('You stop being a member of this group. Your copy stays on this computer, so you can still read it.');
    // Cancel keeps everything.
    await t('mem.leaveCancel').click();
    await expect(t('mem.leaveText')).toHaveCount(0);
    await t('mem.leaveButton').click();
    await t('mem.leaveYes').click();
    await expect(t('mem.left')).toHaveText('You left this group. You can read it and you write nothing here.');
    await expect(t('head.leftLine')).toHaveText('You left this group. You can read it and you write nothing here.');
    await expect(t('mem.makeCode')).toHaveCount(0);
    const v = (await bridge<GroupData>(page, 'group', id)).view;
    expect(v.me.role).toBe('left');
    expect(v.entries.some((e) => e.kind === 'leave')).toBe(true);
    await t('tab-talk').click();
    await t('ft.general').click();
    await expect(t('fo.draft')).toHaveCount(0);
    await t('tab-keep').click();
    await expect(t('pg.add')).toHaveCount(0);
  } finally {
    await app.close();
  }
});

test('Run 15: Remove from this computer asks first, moves the record out, and Bring back on You moves it back', async () => {
  const { app, page, dirs } = await launch();
  const t = (id: string) => page.getByTestId(id);
  const { existsSync } = await import('node:fs');
  const { join } = await import('node:path');
  try {
    const id = await startAlone(page, 'Field test');
    const entries = (await bridge<GroupData>(page, 'group', id)).view.entries.length;
    const shared = join(dirs.home, 'records', id);
    expect(existsSync(shared)).toBe(true);
    await t('nav.groups').click();
    await t('g.remove').click();
    await expect(t('g.removeText')).toHaveText('Your copy of this group leaves this computer. The other members keep theirs, and you stay on the member list unless you leave.');
    await t('g.removeCancel').click();
    await expect(t('g.removeText')).toHaveCount(0);
    await t('g.remove').click();
    await t('g.removeYes').click();
    await expect(t('g.extra-item')).toHaveCount(0);
    await expect(t(`side.group.${id.slice(0, 8)}`)).toHaveCount(0);
    expect(existsSync(shared)).toBe(false);
    expect(existsSync(join(dirs.data, 'removed', id))).toBe(true);
    // The page You lists it, with Bring back.
    await t('nav.you').click();
    await expect(t('y.removed-item')).toHaveCount(1);
    await expect(t('y.removed-item')).toContainText('Field test');
    await t('y.bringBack').click();
    await expect(t('y.removed-item')).toHaveCount(0);
    await expect(t('y.removedNone')).toBeVisible();
    expect(existsSync(shared)).toBe(true);
    await t('nav.groups').click();
    await expect(t('g.extra-item')).toContainText('Field test');
    // Removing wrote no entry.
    expect((await bridge<GroupData>(page, 'group', id)).view.entries.length).toBe(entries);
  } finally {
    await app.close();
  }
});
