// The three-way merge of page text that lets 2 decisions on different lines of 1 page both take effect.
import { describe, expect, it } from 'vitest';
import { merge3 } from '../src/merge.js';

const base = ['| No. | Text |', '| 1 | Pay by the 5th. |', '| 2 | The fee is $10. |'].join('\n');

describe('merging page text', () => {
  it('applies a change of 1 line and a line added further down together', () => {
    const changed = base.replace('5th', '10th');
    const added = base + '\n| 3 | No watering at noon. |';
    expect(merge3(base, added, changed)).toBe(changed + '\n| 3 | No watering at noon. |');
  });

  it('counts changes on lines next to each other as touching, so they do not merge', () => {
    const changed = base.replace('$10', '$12');
    const added = base + '\n| 3 | No watering at noon. |';
    expect(merge3(base, added, changed)).toBeNull();
  });

  it('refuses to merge 2 changes of the same line', () => {
    expect(merge3(base, base.replace('$10', '$12'), base.replace('$10', '$15'))).toBeNull();
  });

  it('refuses 2 different lines added at the same place', () => {
    expect(merge3('', 'Quiet hours start at 22:00.', 'Quiet hours start at 23:00.')).toBeNull();
  });

  it('takes the same change made twice once', () => {
    const changed = base.replace('$10', '$12');
    expect(merge3(base, changed, changed)).toBe(changed);
  });
});
