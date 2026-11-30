// Small helpers of the Keep, Teams and Community screens. No words here; the words are in words/en.ts.
import type { GroupView, PageView, ProposalView, Threshold } from 'protocol0';
import type { ActResult } from '../../shared/api';
import type { Action } from '../../shared/api';

export const DAY = 24 * 60 * 60 * 1000;

/** How many signatures a threshold needs for a body of this size (the same rule as protocol0). */
export function needed(t: Threshold, size: number): number {
  if (size <= 0) return 1;
  if (t.kind === 'more-than') return Math.floor((size * t.num) / t.den) + 1;
  return Math.ceil((size * t.num) / t.den);
}

export const MORE_THAN_HALF: Threshold = { kind: 'more-than', num: 1, den: 2 };

/** The members who count: not left, not removed, not the helper. */
export function activeMembers(v: GroupView, group?: string) {
  return v.members.filter((m) => m.status === 'member' && !m.helper && (!group || m.group === group));
}

/** The size of the user's own group: all members, or in a community only the members of the user's group. */
export function groupSize(v: GroupView): number {
  return activeMembers(v, v.community ? myGroupId(v, v.me.id) : undefined).length;
}

export function myGroupId(v: GroupView, myId: string | null): string | undefined {
  return v.members.find((m) => m.id === myId)?.group;
}

export type Block = { type: 'text'; text: string } | { type: 'table'; head: string[]; rows: string[][] };

const isRow = (line: string) => line.trim().startsWith('|');
const cells = (line: string) => {
  let t = line.trim();
  if (t.startsWith('|')) t = t.slice(1);
  if (t.endsWith('|')) t = t.slice(0, -1);
  return t.split('|').map((c) => c.trim());
};

/** Page text to blocks: lines of words, and tables (a line "| a | b |" is a row, the first row is the head). */
export function parsePage(content: string | null): Block[] {
  if (!content) return [];
  const out: Block[] = [];
  for (const raw of content.split('\n')) {
    if (raw.trim() === '') continue;
    if (isRow(raw)) {
      const last = out[out.length - 1];
      if (last && last.type === 'table') last.rows.push(cells(raw));
      else out.push({ type: 'table', head: cells(raw), rows: [] });
    } else out.push({ type: 'text', text: raw.trim() });
  }
  return out;
}

export const rowKey = (r: string[]) => r.join('\u0001');

/** The rows of the first table of a page version. */
export function tableOf(content: string | null): { head: string[]; rows: string[][] } {
  const t = parsePage(content).find((b) => b.type === 'table');
  return t && t.type === 'table' ? { head: t.head, rows: t.rows } : { head: [], rows: [] };
}

/** The set of rows that the version before the current one already held. */
export function oldRows(page: PageView): Set<string> {
  if (page.versions.length < 2) return new Set(tableOf(page.content).rows.map(rowKey));
  return new Set(tableOf(page.versions[page.versions.length - 2].content).rows.map(rowKey));
}

/** The decision that made the last version of a page, when it is a decision in this record. */
export function lastDecision(v: GroupView, page: PageView): ProposalView | undefined {
  const last = page.versions[page.versions.length - 1];
  return last ? v.proposals.find((p) => p.code === last.decision) : undefined;
}

export function decidedRecently(p: ProposalView | undefined, days = 7): boolean {
  return !!p && p.status === 'decided' && Date.now() - (p.decidedAt ?? p.time) < days * DAY;
}

export function pageProposals(v: GroupView, page: PageView): ProposalView[] {
  return v.proposals
    .filter((p) => p.status === 'open' && ((p.change.type === 'page' && p.change.page === page.id) || (page.id === 'constitution' && p.change.type === 'constitution')))
    .sort((a, b) => a.time - b.time);
}

/** The newest open decision of a list, else the newest of all. */
export function openOrLast(list: ProposalView[]): ProposalView | undefined {
  const sorted = [...list].sort((a, b) => b.time - a.time);
  return sorted.find((p) => p.status === 'open') ?? sorted[0];
}

/** Signs every open decision that the page list and the network share (the same click signs both). */
export async function signBoth(act: (a: Action) => Promise<ActResult>, v: GroupView, myId: string | null): Promise<ActResult | null> {
  if (!myId) return null;
  const mine = myGroupId(v, myId);
  const targets = v.proposals.filter(
    (p) =>
      p.status === 'open' &&
      !p.signers.includes(myId) &&
      ((p.body.type === 'group' && p.body.id === mine && p.change.type === 'page' && p.change.page === 'list') || (p.body.type === 'community' && p.change.type !== 'object')),
  );
  let res: ActResult | null = null;
  for (const p of targets) {
    res = await act({ type: 'sign', proposal: p.code });
    if (!res.ok) return res;
  }
  return res;
}

/** For the constitution: the "Article N" whose text a proposal changes. */
export function changedArticle(current: string | null, next: string | undefined): string | null {
  if (!current || !next) return null;
  const a = current.split('\n');
  const b = next.split('\n');
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] !== b[i]) {
      for (let j = Math.min(i, b.length - 1); j >= 0; j--) {
        const m = /^(Article \d+)\./.exec(b[j]);
        if (m) return m[1];
      }
      return null;
    }
  }
  return null;
}
