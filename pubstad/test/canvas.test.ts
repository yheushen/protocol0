// The canvas rule for a set of squares: the rows of a set are equal, except that the last row
// may be shorter, and a row never holds 1 square alone. The square checks of the real window use the same function.
import { describe, it, expect } from 'vitest';
import { canvasFault, keepsCanvas, rowsOf, canvasCols, squareCols } from '../src/parts/canvas';
import { townCols, TOWN_BLOCK, TOWN_CARD } from '../src/screens/b-decide/network';
import { perRow } from '../src/screens/b-decide/helpers';

/** The 6 towns of Flood Relief Network and their volunteers, in plan order. */
const TOWNS: [string, number][] = [
  ['Hill End', 41],
  ['Mill Lane', 30],
  ['Northgate', 33],
  ['Riverside', 46],
  ['Old Quay', 28],
  ['Elm Bridge', 36],
];

describe('the canvas rule', () => {
  it('passes a set whose rows are equal and whose last row is shorter, as on the boards', () => {
    expect(canvasFault([8, 8, 8, 6])).toBe('');
    expect(canvasFault([7, 7, 7, 7, 7, 6])).toBe('');
    expect(canvasFault([25, 3])).toBe('');
    expect(keepsCanvas([8, 8, 8, 6])).toBe(true);
  });

  it('passes a set whose rows are all equal, a set of 1 row, and a set of 1 square', () => {
    expect(canvasFault([20, 20, 20])).toBe('');
    expect(canvasFault([12])).toBe('');
    expect(canvasFault([1])).toBe('');
    expect(canvasFault([])).toBe('');
  });

  it('fails a set with unequal rows before its last row', () => {
    expect(canvasFault([8, 7, 8])).toBe('the rows before the last row are not equal');
    expect(canvasFault([8, 8, 6, 6])).toBe('the rows before the last row are not equal');
    expect(canvasFault([6, 8, 8, 2])).toBe('the rows before the last row are not equal');
    expect(keepsCanvas([8, 7, 8])).toBe(false);
  });

  it('fails a set whose last row holds 1 square alone', () => {
    expect(canvasFault([8, 8, 8, 8, 8, 1])).toBe('a row holds 1 square alone');
    expect(canvasFault([20, 20, 1])).toBe('a row holds 1 square alone');
    expect(canvasFault([2, 1])).toBe('a row holds 1 square alone');
    expect(keepsCanvas([8, 8, 8, 8, 1])).toBe(false);
  });

  it('fails a column of single squares and a last row longer than the rows above it', () => {
    expect(canvasFault([1, 1, 1])).toBe('a row holds 1 square alone');
    expect(canvasFault([6, 6, 8])).toBe('the last row is longer than the rows above it');
  });
});

describe('the columns of a set of squares', () => {
  it('rowsOf lays n squares out on rows of cols', () => {
    expect(rowsOf(41, 8)).toEqual([8, 8, 8, 8, 8, 1]);
    expect(rowsOf(41, 7)).toEqual([7, 7, 7, 7, 7, 6]);
    expect(rowsOf(12, 6)).toEqual([6, 6]);
    expect(rowsOf(0, 6)).toEqual([]);
  });

  it('each town of Flood Relief Network is a block as on the boards: 8 wide, or 7 where 8 would leave 1 square alone', () => {
    const cols = TOWNS.map(([, n]) => townCols(n, TOWN_BLOCK));
    expect(cols).toEqual([7, 8, 7, 8, 8, 8]);
    expect(TOWNS.map(([, n], i) => rowsOf(n, cols[i]!))).toEqual([
      [7, 7, 7, 7, 7, 6],
      [8, 8, 8, 6],
      [7, 7, 7, 7, 5],
      [8, 8, 8, 8, 8, 6],
      [8, 8, 8, 4],
      [8, 8, 8, 8, 4],
    ]);
    // the board draws Hill End and Northgate 8 wide, which the canvas rule refuses
    expect(keepsCanvas(rowsOf(41, 8))).toBe(false);
    expect(keepsCanvas(rowsOf(33, 8))).toBe(false);
  });

  it('on the cards of Teams each town is 25 wide, as the board FlagTeams wraps it', () => {
    expect(TOWNS.map(([, n]) => townCols(n, TOWN_CARD))).toEqual([25, 25, 25, 25, 25, 25]);
    expect(TOWNS.map(([, n]) => rowsOf(n, 25))).toEqual([[25, 16], [25, 5], [25, 8], [25, 21], [25, 3], [25, 11]]);
  });

  it('squareCols keeps the equal rows of before and gives a prime above max a shorter last row', () => {
    expect(squareCols(12, 10)).toBe(6);
    expect(squareCols(100, 20)).toBe(20);
    expect(squareCols(300, 20)).toBe(20);
    expect(squareCols(150, 15)).toBe(15);
    expect(squareCols(60, 20)).toBe(20);
    expect(squareCols(12, 12)).toBe(12);
    // an older version kept max for a prime above max, so 41 with 20 left 1 square alone on its last row
    expect(squareCols(41, 20)).toBe(19);
    expect(rowsOf(41, 19)).toEqual([19, 19, 3]);
  });

  it('every count from 1 to 400 keeps the canvas rule with squareCols, canvasCols and perRow', () => {
    for (let n = 1; n <= 400; n++) {
      for (const max of [8, 10, 12, 15, 20, 25, 30]) {
        expect(canvasFault(rowsOf(n, squareCols(n, max))), `squareCols(${n}, ${max})`).toBe('');
        expect(canvasFault(rowsOf(n, canvasCols(n, max))), `canvasCols(${n}, ${max})`).toBe('');
        expect(squareCols(n, max)).toBeLessThanOrEqual(Math.max(max, 1));
      }
      expect(canvasFault(rowsOf(n, perRow(n))), `perRow(${n})`).toBe('');
    }
  });
});
