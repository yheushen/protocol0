// The 6 example groups open in the real window, and every group screen draws.
import { test, expect } from '@playwright/test';
import { launch, withExamples } from './launch';
import { groupMark, EXAMPLE_MARKS } from '../src/shell/marks';

const bits = (cells: boolean[]) => cells.map((c) => (c ? '1' : '0')).join('');

test('the 6 example groups open and each tab of Flood Relief Network draws', async () => {
  const { app, page } = await launch();
  try {
    await withExamples(page);
    for (const id of ['nav.overview', 'nav.fishers', 'nav.land', 'nav.riders', 'nav.forum', 'nav.scam']) await expect(page.getByTestId(id)).toBeVisible();
    // the sidebar lists the 6 groups in the order of the plan
    expect(await page.locator('[data-testid^="side.group."]').evaluateAll((els) => els.map((e) => e.getAttribute('data-name')))).toEqual([
      'Flood Relief Network',
      'Bay Fishers Co-op',
      'Greenfield Land Trust',
      'Riders Forum',
      'Renters Forum',
      'Scam List Central',
    ]);
    // The 6 example groups show the marks of the board FlagHome, on every computer, in the sidebar and the header
    for (const [example, m] of Object.entries(EXAMPLE_MARKS)) {
      await expect(page.getByTestId(`side.mark.${example}`)).toHaveAttribute('data-mark', m.rows.join('').replace(/#/g, '1').replace(/\./g, '0'));
      await expect(page.getByTestId(`side.mark.${example}`)).toHaveAttribute('data-colours', `${m.fg} ${m.bg}`);
    }
    // a group that the user starts keeps the mark from its code, even under the name of an example group
    const started = await page.evaluate(async () => {
      const r = await (window as unknown as { pubstad: { invoke: (n: string, ...a: unknown[]) => Promise<{ id: string }> } }).pubstad.invoke('startGroup', {
        name: 'Flood Relief Network',
        kit: 'decide',
        threshold: 'half',
        inside: false,
      });
      return r.id;
    });
    const own = groupMark(started);
    const sideOwn = page.getByTestId(`side.mark.${started.slice(0, 8)}`);
    await expect(sideOwn).toHaveAttribute('data-mark', bits(own.cells));
    await expect(sideOwn).toHaveAttribute('data-colours', `${own.fg} ${own.bg}`);
    await page.getByTestId(`side.group.${started.slice(0, 8)}`).click();
    await expect(page.getByTestId('head.mark')).toHaveAttribute('data-mark', bits(own.cells));
    await page.getByTestId('side.group.flood').click();
    await expect(page.getByTestId('head.mark')).toHaveAttribute('data-mark', bits(groupMark('', 'flood').cells));
    await page.getByTestId('nav.groups').click();

    await page.getByTestId('nav.overview').click();
    await expect(page.getByTestId('title')).toHaveText('Flood Relief Network');
    await expect(page.getByTestId('caption')).toHaveText(/^A network of 6 towns that runs protocol0 0\.1 with the code [0-9a-f]{6}\.$/);
    await expect(page.getByTestId('m.entries')).toHaveText('1,262');
    // 8 sections, as on the boards: Decide holds the network decisions, so a network that opens on Decide has no Community tab
    await expect(page.locator('[data-testid^="tab-"]')).toHaveCount(8);
    for (const tab of ['overview', 'talk', 'decide', 'keep', 'teams', 'members', 'record', 'helper']) {
      await page.getByTestId(`tab-${tab}`).click();
      await expect(page.getByTestId(`screen-${tab}`)).toBeAttached();
    }
  } finally {
    await app.close();
  }
});
