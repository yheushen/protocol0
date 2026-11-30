import { describe, it, expect } from 'vitest';
import { needed, isAllowedThreshold, MORE_THAN_HALF, TWO_OF_THREE, EVERYONE, type Threshold } from '../src/index.js';

const SIZES = [1, 2, 3, 4, 5, 12, 100, 300];

describe('needed()', () => {
  it('more than half is floor(n/2)+1', () => {
    const expected = [1, 2, 2, 3, 3, 7, 51, 151];
    SIZES.forEach((n, i) => expect(needed(MORE_THAN_HALF, n), `size ${n}`).toBe(expected[i]));
  });

  it('2 of every 3 is at least two thirds, rounded up', () => {
    const expected = [1, 2, 2, 3, 4, 8, 67, 200];
    SIZES.forEach((n, i) => expect(needed(TWO_OF_THREE, n), `size ${n}`).toBe(expected[i]));
  });

  it('everyone is all n', () => {
    SIZES.forEach((n) => expect(needed(EVERYONE, n), `size ${n}`).toBe(n));
  });

  it('the spec examples', () => {
    expect(needed(MORE_THAN_HALF, 100)).toBe(51);
    expect(needed(TWO_OF_THREE, 100)).toBe(67);
    expect(needed(EVERYONE, 5)).toBe(5);
  });

  it('every allowed number is more than half and never more than all', () => {
    for (const t of [MORE_THAN_HALF, TWO_OF_THREE, EVERYONE]) {
      for (const n of SIZES) {
        const k = needed(t, n);
        expect(k).toBeGreaterThan(n / 2);
        expect(k).toBeLessThanOrEqual(n);
      }
    }
  });
});

describe('isAllowedThreshold()', () => {
  it('accepts the 3 choices of a new group', () => {
    expect(isAllowedThreshold(MORE_THAN_HALF)).toBe(true);
    expect(isAllowedThreshold(TWO_OF_THREE)).toBe(true);
    expect(isAllowedThreshold(EVERYONE)).toBe(true);
  });

  it('refuses a number at or below half', () => {
    const bad: Threshold[] = [
      { kind: 'at-least', num: 1, den: 2 },
      { kind: 'at-least', num: 1, den: 3 },
      { kind: 'at-least', num: 0, den: 1 },
      { kind: 'more-than', num: 1, den: 3 },
      { kind: 'more-than', num: 0, den: 1 },
    ];
    for (const t of bad) expect(isAllowedThreshold(t), JSON.stringify(t)).toBe(false);
  });

  it('refuses a number above all', () => {
    const bad: Threshold[] = [
      { kind: 'at-least', num: 3, den: 2 },
      { kind: 'at-least', num: 2, den: 1 },
      { kind: 'more-than', num: 1, den: 1 },
      { kind: 'more-than', num: 2, den: 1 },
    ];
    for (const t of bad) expect(isAllowedThreshold(t), JSON.stringify(t)).toBe(false);
  });

  it('accepts numbers just above half', () => {
    expect(isAllowedThreshold({ kind: 'at-least', num: 51, den: 100 })).toBe(true);
    expect(isAllowedThreshold({ kind: 'more-than', num: 3, den: 5 })).toBe(true);
  });

  it('refuses things that are not a threshold', () => {
    expect(isAllowedThreshold(null)).toBe(false);
    expect(isAllowedThreshold(undefined)).toBe(false);
    expect(isAllowedThreshold('half')).toBe(false);
    expect(isAllowedThreshold({ kind: 'at-least', num: 1.5, den: 2 })).toBe(false);
    expect(isAllowedThreshold({ kind: 'at-least', num: 2, den: 0 })).toBe(false);
    expect(isAllowedThreshold({ kind: 'sometimes', num: 2, den: 3 })).toBe(false);
  });
});
