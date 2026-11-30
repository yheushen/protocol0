// The sets of squares of the 3 screens. Every set keeps the canvas rule of parts/canvas.ts.
import type { CSSProperties } from 'react';
import { Squares, squareCols, type Square } from '../../parts';
import { perRow } from './helpers';
import './b-decide.css';

/** 1 square for each member of a body. 100 squares are 10 rows of 10, 300 squares are 15 rows of 20. */
export function BigSquares(p: { cells: Square[]; onPick?: (i: number) => void; testId?: string }) {
  const n = p.cells.length;
  const small = n > 100;
  const max = perRow(n);
  const style = { '--cols': squareCols(n, max), '--size': small ? '15px' : '26px', '--gap': small ? '4px' : '5px' } as CSSProperties;
  return (
    <div className="b-grid" style={style}>
      <Squares cells={p.cells} maxPerRow={max} onPick={p.onPick} testId={p.testId} big />
    </div>
  );
}

/** The tiny squares of a team on the map of the group: 1 row for up to 12 members. */
export function MiniSquares(p: { cells: Square[]; testId?: string }) {
  const n = p.cells.length;
  const cols = squareCols(n, 12);
  return (
    <div className="b-mini" data-squares="" data-cols={cols} data-testid={p.testId} style={{ '--cols': cols } as CSSProperties}>
      {p.cells.map((c) => (
        <i key={c.key} title={c.title} data-signed={c.signed ? 'yes' : 'no'} data-mine={c.mine ? 'yes' : 'no'} className={(c.signed ? 'on ' : '') + (c.mine ? 'me' : '')} />
      ))}
    </div>
  );
}
