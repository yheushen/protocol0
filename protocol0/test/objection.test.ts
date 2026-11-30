import { describe, it, expect, beforeAll } from 'vitest';
import { ready, syncDirect } from '../src/index.js';
import { group, pageOf, proposalOf } from './helpers.js';

beforeAll(async () => {
  await ready();
});

describe('objections (P7)', () => {
  it('an objection to an open proposal stops it', () => {
    const { copies } = group(3);
    const before = pageOf(copies[0]!, 'rules');
    const code = copies[0]!.propose({
      title: 'Quiet hours',
      change: { type: 'page', page: 'rules', content: 'Quiet hours start at 22:00.' },
    });
    syncDirect(...copies);
    const objection = copies[1]!.object({ target: code, reason: 'Too early' });
    syncDirect(...copies);
    // The objection needs the number of the hearing body, so 1 signature is not enough.
    expect(proposalOf(copies[2]!, code).status).toBe('open');

    copies[2]!.sign(objection);
    syncDirect(...copies);
    for (const c of copies) {
      expect(proposalOf(c, objection).status).toBe('decided');
      expect(proposalOf(c, code).status).toBe('stopped');
      expect(proposalOf(c, code).objections).toContain(objection);
      expect(pageOf(c, 'rules')).toBe(before);
    }

    // A stopped proposal cannot be signed into effect.
    copies[1]!.forceWrite({ kind: 'sign', proposal: code });
    syncDirect(...copies);
    expect(pageOf(copies[0]!, 'rules')).toBe(before);
    expect(proposalOf(copies[0]!, code).status).toBe('stopped');
  });

  it('an objection to a decided page change undoes it', () => {
    const { copies } = group(3);
    const before = pageOf(copies[0]!, 'rules');
    const code = copies[0]!.propose({
      title: 'Quiet hours',
      change: { type: 'page', page: 'rules', content: 'Quiet hours start at 22:00.' },
    });
    syncDirect(...copies);
    copies[1]!.sign(code);
    syncDirect(...copies);
    expect(proposalOf(copies[2]!, code).status).toBe('decided');
    expect(pageOf(copies[2]!, 'rules')).toBe('Quiet hours start at 22:00.');

    const objection = copies[2]!.object({ target: code, reason: 'We did not talk about it' });
    syncDirect(...copies);
    copies[0]!.sign(objection);
    syncDirect(...copies);
    for (const c of copies) {
      expect(proposalOf(c, code).status).toBe('undone');
      expect(pageOf(c, 'rules')).toBe(before);
    }
  });
});
