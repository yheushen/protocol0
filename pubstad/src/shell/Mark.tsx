// The Pubstad mark, the marks of groups and the tiles of members.
import { groupMark, initials, tileTint } from './marks';

/** The Pubstad mark: 3 by 3 squares, 5 of them blue. */
export function PubstadMark(p: { size?: number }) {
  const s = p.size ?? 20;
  const blue = [[0, 0], [11, 0], [22, 0], [0, 11], [11, 11]];
  const empty = [[22.5, 11.5], [0.5, 22.5], [11.5, 22.5], [22.5, 22.5]];
  return (
    <svg width={s} height={s} viewBox="0 0 30 30" aria-hidden="true" style={{ display: 'block', flex: '0 0 auto' }}>
      {blue.map(([x, y]) => <rect key={`b${x}-${y}`} x={x} y={y} width="8" height="8" fill="#1b32d1" />)}
      {empty.map(([x, y]) => <rect key={`e${x}-${y}`} x={x} y={y} width="7" height="7" fill="#ffffff" stroke="#8b8e98" strokeWidth="1.2" />)}
    </svg>
  );
}

/**
 * The mark of a group, made from the code of its first entry (the group id). An example group of this app passes
 * its example name and shows the fixed mark of the boards instead.
 */
export function GroupMark(p: { code: string; example?: string | null; size?: number; testId?: string }) {
  const size = p.size ?? 24;
  const m = groupMark(p.code, p.example);
  const pad = 3;
  const cell = (size - pad * 2) / 5;
  return (
    <div
      data-testid={p.testId}
      data-mark={m.cells.map((c) => (c ? '1' : '0')).join('')}
      data-colours={`${m.fg} ${m.bg}`}
      style={{ position: 'relative', flex: '0 0 auto', width: size, height: size, borderRadius: size >= 40 ? 10 : size >= 32 ? 8 : 6, background: m.bg, overflow: 'hidden' }}
    >
      {m.cells.map((on, i) =>
        on ? <div key={i} style={{ position: 'absolute', left: pad + (i % 5) * cell, top: pad + Math.floor(i / 5) * cell, width: cell, height: cell, background: m.fg }} /> : null,
      )}
    </div>
  );
}

/** A member tile: the initials on a soft tint picked by the member's key code. */
export function MemberTile(p: { name: string; code: string; size?: number; testId?: string }) {
  const size = p.size ?? 26;
  return (
    <div
      data-testid={p.testId}
      title={p.name}
      style={{
        flex: '0 0 auto', width: size, height: size, borderRadius: 8, background: tileTint(p.code), color: '#31333f',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(size * 0.4), fontWeight: 600, lineHeight: 1,
      }}
    >
      {initials(p.name)}
    </div>
  );
}
