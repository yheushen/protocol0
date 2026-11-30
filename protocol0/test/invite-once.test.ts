import { describe, it, expect, beforeAll } from 'vitest';
import { Copy, newKeyPair, ready } from '../src/index.js';
import { group, pump } from './helpers.js';

beforeAll(async () => {
  await ready();
});

describe('an invite works once (P13)', () => {
  it('the same code used by a second newcomer gives no second guest and a refusal reason', async () => {
    const { copies, hub, clock } = group(3);
    const member = copies[0]!;
    const { code } = member.invite();
    await pump(hub, [member], 1);

    const first = await Copy.join({
      code,
      key: newKeyPair(),
      me: { name: 'Nora' },
      transport: hub,
      clock,
    });
    await pump(hub, [member, first]);
    expect(member.view().guests).toHaveLength(1);

    // The second newcomer may be stopped at once or may write an entry that gets refused.
    let joinError: unknown = null;
    let second: Copy | null = null;
    try {
      second = await Copy.join({
        code,
        key: newKeyPair(),
        me: { name: 'Mallory' },
        transport: hub,
        clock,
      });
    } catch (e) {
      joinError = e;
    }
    await pump(hub, second ? [member, first, second] : [member, first]);

    const v = member.view();
    expect(v.guests).toHaveLength(1);
    expect(v.guests[0]!.name).toBe('Nora');
    expect(v.guests.find((g) => g.name === 'Mallory')).toBeUndefined();

    const reasons = v.refused.map((r) => r.reason);
    if (joinError === null) {
      expect(reasons.length).toBeGreaterThan(0);
    }
    const anyReason = joinError instanceof Error ? [joinError.message, ...reasons] : reasons;
    expect(anyReason.some((r) => r.length > 0)).toBe(true);
  });
});
