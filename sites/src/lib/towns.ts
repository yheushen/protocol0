// The town blocks of pubstad.com. The app draws each town of Flood Relief Network as a block of
// squares that follows the canvas rule: the rows are equal, the last row may be shorter, and a row never holds 1 square
// alone. The widths come from the app's own code, read here without changing it: canvasCols in
// pubstad/src/parts/canvas.ts, which pubstad/src/parts/index.tsx exports next to squareCols and which the app's
// town blocks use (townCols in pubstad/src/screens/b-decide/network.tsx). At the board width of 8 this gives
// Hill End (41) and Northgate (33) 7 wide, and every other town 8 wide, as the app draws them.
import { canvasCols } from '../../../pubstad/src/parts/canvas.ts';

/** The 6 towns and their volunteers, as the app's example data and the pictures of the home page hold them. */
export const TOWNS: Record<string, number> = {
  'Hill End': 41,
  'Mill Lane': 30,
  Northgate: 33,
  Riverside: 46,
  'Old Quay': 28,
  'Elm Bridge': 36,
};

/** The width of a town block on the boards and in the app: 8 squares (TOWN_BLOCK of the app). */
export const TOWN_BLOCK = 8;

/** The number of squares on each row of a town block, from the app's canvas rule. */
export function townCols(town: string): number {
  const n = TOWNS[town];
  if (n === undefined) throw new Error(`The town ${town} is not 1 of the 6 towns of Flood Relief Network`);
  return canvasCols(n, TOWN_BLOCK);
}

/**
 * Gives every town block of a page (an element with data-town and data-signatures) the width of the app:
 * it adds --cols to its style, which the grid of the block reads (repeat(var(--cols, 8), ...)).
 */
export function withTownCols(html: string): string {
  return html.replace(/<div class="([^"]+)" data-signatures data-town="([^"]+)"/g, (_m, cls: string, town: string) =>
    `<div class="${cls}" data-signatures data-town="${town}" style="--cols:${townCols(town)}"`,
  );
}
