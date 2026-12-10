// The shared parts of every screen: table, squares, pill, panel, tabs, tree, card, buttons, options.
// No icons, no emoji, no progress bars, no animation.
import type { ReactNode } from 'react';
import { squareCols } from './canvas';

export function Panel(p: { children: ReactNode; className?: string; style?: React.CSSProperties; testId?: string }) {
  return (
    <div className={'panel ' + (p.className ?? '')} style={p.style} data-testid={p.testId}>
      {p.children}
    </div>
  );
}

export function Card(p: { children: ReactNode; style?: React.CSSProperties; testId?: string }) {
  return (
    <div className="card" style={p.style} data-testid={p.testId}>
      {p.children}
    </div>
  );
}

export function Pill(p: { kind: 'talk' | 'decide' | 'keep' | 'empty' | 'helper' | 'refused'; children: ReactNode }) {
  return <span className={'pill ' + p.kind}>{p.children}</span>;
}

export function Button(p: { children: ReactNode; onClick?: () => void; kind?: 'main' | 'second' | 'example'; small?: boolean; disabled?: boolean; testId?: string }) {
  const cls = ['btn', p.kind === 'second' ? 'second' : p.kind === 'example' ? 'example' : '', p.small ? 'small' : ''].join(' ');
  return (
    <button className={cls} onClick={p.onClick} disabled={p.disabled} data-testid={p.testId}>
      {p.children}
    </button>
  );
}

export interface Square {
  key: string;
  signed: boolean;
  mine?: boolean;
  member?: boolean;
  title?: string;
}

/**
 * The number of squares on each row follows the canvas rule: the rows of a set are equal, except that the
 * last row may be shorter, and a row never holds 1 square alone. The rule and squareCols live in ./canvas.ts,
 * with no React, so the unit tests and the square checks of the real window use the same functions.
 */
export { squareCols, canvasCols, canvasFault, keepsCanvas, rowsOf } from './canvas';

/** A filled blue square is a signature. An empty square has a grey border. The user's own has a red outline. */
export function Squares(p: { cells: Square[]; big?: boolean; onPick?: (i: number) => void; testId?: string; maxPerRow?: number }) {
  const cols = p.maxPerRow ? squareCols(p.cells.length, p.maxPerRow) : 0;
  const size = p.big ? 16 : 12;
  return (
    <div className="squares" data-testid={p.testId} data-cols={cols || undefined} style={cols ? { display: 'grid', gridTemplateColumns: `repeat(${cols}, ${size}px)` } : undefined}>
      {p.cells.map((c, i) => (
        <button
          key={c.key}
          title={c.title}
          data-signed={c.signed ? 'yes' : 'no'}
          data-mine={c.mine ? 'yes' : 'no'}
          className={['sq', p.big ? 'big' : '', c.signed ? 'signed' : '', c.member ? 'member' : '', c.mine && !c.signed ? 'mine' : ''].join(' ')}
          onClick={p.onPick ? () => p.onPick!(i) : undefined}
          aria-label={c.title ?? 'square'}
        />
      ))}
    </div>
  );
}

export interface Column<T> {
  head: string;
  cell: (row: T) => ReactNode;
  width?: number | string;
}

/** A table with a head row; the clicked row gets the red tint and stays where it is. */
export function Table<T>(p: { columns: Column<T>[]; rows: T[]; rowKey: (r: T) => string; selected?: string | null; onPick?: (r: T) => void; testId?: string; rowTestId?: string; rowProps?: (r: T) => Record<string, string> }) {
  return (
    <table className="table" data-testid={p.testId}>
      <thead>
        <tr>
          {p.columns.map((c) => (
            <th key={c.head} style={{ width: c.width }}>
              {c.head}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {p.rows.map((r) => {
          const k = p.rowKey(r);
          return (
            <tr key={k} className={(p.onPick ? 'pick ' : '') + (p.selected === k ? 'on' : '')} onClick={p.onPick ? () => p.onPick!(r) : undefined} data-row={k} data-testid={p.rowTestId} {...(p.rowProps ? p.rowProps(r) : {})}>
              {p.columns.map((c) => (
                <td key={c.head}>{c.cell(r)}</td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function Tabs<T extends string>(p: { tabs: { id: T; label: string }[]; on: T; onPick: (id: T) => void }) {
  return (
    <div className="tabs" role="tablist">
      {p.tabs.map((t) => (
        <button key={t.id} role="tab" data-testid={`tab-${t.id}`} className={'tab' + (t.id === p.on ? ' on' : '')} onClick={() => p.onPick(t.id)} aria-selected={t.id === p.on}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

export interface TreeNode {
  id: string;
  label: ReactNode;
  children?: TreeNode[];
}

/** A list with nesting; a child shows a thin branch line from its parent. */
export function Tree(p: { nodes: TreeNode[]; on?: string; onPick: (id: string) => void }) {
  const render = (nodes: TreeNode[]): ReactNode =>
    nodes.map((n) => (
      <div key={n.id}>
        <button className={'tree-item' + (n.id === p.on ? ' on' : '')} onClick={() => p.onPick(n.id)} data-node={n.id}>
          {n.label}
        </button>
        {n.children && n.children.length > 0 && <div className="branch">{render(n.children)}</div>}
      </div>
    ));
  return <div className="tree">{render(p.nodes)}</div>;
}

/** A choice among options, shown as boxes; the picked one gets the red tint. */
export function Options<T extends string>(p: { options: { id: T; label: ReactNode; text?: ReactNode }[]; on: T | null; onPick: (id: T) => void }) {
  return (
    <div className="col" style={{ gap: 8 }}>
      {p.options.map((o) => (
        <button key={o.id} className={'option' + (o.id === p.on ? ' on' : '')} onClick={() => p.onPick(o.id)} data-option={o.id}>
          <strong>{o.label}</strong> {o.text && <span className="small">{o.text}</span>}
        </button>
      ))}
    </div>
  );
}

export function Radio<T extends string>(p: { options: { id: T; label: string }[]; on: T; onPick: (id: T) => void }) {
  return (
    <div className="row" style={{ gap: 16 }}>
      {p.options.map((o) => (
        <label key={o.id} className="text" style={{ cursor: 'pointer' }}>
          <input type="radio" checked={o.id === p.on} onChange={() => p.onPick(o.id)} style={{ accentColor: '#d92d2d', marginRight: 6 }} />
          {o.label}
        </label>
      ))}
    </div>
  );
}

export function Code(p: { children: ReactNode }) {
  return <span className="code">{p.children}</span>;
}

export function Field(p: { value: string; onChange: (v: string) => void; label?: string; testId?: string; area?: boolean; placeholder?: string }) {
  return (
    <label className="col" style={{ gap: 4 }}>
      {p.label && <span className="small">{p.label}</span>}
      {p.area ? (
        <textarea className="field" value={p.value} onChange={(e) => p.onChange(e.target.value)} data-testid={p.testId} />
      ) : (
        <input className="field" value={p.value} placeholder={p.placeholder} onChange={(e) => p.onChange(e.target.value)} data-testid={p.testId} />
      )}
    </label>
  );
}

/** Dates and times shown from the record. */
export const fmt = {
  day: (t: number) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }),
  dayYear: (t: number) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
  time: (t: number) => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
  short: (code: string) => code.slice(0, 6),
};
