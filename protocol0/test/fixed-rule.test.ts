import { describe, it, expect, beforeAll } from 'vitest';
import { Copy, ProtocolError, MORE_THAN_HALF, TWO_OF_THREE, newKeyPair, ready, syncDirect } from '../src/index.js';
import { group, refusedCodes } from './helpers.js';

beforeAll(async () => {
  await ready();
});

const HALF = { kind: 'at-least', num: 1, den: 2 } as const;

describe('the fixed rule (P4)', () => {
  it('Copy.start refuses a rule number at half', () => {
    expect(() =>
      Copy.start({
        key: newKeyPair(),
        me: { name: 'Ann' },
        name: 'Bad group',
        settings: { rulePage: HALF },
      }),
    ).toThrow(ProtocolError);
  });

  it('propose of a constitution change to a number at or below half throws', () => {
    const { copies } = group(5);
    const c0 = copies[0]!;
    expect(() =>
      c0.propose({ title: 'Lower the bar', change: { type: 'constitution', settings: { rulePage: HALF } } }),
    ).toThrow(ProtocolError);
    expect(() =>
      c0.propose({
        title: 'Lower the bar for members',
        change: { type: 'constitution', settings: { memberList: { kind: 'at-least', num: 1, den: 3 } } },
      }),
    ).toThrow(ProtocolError);
  });

  it('a change to a higher number is allowed', () => {
    const { copies } = group(5);
    const code = copies[0]!.propose({
      title: 'Raise the bar',
      change: { type: 'constitution', settings: { rulePage: TWO_OF_THREE } },
    });
    expect(typeof code).toBe('string');
  });

  it('the same change forced through forceWrite is refused by other copies and settings stay', () => {
    const { copies } = group(5);
    const c0 = copies[0]!;
    const code = c0.forceWrite({
      kind: 'propose',
      title: 'Lower the bar',
      change: { type: 'constitution', settings: { rulePage: HALF } },
      body: { type: 'group' },
      size: 5,
      needed: 3,
    });
    // Others sign too, so that the proposal would reach its number if it were taken.
    syncDirect(...copies);
    copies[1]!.forceWrite({ kind: 'sign', proposal: code });
    copies[2]!.forceWrite({ kind: 'sign', proposal: code });
    syncDirect(...copies);

    for (const c of copies.slice(1)) {
      expect(refusedCodes(c)).toContain(code);
      expect(c.view().settings.rulePage).toEqual(MORE_THAN_HALF);
    }
  });
});
