// The fixed rule (P4): every number must be more than half.
import type { Threshold } from './types.js';

export const MORE_THAN_HALF: Threshold = { kind: 'more-than', num: 1, den: 2 };
export const TWO_OF_THREE: Threshold = { kind: 'at-least', num: 2, den: 3 };
export const EVERYONE: Threshold = { kind: 'at-least', num: 1, den: 1 };

/** How many signatures a body of `size` members needs under `t`. */
export function needed(t: Threshold, size: number): number {
  if (size <= 0) return 1;
  if (t.kind === 'more-than') return Math.floor((size * t.num) / t.den) + 1;
  return Math.ceil((size * t.num) / t.den);
}

/** True only when the number is more than half for every size of body, and never more than all. */
export function isAllowedThreshold(t: unknown): t is Threshold {
  if (!t || typeof t !== 'object') return false;
  const x = t as Threshold;
  if (x.kind !== 'more-than' && x.kind !== 'at-least') return false;
  if (!Number.isInteger(x.num) || !Number.isInteger(x.den) || x.num < 0 || x.den <= 0) return false;
  if (x.num > x.den) return false;
  if (x.kind === 'more-than') {
    if (x.num === x.den) return false; // more than all is impossible
    return 2 * x.num >= x.den;
  }
  return 2 * x.num > x.den;
}
