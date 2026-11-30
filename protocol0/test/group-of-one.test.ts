import { describe, it, expect, beforeAll } from 'vitest';
import { Copy, TestClock, newKeyPair, publicOf, ready } from '../src/index.js';

beforeAll(async () => {
  await ready();
});

describe('a group of 1 (P13)', () => {
  it('admits its second member with 1 signature', () => {
    const clock = new TestClock();
    const ann = Copy.start({
      key: newKeyPair(),
      me: { name: 'Ann' },
      name: 'Solo',
      clock,
    });
    expect(ann.view().members).toHaveLength(1);

    const bobKey = newKeyPair();
    const code = ann.propose({
      title: 'Admit Bob',
      change: { type: 'member.add', people: [{ name: 'Bob', key: publicOf(bobKey) }] },
    });

    const v = ann.view();
    const p = v.proposals.find((x) => x.code === code)!;
    expect(p.size).toBe(1);
    expect(p.needed).toBe(1);
    expect(p.count).toBe(1);
    expect(p.status).toBe('decided');
    expect(v.members).toHaveLength(2);
    expect(v.members.find((m) => m.name === 'Bob')?.status).toBe('member');
  });
});
