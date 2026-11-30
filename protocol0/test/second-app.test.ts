import { describe, it, expect, beforeAll } from 'vitest';
import { Copy, newKeyPair, ready } from '../src/index.js';
import { group, pageOf, pump, refusedCodes } from './helpers.js';

beforeAll(async () => {
  await ready();
});

describe('a second app (P18)', () => {
  it('a forced 1 signature page change written by the app key is refused', async () => {
    const { copies, hub, clock } = group(3);
    const bob = copies[1]!;
    const { code } = Copy.offerLink([bob], 'Tiny example');
    await pump(hub, [bob], 1);
    const [app] = await Copy.acceptLink({
      code,
      key: newKeyPair(),
      label: 'Tiny example',
      transport: hub,
      clock,
    });
    const all = [...copies, app!];
    await pump(hub, all);
    expect(copies[0]!.view().members.find((m) => m.name === 'Bob')!.keys).toHaveLength(2);

    const before = pageOf(copies[0]!, 'rules');
    const forced = app!.forceWrite({
      kind: 'propose',
      title: 'Anything goes',
      change: { type: 'page', page: 'rules', content: 'Anything goes.' },
      body: { type: 'group' },
      size: 3,
      needed: 1,
    });
    await pump(hub, all);

    for (const c of [copies[0]!, copies[2]!, bob]) {
      expect(refusedCodes(c)).toContain(forced);
      expect(pageOf(c, 'rules')).toBe(before);
      const p = c.view().proposals.find((x) => x.code === forced);
      expect(p === undefined || p.status !== 'decided').toBe(true);
    }
  });
});
