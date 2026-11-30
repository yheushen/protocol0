// pnpm smoke:mac: starts the built Mac app and reads its first screen. The app is universal:
// 1 app for Apple silicon and for Intel Macs, so the second test starts it as Intel code through Rosetta.
import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { launch } from './launch';

function builtApp(): string {
  const release = resolve(__dirname, '..', 'release');
  const dir = readdirSync(release).find((d) => d.startsWith('mac') && existsSync(join(release, d, 'Pubstad.app')));
  if (!dir) throw new Error('No built app in pubstad/release. Run pnpm build:mac first.');
  return join(release, dir, 'Pubstad.app', 'Contents', 'MacOS', 'Pubstad');
}

test('the built Mac app starts and shows its first screen', async () => {
  const { app, page } = await launch({ executablePath: builtApp() });
  try {
    await expect(page.getByTestId('title')).toHaveText('Start on this computer');
    await expect(page.getByTestId('make-key')).toBeVisible();
  } finally {
    await app.close();
  }
});

test('the built Mac app holds Apple silicon and Intel code, and starts as Intel code', async () => {
  const binary = builtApp();
  // Every program inside the app holds both kinds of code.
  expect(execFileSync('lipo', ['-archs', binary], { encoding: 'utf8' }).trim().split(/\s+/).sort()).toEqual(['arm64', 'x86_64']);
  // Start the same app as Intel (x86_64) code. On an Apple silicon Mac this runs through Rosetta, as on an Intel Mac.
  const dir = mkdtempSync(join(tmpdir(), 'pubstad-intel-'));
  const wrapper = join(dir, 'Pubstad-intel');
  writeFileSync(wrapper, `#!/bin/sh\nexec /usr/bin/arch -x86_64 ${JSON.stringify(binary)} "$@"\n`);
  chmodSync(wrapper, 0o755);
  const { app, page } = await launch({ executablePath: wrapper });
  try {
    expect(await app.evaluate(() => process.arch)).toBe('x64');
    await expect(page.getByTestId('title')).toHaveText('Start on this computer');
    await expect(page.getByTestId('make-key')).toBeVisible();
  } finally {
    await app.close();
  }
});
