// After signing: a short message at the bottom right says what changed. It closes by itself after 6 seconds.
import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { ProposalView } from 'protocol0';
import { words } from '../words/en';
import { Icon } from './icons';

const W = words.shell.signed;
export const TOAST_MS = 6000;

/** The words after the user signed a proposal, from the record after the signature. */
export function signedWords(p: ProposalView, towns = false): string {
  const what = W.what[p.change.type] ?? W.whatOther;
  if (p.groups) {
    const signed = p.groupsSigned ?? p.groups.filter((g) => g.signed).length;
    // A network of towns (Flood Relief Network) counts towns; another community counts groups.
    if (towns) return p.status === 'decided' ? W.townsDecided(signed, p.groups.length, what) : W.townsOpen(signed, p.groups.length, p.needed);
    return p.status === 'decided' ? W.groupsDecided(signed, p.groups.length, what) : W.groupsOpen(signed, p.groups.length, p.needed);
  }
  return p.status === 'decided' ? W.decided(p.count, p.size, what) : W.open(p.count, p.size, p.needed);
}

export function Toast(p: { text: string; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(p.onClose, TOAST_MS);
    return () => clearTimeout(t);
  }, [p.text, p.onClose]);
  return (
    <div className="toast" role="status" data-testid="toast">
      <span data-testid="toast.text">{p.text}</span>
      <button className="toast-x" aria-label={W.close} onClick={p.onClose}>
        <Icon icon={X} size={14} />
      </button>
    </div>
  );
}
