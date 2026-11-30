import { describe, it, expect, beforeAll } from 'vitest';
import { Copy, newKeyPair, publicOf, ready } from '../src/index.js';
import { group, idOf, pageOf, proposalOf, pump } from './helpers.js';

beforeAll(async () => {
  await ready();
});

async function linkBob() {
  const g = group(5);
  const bob = g.copies[1]!;
  const { code } = Copy.offerLink([bob], 'Office computer');
  await pump(g.hub, [bob], 1);
  const newKey = newKeyPair();
  const [bob2] = await Copy.acceptLink({
    code,
    key: newKey,
    label: 'Office computer',
    transport: g.hub,
    clock: g.clock,
  });
  const all = [...g.copies, bob2!];
  await pump(g.hub, all);
  return { ...g, bob, bob2: bob2!, newKey, all };
}

describe('a second computer (P2)', () => {
  it('the member has 2 keys and the member count is unchanged', async () => {
    const { copies, bob, bob2, newKey } = await linkBob();
    for (const c of [copies[0]!, bob, bob2]) {
      const v = c.view();
      expect(v.members).toHaveLength(5);
      const m = v.members.find((x) => x.name === 'Bob')!;
      expect(m.keys).toHaveLength(2);
      expect(m.keys).toContain(publicOf(newKey).sign);
    }
    expect(bob2.view().me.id).toBe(idOf(copies[0]!, 'Bob'));
    expect(bob2.view().me.role).toBe('member');
  });

  it('a signature from the old key and one from the new key count as 1', async () => {
    const { copies, bob, bob2, all, hub } = await linkBob();
    const code = copies[0]!.propose({
      title: 'Quiet hours',
      change: { type: 'page', page: 'rules', content: 'Quiet hours start at 22:00.' },
    });
    await pump(hub, all);

    bob.sign(code);
    await pump(hub, all);
    bob2.sign(code);
    await pump(hub, all);

    const p = proposalOf(copies[3]!, code);
    expect(p.needed).toBe(3);
    expect(p.count).toBe(2);
    expect(p.signers).toHaveLength(2);
    expect(p.status).toBe('open');

    copies[2]!.sign(code);
    await pump(hub, all);
    expect(proposalOf(copies[3]!, code).status).toBe('decided');
    expect(pageOf(copies[3]!, 'rules')).toBe('Quiet hours start at 22:00.');
  });
});
