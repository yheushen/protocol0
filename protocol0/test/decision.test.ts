import { describe, it, expect, beforeAll } from 'vitest';
import { newKeyPair, ready, syncDirect } from '../src/index.js';
import { group, idOf, pageOf, proposalOf, refusedCodes } from './helpers.js';

beforeAll(async () => {
  await ready();
});

const NEW_RULES = 'Quiet hours start at 22:00.';

function propose5() {
  const g = group(5);
  const code = g.copies[0]!.propose({
    title: 'Quiet hours',
    change: { type: 'page', page: 'rules', content: NEW_RULES },
  });
  syncDirect(...g.copies);
  return { ...g, code };
}

describe('a decision (P5)', () => {
  it('needs more than half: 1 then 2 signatures stay open, the 3rd decides', () => {
    const { copies, code } = propose5();
    const before = pageOf(copies[0]!, 'rules');
    const p0 = proposalOf(copies[0]!, code);
    expect(p0.needed).toBe(3);
    expect(p0.size).toBe(5);
    expect(p0.count).toBe(1);
    expect(p0.status).toBe('open');

    copies[1]!.sign(code);
    syncDirect(...copies);
    const p1 = proposalOf(copies[2]!, code);
    expect(p1.count).toBe(2);
    expect(p1.status).toBe('open');
    for (const c of copies) expect(pageOf(c, 'rules')).toBe(before);

    copies[2]!.sign(code);
    syncDirect(...copies);
    for (const c of copies) {
      const p = proposalOf(c, code);
      expect(p.count).toBe(3);
      expect(p.status).toBe('decided');
      expect(pageOf(c, 'rules')).toBe(NEW_RULES);
    }
  });

  it('the same member signing twice counts once', () => {
    const { copies, code } = propose5();
    copies[1]!.sign(code);
    copies[1]!.forceWrite({ kind: 'sign', proposal: code });
    syncDirect(...copies);
    const p = proposalOf(copies[3]!, code);
    expect(p.count).toBe(2);
    expect(p.signers).toHaveLength(2);
    expect(new Set(p.signers).size).toBe(2);
    expect(p.signers).toContain(idOf(copies[3]!, 'Bob'));
    expect(p.status).toBe('open');
    expect(pageOf(copies[3]!, 'rules')).not.toBe(NEW_RULES);
  });

  it('a forced signature by a key that is not on the member list does not count and is refused', () => {
    const { copies, code } = propose5();
    copies[1]!.sign(code);
    syncDirect(...copies);
    const stranger = newKeyPair();
    const forced = copies[0]!.forceWrite({ kind: 'sign', proposal: code }, { key: stranger });
    syncDirect(...copies);
    for (const c of copies) {
      const p = proposalOf(c, code);
      expect(p.count).toBe(2);
      expect(p.status).toBe('open');
      expect(refusedCodes(c)).toContain(forced);
      expect(pageOf(c, 'rules')).not.toBe(NEW_RULES);
    }
  });
});
