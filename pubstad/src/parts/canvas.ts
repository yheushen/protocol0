// The canvas rule for a set of squares, as pure functions with no imports, so the
// unit tests (test/canvas.test.ts), the square checks of the real window (e2e/screen-check.spec.ts,
// e2e/b-screens.spec.ts) and the screens themselves (parts/index.tsx, b-decide/network.tsx) use the same rule.
//
// The rule: the rows of a set are equal, except that the last row may be shorter, and a row never holds
// 1 square alone. A set of 1 square is the only set that may hold 1 square on a row.

/**
 * Why a set with these rows (the number of squares on each row, top to bottom) breaks the canvas rule,
 * or '' when it keeps the rule.
 */
export function canvasFault(rows: number[]): string {
  if (rows.length === 0) return '';
  if (rows.length === 1 && rows[0] === 1) return '';
  const first = rows[0]!;
  for (let i = 1; i < rows.length - 1; i++) if (rows[i] !== first) return 'the rows before the last row are not equal';
  if (rows[rows.length - 1]! > first) return 'the last row is longer than the rows above it';
  if (rows.some((r) => r === 1)) return 'a row holds 1 square alone';
  return '';
}

/** True when a set with these rows keeps the canvas rule. */
export function keepsCanvas(rows: number[]): boolean {
  return canvasFault(rows) === '';
}

/** The rows of n squares laid out with cols squares on each row: 41 with 7 gives 7, 7, 7, 7, 7, 6. */
export function rowsOf(n: number, cols: number): number[] {
  const rows: number[] = [];
  const c = Math.max(1, cols);
  for (let left = n; left > 0; left -= c) rows.push(Math.min(c, left));
  return rows;
}

/**
 * The widest row of at most max squares that keeps the canvas rule, with a shorter last row allowed:
 * the town blocks of the boards are 8 wide, so 41 is 7 wide (5 rows of 7 and 1 of 6), 30 is 8 wide (3 rows of 8 and 1 of 6).
 * A count of max or less stays on 1 row. A count that no width up to max can lay out keeps max.
 */
export function canvasCols(n: number, max: number): number {
  if (n <= max) return Math.max(n, 1);
  for (let c = max; c >= 2; c--) if (keepsCanvas(rowsOf(n, c))) return c;
  return max;
}

/**
 * The number of squares on each row for the sets of most screens. A count of max or less is 1 row. Otherwise the
 * largest divisor of n that is at most max, so every row has the same length (12 gives 12 or 6, 100 gives 20 or 10,
 * 300 gives 20). A count with no such divisor (a prime above max) takes the widest row that keeps the canvas rule,
 * so its last row is shorter and never holds 1 square alone (41 with 20 gives 19, 19 and 3).
 */
export function squareCols(n: number, max: number): number {
  if (n <= max) return Math.max(n, 1);
  for (let c = max; c >= 2; c--) if (n % c === 0) return c;
  return canvasCols(n, max);
}
