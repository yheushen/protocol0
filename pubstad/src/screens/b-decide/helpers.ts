// What the 3 screens Overview, Decide and Members read out of a GroupView. Every number comes from the record.
import type { GroupView, MemberView, ProposalView, TeamView, Threshold } from 'protocol0';
import type { GroupData } from '../../shared/api';
import { fmt, squareCols, type Square } from '../../parts';
import { words } from '../../words/en';

const W = words.decide;

export const DAY = 24 * 60 * 60 * 1000;

/** The member list that holds the squares of the group: members with a vote, in record order. */
export function activeMembers(v: GroupView): MemberView[] {
  return v.members.filter((m) => m.status === 'member' && !m.helper);
}

/** How many signatures a body of `size` needs under a threshold (the same arithmetic as protocol0). */
export function neededFor(t: Threshold, size: number): number {
  if (size <= 0) return 1;
  if (t.kind === 'more-than') return Math.floor((size * t.num) / t.den) + 1;
  return Math.ceil((size * t.num) / t.den);
}

export const isDecision = (p: ProposalView) => p.change.type !== 'object';
export const isObjection = (p: ProposalView) => p.change.type === 'object';

export function teamOf(v: GroupView, p: ProposalView): TeamView | undefined {
  return p.body.type === 'team' ? v.teams.find((r) => r.id === (p.body as { id: string }).id) : undefined;
}

/** The decision that an objection is aimed at. */
export function targetOf(v: GroupView, o: ProposalView): ProposalView | undefined {
  return o.change.type === 'object' ? v.proposals.find((x) => x.code === (o.change as { target: string }).target) : undefined;
}

/** Does the user take part in the body of this proposal? */
export function belongs(d: GroupData, p: ProposalView): boolean {
  const me = d.myId;
  if (!me) return false;
  if (p.body.type === 'community') return false;
  const team = teamOf(d.view, p);
  if (p.body.type === 'team') return !!team && team.members.includes(me);
  // In a community, a group decision belongs to the members of that group only (a town decides for itself).
  if (d.view.community) return townOfBody(d.view, p) === d.view.members.find((m) => m.id === me)?.group;
  return activeMembers(d.view).some((m) => m.id === me);
}

/** The group of a community that took a group decision. */
export function townOfBody(v: GroupView, p: ProposalView): string | undefined {
  return p.body.type === 'group' ? p.body.id : undefined;
}

/** The name of the group of a community that took a group decision, such as Riverside. */
export function townNameOf(v: GroupView, p: ProposalView): string | undefined {
  if (!v.community || p.body.type !== 'group') return undefined;
  const id = p.body.id;
  return v.groups.find((g) => g.id === id)?.name;
}

export function nameOf(d: GroupData, id: string): string {
  if (id === d.myId) return W.you;
  const m = d.view.members.find((x) => x.id === id);
  if (m) return m.name;
  const g = d.view.guests.find((x) => x.id === id);
  return g ? g.name : id.slice(0, 6);
}

export const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();

/** A day inside a sentence: "today", "yesterday" or "on 8 December". */
export function dayWords(t: number, now = Date.now()): string {
  if (sameDay(t, now)) return W.today;
  if (sameDay(t, now - DAY)) return W.yesterday;
  return W.onDay(fmt.day(t));
}

/** The words for the people of a body: volunteers in Flood Relief Network, families in Bay Fishers Co-op, households in Greenfield Land Trust, members elsewhere. */
export const folk = (d: GroupData) => (d.example ? (W.folk as Record<string, typeof W.group>)[d.example] : undefined) ?? W.group;

/** "the network", "the Boat crews team" or "the group". */
export function whereOf(d: GroupData, p: ProposalView): string {
  const team = teamOf(d.view, p);
  return team ? W.bodyTeam(team.name) : townNameOf(d.view, p) ?? folk(d).body;
}

export function byOf(d: GroupData, p: ProposalView): string {
  const team = teamOf(d.view, p);
  return team ? W.byTeam(team.name) : townNameOf(d.view, p) ?? folk(d).by;
}

