// Small shared pieces of the Keep, Teams and Community screens.
import type { ReactNode } from 'react';

/** A plain underlined button inside a line of text. */
export function LinkButton(p: { children: ReactNode; onClick: () => void; testId?: string }) {
  return (
    <button type="button" onClick={p.onClick} data-testid={p.testId} className="dk-link">
      {p.children}
    </button>
  );
}

/** Buttons side by side, or one above the other: the same width for each. */
export function Actions(p: { children: ReactNode; stack?: boolean }) {
  return <div className={'dk-actions' + (p.stack ? ' stack' : '')}>{p.children}</div>;
}

/** A box of "label, then value" lines. */
export function Facts(p: { title: string; rows: [string, string][]; testId?: string }) {
  return (
    <aside data-testid={p.testId}>
      <div className="dk-h" style={{ marginTop: 0 }}>
        {p.title}
      </div>
      {p.rows.map(([k, v]) => (
        <div key={k} className="dk-fact">
          <div className="small">{k}</div>
          <div>{v}</div>
        </div>
      ))}
    </aside>
  );
}
