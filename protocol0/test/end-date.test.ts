import { describe, it, expect, beforeAll } from 'vitest';
import { DAY, ProtocolError, ready, syncDirect } from '../src/index.js';
import { group, pageOf, proposalOf, refusedCodes } from './helpers.js';

beforeAll(async () => {
  await ready();
});

describe('the end date of a proposal (P5)', () => {
  it('a proposal lives 14 days by default', () => {
    const { copies } = group(3);
    const code = copies[0]!.propose({ title: 'Quiet hours', change: { type: 'page', page: 'rules', content: 'Quiet.' } });
    const p = proposalOf(copies[0]!, code);
    expect(Math.round((p.endsAt - p.time) / DAY)).toBe(14);
  });

  it('after 15 days a local sign throws, a forced sign does not count, and the status is closed', () => {
    const { copies, clock } = group(3);
    const before = pageOf(copies[0]!, 'rules');
    const code = copies[0]!.propose({
      title: 'Quiet hours',
      change: { type: 'page', page: 'rules', content: 'Quiet hours start at 22:00.' },
    });
    syncDirect(...copies);
    expect(proposalOf(copies[1]!, code).status).toBe('open');

    clock.advanceDays(15);

    expect(() => copies[1]!.sign(code)).toThrow(ProtocolError);

    const forced = copies[1]!.forceWrite({ kind: 'sign', proposal: code });
    syncDirect(...copies);
    for (const c of copies) {
      const p = proposalOf(c, code);
      expect(p.count).toBe(1);
      expect(p.status).toBe('closed');
      expect(pageOf(c, 'rules')).toBe(before);
    }
    expect(refusedCodes(copies[2]!)).toContain(forced);
  });

  it('a signature on day 13 still counts', () => {
    const { copies, clock } = group(3);
    const code = copies[0]!.propose({ title: 'Quiet hours', change: { type: 'page', page: 'rules', content: 'Quiet.' } });
    syncDirect(...copies);
    clock.advanceDays(13);
    copies[1]!.sign(code);
    syncDirect(...copies);
    expect(proposalOf(copies[2]!, code).status).toBe('decided');
    expect(pageOf(copies[2]!, 'rules')).toBe('Quiet.');
  });
});
