import { describe, it, expect, beforeAll } from 'vitest';
import { Copy, ProtocolError, newKeyPair, publicOf, ready, syncDirect } from '../src/index.js';
import { group, idOf, pageOf, proposalOf, refusedCodes } from './helpers.js';

beforeAll(async () => {
  await ready();
});

describe('leaving and removal (P14)', () => {
  it('a member who leaves gets the status left', () => {
    const { copies } = group(4);
    copies[1]!.leave();
    syncDirect(...copies);
    for (const c of copies) {
      expect(c.view().members.find((m) => m.name === 'Bob')?.status).toBe('left');
      expect(c.view().members.find((m) => m.name === 'Ann')?.status).toBe('member');
    }
  });

  it('a member.remove decision gives removed, and later posts by that member are refused', () => {
    const { copies } = group(5);
    const bobId = idOf(copies[0]!, 'Bob');
    const code = copies[0]!.propose({ title: 'Remove Bob', change: { type: 'member.remove', member: bobId } });
    syncDirect(...copies);
    copies[2]!.sign(code);
    copies[3]!.sign(code);
    syncDirect(...copies);

    for (const c of copies) {
      expect(proposalOf(c, code).status).toBe('decided');
      expect(c.view().members.find((m) => m.id === bobId)?.status).toBe('removed');
    }

    expect(() => copies[1]!.post({ subchat: 'general', text: 'Let me back' })).toThrow(ProtocolError);
    const forced = copies[1]!.forceWrite({ kind: 'post', subchat: 'general' });
    syncDirect(...copies);
    for (const c of [copies[0]!, copies[2]!, copies[3]!, copies[4]!]) {
      expect(refusedCodes(c)).toContain(forced);
    }
  });

  it('a member.key decision gives a lost member a new key that can sign and count', () => {
    const { copies, clock } = group(5);
    const bobId = idOf(copies[0]!, 'Bob');
    const newKey = newKeyPair();
    const code = copies[0]!.propose({
      title: 'New key for Bob',
      change: { type: 'member.key', member: bobId, key: publicOf(newKey) },
    });
    syncDirect(...copies);
    copies[2]!.sign(code);
    copies[3]!.sign(code);
    syncDirect(...copies);
    expect(proposalOf(copies[0]!, code).status).toBe('decided');
    expect(copies[0]!.view().members.find((m) => m.id === bobId)!.keys).toContain(publicOf(newKey).sign);

    // Bob starts again with the new key and the entries of the group, and does not use the old copy.
    const bobNew = Copy.load({ key: newKey, items: copies[0]!.items(), clock });
    expect(bobNew.view().me.id).toBe(bobId);
    syncDirect(copies[0]!, copies[2]!, copies[3]!, copies[4]!, bobNew);

    const rules = copies[0]!.propose({
      title: 'Quiet hours',
      change: { type: 'page', page: 'rules', content: 'Quiet hours start at 22:00.' },
    });
    syncDirect(copies[0]!, copies[2]!, copies[3]!, copies[4]!, bobNew);
    copies[2]!.sign(rules);
    syncDirect(copies[0]!, copies[2]!, copies[3]!, copies[4]!, bobNew);
    expect(proposalOf(copies[0]!, rules).count).toBe(2);
    bobNew.sign(rules);
    syncDirect(copies[0]!, copies[2]!, copies[3]!, copies[4]!, bobNew);

    const p = proposalOf(copies[3]!, rules);
    expect(p.count).toBe(3);
    expect(p.signers).toContain(bobId);
    expect(p.status).toBe('decided');
    expect(pageOf(copies[3]!, 'rules')).toBe('Quiet hours start at 22:00.');
  });
});
