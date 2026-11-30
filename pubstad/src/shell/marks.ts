// Group marks and member tiles, made only from codes, so every computer draws the same picture.

/** The colour pairs of group marks: the cells and the colour behind them (reference README). */
export const MARK_PALETTE: [string, string][] = [
  ['#0f766e', '#e3f4f1'],
  ['#7c3aed', '#efe9fd'],
  ['#c2410c', '#fdeee5'],
  ['#15803d', '#e5f5ea'],
  ['#be185d', '#fbe8f1'],
  ['#0369a1', '#e2f1fa'],
  ['#a16207', '#fbf2dc'],
  ['#4d7c0f', '#eef6e1'],
];

/** The soft tints of member tiles (reference README). The initials are #31333f. */
export const TILE_TINTS = ['#e8eefb', '#f2e9f8', '#e5f3ec', '#fcefdf', '#eceef2', '#f8e8ea'];

function hexOf(code: string): string {
  const h = code.toLowerCase().replace(/[^0-9a-f]/g, '');
  return (h + '0'.repeat(8)).slice(0, Math.max(8, h.length));
}

export interface Mark {
  /** 25 cells, row by row, true where a cell is filled. */
  cells: boolean[];
  fg: string;
  bg: string;
}

/**
 * The fixed marks of the 6 example groups, read from the sidebar of board FlagHome: the cells
 * row by row ('#' is a filled cell) and the colour pair. The example groups get new keys on every computer, so a
 * mark made from their code would differ from the boards; these marks are the same on every computer.
 * The keys are the example names of the seed (meta.example), which the app gives only to the records of its own
 * example data folder (GroupCard.example and GroupData.example), never to a group that a user starts or joins.
 */
export const EXAMPLE_MARKS: Readonly<Record<string, { rows: readonly string[]; fg: string; bg: string }>> = {
  flood: { rows: ['.....', '..#..', '.###.', '#####', '.....'], fg: '#a16207', bg: '#fbf2dc' },
  fishers: { rows: ['.#.#.', '.....', '#####', '..#..', '..#..'], fg: '#0f766e', bg: '#e3f4f1' },
  land: { rows: ['##.##', '.....', '.#.#.', '.....', '.#.#.'], fg: '#4d7c0f', bg: '#eef6e1' },
  riders: { rows: ['#####', '..#..', '#####', '..#..', '..#..'], fg: '#c2410c', bg: '#fdeee5' },
  renters: { rows: ['.###.', '#...#', '.###.', '.###.', '#.#.#'], fg: '#be185d', bg: '#fbe8f1' },
  scam: { rows: ['.#.#.', '..#..', '.###.', '.....', '..#..'], fg: '#0369a1', bg: '#e2f1fa' },
};

/**
 * The mark of a group: 5 by 5 cells, mirrored left to right. An example group of this app (example is its name in
 * the seed) gets its fixed mark from EXAMPLE_MARKS. Every other group gets a mark made from the code of its first
 * entry: the first byte picks the colour pair, the next 15 bits fill the 3 left columns of the 5 rows, and the 2 right
 * columns mirror the 2 left ones. A code that would fill no cell gets the middle cell.
 */
export function groupMark(code: string, example?: string | null): Mark {
  const fixed = example && Object.prototype.hasOwnProperty.call(EXAMPLE_MARKS, example) ? EXAMPLE_MARKS[example] : undefined;
  if (fixed) return { cells: fixed.rows.join('').split('').map((c) => c === '#'), fg: fixed.fg, bg: fixed.bg };
  const h = hexOf(code);
  const [fg, bg] = MARK_PALETTE[parseInt(h.slice(0, 2), 16) % MARK_PALETTE.length]!;
  const bits = parseInt(h.slice(2, 6), 16);
  const cells: boolean[] = new Array(25).fill(false);
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 3; c++) {
      const on = ((bits >> (r * 3 + c)) & 1) === 1;
      cells[r * 5 + c] = on;
      cells[r * 5 + (4 - c)] = on;
    }
  }
  if (!cells.some(Boolean)) cells[12] = true;
  return { cells, fg, bg };
}

/** The tint of a member tile, picked by the member's key code. */
export function tileTint(key: string): string {
  return TILE_TINTS[parseInt(hexOf(key).slice(0, 2), 16) % TILE_TINTS.length]!;
}

/** "Yheu-Shen" gives "YS", "Ruth" gives "R". */
export function initials(name: string): string {
  const parts = name.trim().split(/[\s-]+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return parts.slice(0, 2).map((p) => p[0]!.toUpperCase()).join('');
}
