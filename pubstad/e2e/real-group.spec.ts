// Run 13: a real group (not an example group) in the real window. Its boxes start empty.
import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import type { ActResult, AppStatus } from '../src/shared/api';
import { launch } from './launch';

const bridge = <T,>(page: Page, name: string, ...args: unknown[]) =>
  page.evaluate(([n, a]) => (window as unknown as { pubstad: { invoke: (n: string, ...a: unknown[]) => Promise<unknown> } }).pubstad.invoke(n as string, ...(a as unknown[])), [name, args] as const) as Promise<T>;

/** Makes a key and starts a group alone through the real window, then opens it. Returns the id of the group. */
async function startAlone(page: Page, name: string): Promise<string> {
  const t = (id: string) => page.getByTestId(id);
  await t('make-key').click();
  await t('start.community').click();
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
