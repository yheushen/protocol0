// Starts the real app window with its own data folders, a plain-file key store and no system key store.
import { _electron as electron, type ElectronApplication, type Page } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

export interface Running {
  app: ElectronApplication;
  page: Page;
  dirs: { data: string; home: string };
}

export async function launch(o: { executablePath?: string; dirs?: { data: string; home: string }; env?: Record<string, string> } = {}): Promise<Running> {
  const base = mkdtempSync(join(tmpdir(), 'pubstad-e2e-'));
  const dirs = o.dirs ?? { data: join(base, 'data'), home: join(base, 'protocol0') };
  const app = await electron.launch({
    executablePath: o.executablePath,
    args: o.executablePath ? [] : [resolve(__dirname, '..', 'out', 'main', 'main.cjs')],
    env: {
      ...process.env,
      PUBSTAD_DATA: dirs.data,
      PROTOCOL0_HOME: dirs.home,
      PUBSTAD_KEYSTORE: join(dirs.data, 'test-keystore.json'),
      PUBSTAD_TEST_INACTIVE: '1',
      ...o.env,
    },
  });
  const page = await app.firstWindow();
  await page.waitForLoadState('domcontentloaded');
  return { app, page, dirs };
}

/** Makes a key and opens the 6 example groups through the real window. */
export async function withExamples(page: Page): Promise<void> {
  await page.getByTestId('start-name').fill('Yheu-Shen'); // run 13: the name starts empty, so the test types it
  await page.getByTestId('make-key').click();
  await page.getByTestId('open-examples').click();
  await page.getByTestId('nav.overview').waitFor({ timeout: 120_000 });
}