export const pageNameOf = (v: GroupView, id: string) => v.pages.find((x) => x.id === id)?.name ?? W.decide.unknownPage;

/** The page a decision changes, for the button that opens it in Keep. */
export function pageIdOf(p: ProposalView): string | null {
  if (p.change.type === 'page') return p.change.page;
  if (p.change.type === 'constitution') return 'constitution';
  return null;
}

/** The people who sign a proposal: the people of its body. */
export function peopleOf(d: GroupData, p: ProposalView): string {
  return teamOf(d.view, p) ? 'members' : folk(d).people;
}

/**
 * The decisions that the user's bodies hold, in the order that Overview and Decide show them:
 * the group first, then each team, each by its number.
 */
export function byBodyThenNo(a: ProposalView, b: ProposalView): number {
  const rank = (p: ProposalView) => (p.body.type === 'group' ? 0 : 1);
  if (rank(a) !== rank(b)) return rank(a) - rank(b);
  const ra = a.body.type === 'team' ? a.body.id : '';
  const rb = b.body.type === 'team' ? b.body.id : '';
  if (ra !== rb) return ra < rb ? -1 : 1;
  return a.no - b.no;
}

export type Filter = 'open' | 'decided' | 'closed' | 'objections';

export function filterOf(p: ProposalView): Filter {
  if (isObjection(p)) return 'objections';
  if (p.status === 'open') return 'open';
  if (p.status === 'decided') return 'decided';
  return 'closed';
}

/**
 * The squares of a proposal: 1 square for each member of its body when it was written, so the number of
 * squares always equals the size in the record. Signers come first in their record place; a member who
 * left since keeps the square of the signature.
 */
export function cellsOf(d: GroupData, p: ProposalView): Square[] {
  const v = d.view;
  const team = teamOf(v, p);
  const base = team ? team.members.map((id) => v.members.find((m) => m.id === id)).filter((m): m is MemberView => !!m) : activeMembers(v);
  const seen = new Set(base.map((m) => m.id));
  const extra = p.signers.map((id) => v.members.find((m) => m.id === id)).filter((m): m is MemberView => !!m && !seen.has(m.id));
  const all = [...base, ...extra];
  const signed = new Set(p.signers);
  const out = [...all];
  // a body that grew since the proposal: drop the squares of members who did not sign, from the end
  for (let i = out.length - 1; i >= 0 && out.length > p.size; i--) if (!signed.has(out[i]!.id)) out.splice(i, 1);
  const cells: Square[] = out.map((m) => ({ key: m.id, signed: signed.has(m.id), mine: m.id === d.myId, title: m.id === d.myId ? W.you : m.name }));
  for (let i = cells.length; i < p.size; i++) cells.push({ key: `none-${i}`, signed: false });
  return cells;
}

/**
 * The squares on each row: every row has the same length. 100 squares are 10 rows of 10, 300 are 15 rows of 20,
 * 12 are 2 rows of 6. A count that no row length divides (a prime) stays on 1 row up to 20 squares; a larger
 * prime keeps the canvas rule of squareCols (its last row is shorter and never holds 1 square alone).
 */
export function perRow(n: number, max = n > 120 ? 20 : 10): number {
  const c = squareCols(n, max);
  if (n % c === 0) return c;
  return n <= 20 ? n : c;
}

/** The first member of the record: the founder of the group. */
export function founderOf(v: GroupView): MemberView | undefined {
  const first = v.entries[0]?.by;
  return v.members.find((m) => m.name === first) ?? v.members[0];
}

/** The ends of a list shown as words: "31", "31 and 32", "31, 32 and 33", "31, 32, 33 and 1 more". */
export function listWords(items: string[], and: string, more: (c: number) => string): string {
  if (items.length <= 1) return items.join('');
  if (items.length <= 3) return `${items.slice(0, -1).join(', ')} ${and} ${items[items.length - 1]}`;
  return `${items.slice(0, 3).join(', ')} ${and} ${more(items.length - 3)}`;
}
