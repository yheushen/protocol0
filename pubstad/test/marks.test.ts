// Group marks and member tiles: the same code always gives the same picture, on every computer.
import { describe, it, expect } from 'vitest';
import { groupMark, MARK_PALETTE, tileTint, TILE_TINTS, initials, EXAMPLE_MARKS } from '../src/shell/marks';
import { EXAMPLE_ORDER } from '../src/main/seed';

const CODE_A = '5b8e21c4f09a7d3e6b1f2a8c9d0e4f5a6b7c8d9e0f1a2b3c4d5e6f708192a3b4';
const CODE_B = '00ff13a7c2e9b4d8f1a6c3e5b7d9f2a4c6e8b0d2f4a6c8e0b2d4f6a8c0e2b4d6';

describe('group marks', () => {
  it('the same code gives the same mark every time', () => {
    expect(groupMark(CODE_A)).toEqual(groupMark(CODE_A));
    expect(JSON.stringify(groupMark(CODE_A))).toBe(JSON.stringify(groupMark(CODE_A.slice())));
  });

  it('a mark is 5 by 5 cells, mirrored left to right, with at least 1 cell on', () => {
    for (const code of [CODE_A, CODE_B, '0'.repeat(64), 'f'.repeat(64)]) {
      const m = groupMark(code);
      expect(m.cells).toHaveLength(25);
      for (let r = 0; r < 5; r++) {
        expect(m.cells[r * 5 + 0]).toBe(m.cells[r * 5 + 4]);
        expect(m.cells[r * 5 + 1]).toBe(m.cells[r * 5 + 3]);
      }
      expect(m.cells.some(Boolean)).toBe(true);
    }
  });

  it('the colour pair comes from the palette, picked by the code', () => {
    const m = groupMark(CODE_A);
    expect(MARK_PALETTE).toContainEqual([m.fg, m.bg]);
    expect(MARK_PALETTE[parseInt(CODE_A.slice(0, 2), 16) % MARK_PALETTE.length]).toEqual([m.fg, m.bg]);
  });

  it('2 different codes give 2 different marks', () => {
    expect(groupMark(CODE_A)).not.toEqual(groupMark(CODE_B));
  });

  it('a fixed code gives this exact mark, so every computer draws the same one', () => {
    const m = groupMark(CODE_A);
    const rows = [0, 1, 2, 3, 4].map((r) => m.cells.slice(r * 5, r * 5 + 5).map((c) => (c ? '#' : '.')).join(''));
    expect({ rows, fg: m.fg, bg: m.bg }).toMatchInlineSnapshot(`
      {
        "bg": "#e5f5ea",
        "fg": "#15803d",
        "rows": [
          "#...#",
          "..#..",
          ".....",
          "#####",
          ".....",
        ],
      }
    `);
  });
});

/** The 6 marks of the sidebar of board FlagHome, cells row by row and the colour pair, typed in from the board. */
const BOARD: Record<string, { name: string; rows: string[]; fg: string; bg: string }> = {
  flood: { name: 'Flood Relief Network', rows: ['.....', '..#..', '.###.', '#####', '.....'], fg: '#a16207', bg: '#fbf2dc' },
  fishers: { name: 'Bay Fishers Co-op', rows: ['.#.#.', '.....', '#####', '..#..', '..#..'], fg: '#0f766e', bg: '#e3f4f1' },
  land: { name: 'Greenfield Land Trust', rows: ['##.##', '.....', '.#.#.', '.....', '.#.#.'], fg: '#4d7c0f', bg: '#eef6e1' },
  riders: { name: 'Riders Forum', rows: ['#####', '..#..', '#####', '..#..', '..#..'], fg: '#c2410c', bg: '#fdeee5' },
  renters: { name: 'Renters Forum', rows: ['.###.', '#...#', '.###.', '.###.', '#.#.#'], fg: '#be185d', bg: '#fbe8f1' },
  scam: { name: 'Scam List Central', rows: ['.#.#.', '..#..', '.###.', '.....', '..#..'], fg: '#0369a1', bg: '#e2f1fa' },
};
const rowsOf = (cells: boolean[]) => [0, 1, 2, 3, 4].map((r) => cells.slice(r * 5, r * 5 + 5).map((c) => (c ? '#' : '.')).join(''));

describe('the marks of the 6 example groups', () => {
  it('each example group gets exactly its mark of the board, whatever the code of its first entry', () => {
    expect(Object.keys(EXAMPLE_MARKS).sort()).toEqual([...EXAMPLE_ORDER].sort());
    for (const example of EXAMPLE_ORDER) {
      const want = BOARD[example]!;
      for (const code of [CODE_A, CODE_B, '0'.repeat(64)]) {
        const m = groupMark(code, example);
        expect({ example, rows: rowsOf(m.cells), fg: m.fg, bg: m.bg }).toEqual({ example, rows: want.rows, fg: want.fg, bg: want.bg });
      }
    }
  });

  it('the 6 board marks are 6 different marks, mirrored left to right, in colour pairs of the palette', () => {
    const seen = new Set(EXAMPLE_ORDER.map((e) => rowsOf(groupMark(CODE_A, e).cells).join('/')));
    expect(seen.size).toBe(6);
    for (const e of EXAMPLE_ORDER) {
      const m = groupMark(CODE_A, e);
      expect(MARK_PALETTE).toContainEqual([m.fg, m.bg]);
      for (let r = 0; r < 5; r++) {
        expect(m.cells[r * 5 + 0]).toBe(m.cells[r * 5 + 4]);
        expect(m.cells[r * 5 + 1]).toBe(m.cells[r * 5 + 3]);
      }
    }
  });

  it('a group that a user starts or joins keeps the mark from its code', () => {
    for (const code of [CODE_A, CODE_B]) {
      // no example name: the app gives one only to the records of its own example folder
      expect(groupMark(code, null)).toEqual(groupMark(code));
      expect(groupMark(code, undefined)).toEqual(groupMark(code));
      // a name that is not an example of the seed, or a property of every object, changes nothing
      expect(groupMark(code, 'Flood Relief Network')).toEqual(groupMark(code));
      expect(groupMark(code, 'constructor')).toEqual(groupMark(code));
      expect(groupMark(code, '')).toEqual(groupMark(code));
    }
    expect(groupMark(CODE_A, null)).not.toEqual(groupMark(CODE_B, null));
    // the fixed code of the test above still gives its exact mark from the code
    expect(rowsOf(groupMark(CODE_A, null).cells)).toEqual(['#...#', '..#..', '.....', '#####', '.....']);
  });
});

describe('member tiles', () => {
  it('the tint comes from the list, picked by the key code', () => {
    expect(TILE_TINTS).toContain(tileTint(CODE_A));
    expect(tileTint(CODE_A)).toBe(TILE_TINTS[parseInt(CODE_A.slice(0, 2), 16) % TILE_TINTS.length]);
    expect(tileTint(CODE_A)).toBe(tileTint(CODE_A));
  });

  it('initials take the first letter of the first 2 parts of a name', () => {
    expect(initials('Yheu-Shen')).toBe('YS');
    expect(initials('Ruth')).toBe('R');
    expect(initials('Rider 12')).toBe('R1');
    expect(initials('mary ann lee')).toBe('MA');
    expect(initials('')).toBe('?');
  });
});
