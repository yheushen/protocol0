// Small parts shared by the screens of this folder.
import type { LucideIcon } from 'lucide-react';
import { Icon } from '../../shell/icons';
import { words } from '../../words/en';
import './outside.css';

/** The words of an error, without the prefix that the bridge adds. */
/** The message of an error from the main process, without the words that Electron puts in front. */
export const message = (e: unknown) => String(e instanceof Error ? e.message : e).replace(/^Error invoking remote method '[^']*': (Error: )?/, '');
export const reason = (e: unknown) => words.shell.error(message(e));

/** A button of the boards: 36 px high, with an icon in front when it has one. */
export function Btn(p: {
  children: React.ReactNode;
  onClick?: () => void;
  kind?: 'main' | 'second';
  icon?: LucideIcon;
  size?: 'eq' | 'eq-s' | 'big';
  disabled?: boolean;
  testId?: string;
}) {
  const main = p.kind === 'main';
  const cls = ['btn', main ? '' : 'second', 'mid', p.size === 'eq' ? 'o-eq' : p.size === 'eq-s' ? 'o-eq-s' : p.size === 'big' ? 'o-big' : ''].join(' ');
  return (
    <button className={cls} onClick={p.onClick} disabled={p.disabled} data-testid={p.testId}>
      {p.icon && <Icon icon={p.icon} colour={main ? '#ffffff' : '#31333f'} />}
      {p.children}
    </button>
  );
}

/**
 * The 24 words: hidden until the owner asks, then 2 columns of 12 that read down each column
 * (1 to 12 on the left, 13 to 24 on the right), inside 1 grey box, with the warning in red under it.
 */
export function WordsBox(p: { words: string[]; rootId: string; wordId: string }) {
  return (
    <div data-testid={p.rootId}>
      <div className="o-words">
        {[0, 1].map((c) => (
          <div className="o-words-col" key={c}>
            {p.words.slice(c * 12, c * 12 + 12).map((w, i) => (
              <div className="o-word" key={i} data-testid={p.wordId}>
                <span className="o-word-no">{c * 12 + i + 1}</span>
                <span className="o-word-text">{w}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="o-warning" data-testid={p.rootId + '.warning'}>
        {words.outside.words.warning}
      </div>
    </div>
  );
}
