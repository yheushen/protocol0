// pnpm e2e:two: 2 copies of the app, each with its own data folder, and relays on this Mac.
// Copy A starts a group and invites. Copy B joins as a guest, is let in and becomes a member by decision.
// Both post. B proposes a rule, both sign, and the rule shows in both copies.
// Run 15: A proposes a new name, B signs, and the second copy shows the new name.
// Then the relay stops, a second relay starts, and both copies still agree.
import { test, expect, type Page } from '@playwright/test';
import { startRelay, type RunningRelay } from 'relay';
import { createServer } from 'node:net';
import { launch, type Running } from './launch';

async function freePort(): Promise<number> {
  return await new Promise((resolve) => {
    const s = createServer();
    s.listen(0, '127.0.0.1', () => {
      const port = (s.address() as { port: number }).port;
      s.close(() => resolve(port));
    });
  });
}

const t = (page: Page, id: string) => page.getByTestId(id).first();

async function makeKey(page: Page, name: string): Promise<void> {
  await page.getByTestId('start-name').fill(name);
  await t(page, 'make-key').click();
  // The first start stays on its screen after the key is made; Your groups opens from the sidebar.
  await t(page, 'nav.groups').click();
  await expect(t(page, 'title')).toHaveText('Your groups');
}

test('2 copies of the app agree through a relay, and through a second relay when the first stops', async () => {
  const port1 = await freePort();
  const port2 = await freePort();
  let relay1: RunningRelay | null = await startRelay({ port: port1 });
  let relay2: RunningRelay | null = null;
  const url1 = `http://127.0.0.1:${port1}`;
  const url2 = `http://127.0.0.1:${port2}`;
  let a: Running | null = null;
  let b: Running | null = null;
  try {
    a = await launch();
    b = await launch();
    const A = a.page;
    const B = b.page;
    await makeKey(A, 'Alma');
    await makeKey(B, 'Bruno');

    // A starts a group alone (every new group starts with talk and a page) and lists both relays in its constitution.
    await t(A, 'tab-startGroup').click();
    await t(A, 'sg.o.half').click();
    await t(A, 'sg.o.alone').click();
    await A.getByTestId('sg.name').fill('Two copies');
    await t(A, 'sg.start').click();
    await t(A, 'g.extra-item').click();
    await t(A, 'tab-keep').click();
    await t(A, 'kp.constitution').click();
    await t(A, 'con.edit').click();
    await A.getByTestId('con.relays').fill(`${url1}, ${url2}`);
    await t(A, 'con.propose').click();
    await expect(t(A, 'pg.constitution')).toContainText(url1);

    // A invites. The code carries the relay address.
    await t(A, 'tab-members').click();
    await t(A, 'mem.makeCode').click();
    const code = (await t(A, 'mem.code').innerText()).trim();
    // D5: an invite is a text that holds the one-time code and the relay addresses of the group.
    expect(code).toMatch(/(?<![A-Za-z0-9-])[a-z0-9]{1,12}(?:-[0-9A-Z]{4}){7}(?![A-Za-z0-9-])/);
    expect(code).toContain(url1);

    // B joins as a guest through the relay.
    await t(B, 'tab-join').click();
    await B.getByTestId('j.code').fill(code);
    await t(B, 'j.join').click();
    await expect(t(B, 'j.done')).toBeVisible({ timeout: 30_000 });

    // A sees the guest, lets the guest in, and admits the guest as a member (1 of 1 decides).
    await expect(t(A, 'mem.guests-item')).toContainText('Bruno', { timeout: 30_000 });
    await t(A, 'mem.letIn').click();
    await t(A, 'mem.admit').click();
    await expect(A.getByTestId('mem.guests-item')).toHaveCount(0, { timeout: 30_000 });

    // B becomes a member in its own copy too.
    await t(B, 'nav.groups').click();
    await expect(t(B, 'g.extra-item')).toContainText('2 members', { timeout: 30_000 });
    await t(B, 'g.extra-item').click();

    // Both post in General.
    await t(A, 'tab-talk').click();
    await t(A, 'ft.general').click();
    await A.getByTestId('fo.draft').fill('Hello from Alma.');
    await t(A, 'fo.post').click();
    await t(B, 'tab-talk').click();
    await t(B, 'ft.general').click();
    await B.getByTestId('fo.draft').fill('Hello from Bruno.');
    await t(B, 'fo.post').click();
    for (const P of [A, B]) {
      await t(P, 'ft.general').click();
      await expect(P.getByTestId('fo.posts-item').filter({ hasText: 'Hello from Alma.' })).toHaveCount(1, { timeout: 30_000 });
      await expect(P.getByTestId('fo.posts-item').filter({ hasText: 'Hello from Bruno.' })).toHaveCount(1, { timeout: 30_000 });
    }

    // D3: A proposes to hide the post of B with the tool of the post. B gets a notification that names the group and the
    // kind of event, and holds no word of any post. B signs, which is B's own action and notifies nobody, and A is told
    // that the decision A signed took effect.
    const notices = (P: Page) =>
      P.evaluate(() => (window as unknown as { pubstad: { invoke: (n: string) => Promise<{ kind: string; group: string; title: string; body: string }[]> } }).pubstad.invoke('notices'));
    await t(A, 'ft.general').click();
    await A.getByTestId('fo.posts-item').filter({ hasText: 'Hello from Bruno.' }).getByTestId('p.proposeHide').click();
    await expect(t(A, 'p.flagged')).toBeVisible();
    await expect.poll(async () => (await notices(B)).filter((n) => n.kind === 'waiting' && n.group === 'Two copies').length, { timeout: 30_000 }).toBeGreaterThanOrEqual(1);
    const seenByB = await notices(B);
    for (const word of ['Hello', 'Alma.', 'Bruno.']) expect(JSON.stringify(seenByB)).not.toContain(word);
    expect(await notices(A)).toEqual([]);
    await t(B, 'ft.general').click();
    await t(B, 'p.hide').click();
    await expect(t(B, 'toast.text')).toContainText('is decided');
    await expect.poll(async () => (await notices(A)).map((n) => n.kind), { timeout: 30_000 }).toEqual(['took-effect']);
    expect((await notices(A))[0].group).toBe('Two copies');
    expect(await notices(B)).toEqual(seenByB);

    // B proposes a rule. It needs 2 of 2, so A signs too.
    const rule = 'Rule 1. Quiet after 10 pm.';
    await t(B, 'tab-keep').click();
    await t(B, 'kp.rules').click();
    await t(B, 'pg.edit').click();
    await B.getByTestId('pg.content').fill(rule);
    await t(B, 'pg.propose').click();
    await t(A, 'tab-decide').click();
    await expect(t(A, 'd.sign')).toBeVisible({ timeout: 30_000 });
    await t(A, 'd.sign').click();
    for (const P of [A, B]) {
      await t(P, 'tab-keep').click();
      await t(P, 'kp.rules').click();
      await expect(t(P, 'pg.rules')).toContainText(rule, { timeout: 30_000 });
    }

    // Run 15: A proposes a new name on the constitution page. It needs 2 of 2, so B signs too, and both copies show it.
    await t(A, 'tab-keep').click();
    await t(A, 'kp.constitution').click();
    await t(A, 'con.rename').click();
    await A.getByTestId('con.renameName').fill('Two copies renamed');
    await t(A, 'con.renameSend').click();
    await expect(t(A, 'd.title')).toHaveText('Rename the group to Two copies renamed');
    await t(B, 'tab-decide').click();
    await expect(t(B, 'd.title')).toHaveText('Rename the group to Two copies renamed', { timeout: 30_000 });
    await t(B, 'd.sign').click();
    for (const P of [A, B]) await expect(t(P, 'title')).toHaveText('Two copies renamed', { timeout: 30_000 });
    await expect(B.locator('[data-testid^="side.group."][data-name="Two copies renamed"]')).toHaveCount(1);

    // The first relay stops, a second relay starts, and both copies still agree.
    await relay1.close();
    relay1 = null;
    relay2 = await startRelay({ port: port2 });
    await t(A, 'tab-talk').click();
    await t(A, 'ft.general').click();
    await A.getByTestId('fo.draft').fill('Still here after the relay changed.');
    await t(A, 'fo.post').click();
    await t(B, 'tab-talk').click();
    await t(B, 'ft.general').click();
    await expect(B.getByTestId('fo.posts-item').filter({ hasText: 'Still here after the relay changed.' })).toHaveCount(1, { timeout: 60_000 });
    for (const P of [A, B]) {
      await t(P, 'tab-record').click();
    }
    // Each copy calls its own entries "You", so compare the codes of the newest entries, not their words.
    const ids = async (P: Page) => (await P.getByTestId('entries-item').evaluateAll((rows) => rows.map((r) => r.getAttribute('data-row')))).join(',');
    await expect.poll(async () => (await ids(A)) === (await ids(B)) && (await ids(A)).length > 0, { timeout: 60_000 }).toBe(true);
  } finally {
    await a?.app.close();
    await b?.app.close();
    await relay1?.close();
    await relay2?.close();
  }
});
