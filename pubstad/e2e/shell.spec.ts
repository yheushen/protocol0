// The first app test: the real window starts, makes a key, stays on the first start, and reads "Your groups".
import { test, expect } from '@playwright/test';
import { launch } from './launch';

test('the app starts, makes a key and shows Your groups', async () => {
  const { app, page } = await launch();
  try {
    await expect(page.getByTestId('title')).toHaveText('Start on this computer');
    await page.getByTestId('start-name').fill('Yheu-Shen'); // run 13: the name starts empty, so the test types it
    await page.getByTestId('make-key').click();
    // The first start now stays on its screen after the key is made.
    await expect(page.getByTestId('start.made')).toBeVisible();
    await expect(page.getByTestId('screen-start')).toBeVisible();
    await page.getByTestId('nav.groups').click();
    await expect(page.getByTestId('title')).toHaveText('Your groups');
    const size = await page.evaluate(() => [window.innerWidth, window.innerHeight]);
    expect(size[0]).toBeGreaterThanOrEqual(1280);
    expect(size[1]).toBeGreaterThanOrEqual(800);
  } finally {
    await app.close();
  }
});
