// The test of tiny-example: a second app links to a group of Pubstad, posts, and cheats.
// Pubstad's copy shows the post and refuses the cheat.
import { test, expect, _electron as electron } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { ready, Copy, FolderStore, newKeyPair } from 'protocol0';

const root = resolve(import.meta.dirname, '..', '..');
const cli = resolve(import.meta.dirname, '..', 'src', 'cli.ts');
// tsx runs through Node itself, so it starts on Windows too (where .bin/tsx is a .cmd file).
const tsx = resolve(root, 'node_modules', 'tsx', 'dist', 'cli.mjs');

test('Pubstad shows the post of tiny-example and refuses its cheat', async () => {
  const base = mkdtempSync(join(tmpdir(), 'tiny-'));
  const env = { ...process.env, PUBSTAD_DATA: join(base, 'pubstad'), PROTOCOL0_HOME: join(base, 'protocol0'), PUBSTAD_KEYSTORE: join(base, 'pubstad', 'keys.json'), PUBSTAD_TEST_INACTIVE: '1', TINY_EXAMPLE_HOME: join(base, 'tiny') };
  const tiny = (...args: string[]) => execFileSync(process.execPath, [tsx, cli, ...args], { env, encoding: 'utf8' }).trim();
  const app = await electron.launch({ args: [resolve(root, 'pubstad', 'out', 'main', 'main.cjs')], env });
  const page = await app.firstWindow();
  const t = (id: string) => page.getByTestId(id).first();
  try {
    await t('start-name').fill('Tiny tester'); // run 13: the name starts empty, so the test types it
    await t('make-key').click();
    await t('start.community').click(); // the first start now stays on its screen; step 3 opens Start a group
    // Start a group has no kit step: every new group starts with the sub chats General and Newcomers and a page
    await page.getByTestId('sg.name').fill('Recipe club');
    await t('sg.start').click();
    await t('nav.apps').click();
    await t('ap.approve').click();
    const code = (await t('ap.code').innerText()).trim();

    // The second app takes the code, gets its own key on the member list, and waits for the group keys.
    expect(tiny('link', code)).toContain('Linked this app to 1 group');
    await expect.poll(() => tiny('list'), { timeout: 30_000 }).toContain('Recipe club');

    // It posts. Pubstad's copy shows the post.
    expect(tiny('post', 'Recipe club', 'Bread needs 3 hours.')).toContain('Wrote 1 post');
    await t('nav.groups').click();
    await t('g.extra-item').click();
    await t('tab-talk').click();
    await expect(page.getByTestId('fo.posts-item').filter({ hasText: 'Bread needs 3 hours.' })).toHaveCount(1, { timeout: 30_000 });

    // A second member joins, so that 1 signature is no longer more than half (in a group of 1 it would be).
    await t('tab-members').click();
    await t('mem.makeCode').click();
    // An invite is a text with a sentence, the one-time code and the relay addresses; another app reads the code from it.
    const inviteText = (await t('mem.code').innerText()).trim();
    const invite = inviteText.match(/(?<![A-Za-z0-9-])[a-z0-9]{1,12}(?:-[0-9A-Z]{4}){7}(?![A-Za-z0-9-])/)?.[0] ?? inviteText;
    await ready();
    const folder = new FolderStore(join(base, 'protocol0', 'records'));
    await Copy.join({ code: invite, key: newKeyPair(), me: { name: 'Bea' }, transport: folder, clock: { now: () => Date.now() } });
    await expect(t('mem.guests-item')).toContainText('Bea', { timeout: 30_000 });
    await t('mem.admit').click();
    await expect(page.getByTestId('mem.guests-item')).toHaveCount(0, { timeout: 30_000 });
    await expect.poll(() => tiny('read', 'Recipe club'), { timeout: 30_000 }).toContain('2 members');

    // It cheats with a rule change that carries 1 signature. Pubstad's copy refuses it.
    expect(tiny('cheat', 'Recipe club')).toContain('Wrote a rule change with 1 signature');
    await t('tab-record').click();
    await expect(t('rv.checked')).toContainText('It refused 1 entry', { timeout: 30_000 });
    await t('tab-keep').click();
    await t('kp.rules').click();
    await expect(t('pg.rules')).not.toContainText('Tiny example decides everything alone.');
    expect(tiny('read', 'Recipe club')).toContain('refused');
  } finally {
    await app.close();
  }
});
