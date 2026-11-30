// A network is a protocol0 community that opens on Decide (Flood Relief Network): its groups are towns,
// a network decision counts towns, and a town signs once more than half of its own volunteers agree.
// Every number here comes from the record.
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { GroupView, MemberView, ProposalView } from 'protocol0';
import type { GroupData } from '../../shared/api';
import { canvasCols, type Square } from '../../parts';

/** True for a community whose kit is Decide: its Decide shows the network decisions with the towns. */
export const isNetwork = (d: GroupData) => d.view.community && d.kit === 'decide';

export interface Town {
  id: string;
  name: string;
  /** The volunteers with a signature, in the order of the record. */
  members: MemberView[];
}

/** The towns of the network in the order of the record, each with its volunteers (helpers have no signature). */
export function townsOf(v: GroupView): Town[] {
  return v.groups.map((g) => ({ id: g.id, name: g.name, members: v.members.filter((m) => m.group === g.id && m.status === 'member' && !m.helper) }));
}

/** The town of the user, if the user is a volunteer of 1. */
export function myTownOf(v: GroupView, me: string | null): Town | undefined {
  return me ? townsOf(v).find((t) => t.members.some((m) => m.id === me)) : undefined;
}

export const isNet = (p: ProposalView) => p.body.type === 'community';

/** The network decision that the network screens show first: the open one with the lowest number. */
export function mainNetDecision(v: GroupView): ProposalView | undefined {
  return v.proposals.filter((p) => isNet(p) && p.change.type !== 'object' && p.status === 'open').sort((a, b) => a.no - b.no)[0];
}

/** For a network decision: the towns signed and the number of towns. For any other: the signatures and the size. */
export function countOf(p: ProposalView): { count: number; size: number; needed: number } {
  if (p.groups) return { count: p.groupsSigned ?? 0, size: p.size, needed: p.needed };
  return { count: p.count, size: p.size, needed: p.needed };
}

/** The numbers of 1 town on a network decision, fixed when it was written. */
export function townCount(p: ProposalView, town: string) {
  return p.groups?.find((g) => g.id === town);
}

/** The squares of 1 town: 1 square for each volunteer, blue when that volunteer signed the decision. */
export function townCells(t: Town, p: ProposalView | undefined, me: string | null): Square[] {
  return t.members.map((m) => ({ key: m.id, signed: !!p && p.signers.includes(m.id), mine: m.id === me, title: m.name }));
}

/**
 * The squares of a town as a block, as on the boards: the widest row of at most max squares that keeps
 * the canvas rule, so the last row may be shorter and never holds 1 square alone. The boards draw each town 8 wide;
 * Hill End (41) and Northgate (33) would leave 1 square alone on 8, so they are 7 wide.
 */
export function townCols(n: number, max: number): number {
  return canvasCols(n, max);
}

/** The width of a town block on Overview, Decide and Your groups: 8 squares, as on the boards FlagOverview, FlagDecide and FlagHome. */
export const TOWN_BLOCK = 8;
/** The width of a town block on the cards of Teams: 25 squares, as the board FlagTeams wraps them. */
export const TOWN_CARD = 25;

/** A set of squares for a town, with the size and gap of the screen. The rows keep the canvas rule. */
export function TownSquares(p: { cells: Square[]; max: number; size: number; gap: number; testId?: string; onPick?: (key: string) => void }) {
  const cols = townCols(p.cells.length, p.max);
  const style = { gridTemplateColumns: `repeat(${cols}, ${p.size}px)`, gap: p.gap } as CSSProperties;
  return (
    <div className="nw-squares" data-squares="" data-cols={cols} data-testid={p.testId} style={style}>
      {p.cells.map((c) => (
        <button
          key={c.key}
          type="button"
          tabIndex={p.onPick ? 0 : -1}
          title={c.title}
          aria-label={c.title ?? 'square'}
          data-signed={c.signed ? 'yes' : 'no'}
          data-mine={c.mine ? 'yes' : 'no'}
          className={'sq' + (c.signed ? ' signed' : '') + (c.mine ? ' me' : '')}
          style={{ width: p.size, height: p.size }}
          onClick={p.onPick ? () => p.onPick!(c.key) : undefined}
        />
      ))}
    </div>
  );
}

/** A button in the header of the main area, on the right, as on the boards. */
export function HeadAction(p: { children: ReactNode }) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  useEffect(() => setEl(document.getElementById('head-actions')), []);
  return el ? createPortal(p.children, el) : null;
}
