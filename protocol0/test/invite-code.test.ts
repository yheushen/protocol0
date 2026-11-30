// An invite code holds at least 128 bits of chance, so a relay cannot guess it from the mailbox name.
// The format: the short group name, then 7 groups of 4 letters from an alphabet of 32, joined by '-'.
import { describe, it, expect, beforeAll } from 'vitest';
import { ready } from '../src/index.js';
import { newInviteCode, INVITE_CODE_GROUPS } from '../src/copy.js';
import { CODE_ALPHABET } from '../src/crypto.js';
import { group } from './helpers.js';

const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const FORMAT = /^[a-z0-9]{1,12}(-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4}){7}$/;

/** The bits of chance in the random part of a code, worked out from the code itself and the alphabet. */
function bitsOf(code: string): number {
  const randomPart = code.split('-').slice(1).join('');
  return randomPart.length * Math.log2(ALPHABET.length);
}

beforeAll(async () => {
  await ready();
});

describe('invite codes hold 140 bits of chance (B1)', () => {
  it('the alphabet is the 32 letters, so each letter holds 5 bits', () => {
    expect(CODE_ALPHABET).toBe(ALPHABET);
    expect(new Set(ALPHABET).size).toBe(32);
    expect(INVITE_CODE_GROUPS).toBe(7);
  });

  it('a code from Copy.invite() has the short group name and 7 groups of 4 letters, 140 bits in all', () => {
    const { copies } = group(3);
    const { code } = copies[0]!.invite();
    expect(code).toMatch(FORMAT);
    const parts = code.split('-');
    expect(parts).toHaveLength(8);
    expect(parts.slice(1).every((p) => p.length === 4)).toBe(true);
    expect(code.length).toBe(parts[0]!.length + 7 * 5);
    expect(bitsOf(code)).toBe(140);
    expect(bitsOf(code)).toBeGreaterThanOrEqual(128);
  });

  it('the short name comes from the group name as before', () => {
    expect(newInviteCode('Flood Relief Network').startsWith('floodreliefn-')).toBe(true);
    expect(newInviteCode('!!!').startsWith('group-')).toBe(true);
    expect(newInviteCode('Flood Relief Network')).toMatch(FORMAT);
  });

  it('2 codes never match in 10,000 tries, and every letter of the alphabet shows up', () => {
    const seen = new Set<string>();
    const counts = new Map<string, number>();
    for (let i = 0; i < 10_000; i++) {
      const code = newInviteCode('flood');
      expect(code).toMatch(FORMAT);
      seen.add(code);
      for (const ch of code.slice('flood-'.length).replace(/-/g, '')) counts.set(ch, (counts.get(ch) ?? 0) + 1);
    }
    expect(seen.size).toBe(10_000);
    // 280,000 letters over 32: each letter is expected 8,750 times. A letter far off would show a bias.
    expect(counts.size).toBe(32);
    for (const n of counts.values()) {
      expect(n).toBeGreaterThan(8_000);
      expect(n).toBeLessThan(9_500);
    }
  });
});
