// pnpm e2e:fresh (D1): a fresh data folder, a key, a group started alone, a post, a rule decided with 1 of 1,
// then the example groups added and removed again. The group of the user stays.
import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { ActResult, AppStatus, GroupData } from '../src/shared/api';
import { launch } from './launch';

const bridge = <T,>(page: Page, name: string, ...args: unknown[]) =>
  page.evaluate(([n, a]) => (window as unknown as { pubstad: { invoke: (n: string, ...a: unknown[]) => Promise<unknown> } }).pubstad.invoke(n as string, ...(a as unknown[])), [name, args] as const) as Promise<T>;

test('a fresh start: key, 24 words, a group alone, a post, a rule decided 1 of 1, then the examples come and go', async () => {
  const { app, page, dirs } = await launch();
  const t = (id: string) => page.getByTestId(id);
  try {
    // A fresh data folder: no example group anywhere.
    await expect(t('title')).toHaveText('Start on this computer');
    await expect(t('side.group.flood')).toHaveCount(0);
    expect(existsSync(join(dirs.data, 'examples'))).toBe(false);

    // Step 1 and step 2: the key is made and the 24 words show only on a click.
    await t('start-name').fill('Yheu-Shen'); // run 13: the name starts empty, so the test types it
    await t('make-key').click();
    await expect(t('start.made')).toBeVisible();
    await expect(t('start.wordsShown')).toHaveCount(0);
    await t('start.words').click();
    await expect(t('start.word')).toHaveCount(24);
    expect(existsSync(join(dirs.data, 'examples'))).toBe(false);

    // Step 3: start a community alone. No example group is made.
    await t('start.community').click();
    // there is no kit step: every new group starts with talk and a page
    await t('sg.o.half').click();
    await t('sg.o.alone').click();
    await t('sg.name').fill('My first group');
    await t('sg.start').click();
    await expect(t('screen-groups')).toBeVisible();
    await expect(t('g.extra-item')).toHaveCount(1);
    await expect(t('nav.overview')).toHaveCount(0);
    await expect(t('open-examples')).toHaveCount(0);
    const mine = (await bridge<AppStatus>(page, 'status')).groups[0]!;
    expect(mine.name).toBe('My first group');
    expect(mine.example).toBeNull();

    // A post in the group.
    const text = 'Hello, I am the first member of this group.';
    const post = await bridge<ActResult>(page, 'act', mine.id, { type: 'post', subchat: 'general', text });
    expect(post.ok).toBe(true);
    await t('g.extra-item').click();
    await expect(t('title')).toHaveText('My first group');
    await t('tab-talk').click();
    await expect(t('screen-talk')).toContainText(text);

    // A rule that is proposed and decided at once with 1 of 1.
    const title = 'Add the first rule of the group';
    const rule = await bridge<ActResult>(page, 'act', mine.id, {
      type: 'propose',
      change: { type: 'page', page: 'rules', content: 'Rule 1. Every member signs with 1 signature.' },
      title,
    });
    expect(rule.ok).toBe(true);
    const decided = rule.data.view.proposals.find((p) => p.code === rule.code)!;
    expect(decided.status).toBe('decided');
    expect(decided.count).toBe(1);
    expect(decided.size).toBe(1);
    await t('tab-decide').click();
    await expect(t('screen-decide')).toContainText(title);

    // The example groups are added on request, from Settings inside You.
    await t('nav.you').click();
    await expect(t('settings.remove-examples')).toHaveCount(0);
    // Settings shows the contact address of the project under "Write to Yheu-Shen".
    await expect(t('settings.contact.address')).toHaveText('x@yheushen.com');
    await t('settings.open-examples').click();
    await expect(t('settings.remove-examples')).toBeVisible({ timeout: 120_000 });
    expect(existsSync(join(dirs.data, 'examples', 'records'))).toBe(true);
    await expect(t('side.group.flood')).toBeVisible();
    // The example groups live in their own folder, not in the shared protocol0 folder.
    const shared = join(dirs.home, 'records');
    const inShared = (await bridge<AppStatus>(page, 'status')).groups.filter((g) => g.example).filter((g) => existsSync(join(shared, g.id)));
    expect(inShared).toHaveLength(0);
    expect(existsSync(join(shared, mine.id))).toBe(true);
    await t('nav.groups').click();
    await expect(t('nav.overview')).toBeVisible();
    await expect(t('g.extra-item')).toHaveCount(1);

    // They are removed again from Settings, and nothing else goes with them.
    await t('nav.you').click();
    await t('settings.remove-examples').click();
    await expect(t('settings.open-examples')).toBeVisible();
    await expect(t('side.group.flood')).toHaveCount(0);
    expect(existsSync(join(dirs.data, 'examples'))).toBe(false);
    expect(existsSync(join(dirs.home, 'records', mine.id))).toBe(true);
    expect(existsSync(join(dirs.data, 'me.json'))).toBe(true);
    await t('nav.groups').click();
    await expect(t('nav.overview')).toHaveCount(0);
    await expect(t('g.extra-item')).toHaveCount(1);
    await expect(t('g.extra-item')).toContainText('My first group');
    const after = await bridge<AppStatus>(page, 'status');
    expect(after.examplesOpen).toBe(false);
    expect(after.groups.map((g) => g.name)).toEqual(['My first group']);

    // The own group still holds the post and the rule.
    const data = await bridge<GroupData>(page, 'group', mine.id);
    expect(data.view.proposals.some((p) => p.code === rule.code && p.status === 'decided')).toBe(true);
  } finally {
    await app.close();
  }
});
