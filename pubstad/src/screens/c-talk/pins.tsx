// The pinned cards above the posts of a sub chat, and the box that tells how the moderators were chosen.
import type { ReactNode } from 'react';
import { SquareCheck } from 'lucide-react';
import type { GroupView, ProposalView, TeamView } from 'protocol0';
import { Squares, fmt, type Square } from '../../parts';
import { ICON_COLOUR, Icon } from '../../shell/icons';
import { words, teamPeople } from '../../words/en';
import { neededOf } from './helpers';

const W = words.talk;

/** Sets of squares sit on rows of equal length: 1 row up to 20 squares, else rows of 20 (100 squares are 5 rows of 20). */
export const MAX_PER_ROW = 20;
/** A card shows its squares only for a body this small. Bigger bodies show the count, and Decide shows the squares. */
export const MAX_SQUARES = 120;

export function PinCard(p: {
  testId: string;
  kicker: string;
  ends?: string;
  title: string;
  text?: ReactNode;
  cells?: Square[];
  cellsId?: string;
  line: ReactNode;
  lineId: string;
  pill?: string;
  side?: ReactNode;
  done?: boolean;
}) {
  return (
    <div className={'tk-pin' + (p.done ? ' done' : '')} data-testid={p.testId}>
      <div className="tk-pin-kicker">
        <Icon icon={SquareCheck} colour={ICON_COLOUR.decide} size={14} />
        <span>{p.kicker}</span>
        {p.ends && <span className="tk-pin-ends">{p.ends}</span>}
      </div>
      <div className="tk-pin-row">
        <div className="tk-pin-main">
          <div className="tk-pin-title">{p.title}</div>
          {p.text && <div className="tk-pin-text">{p.text}</div>}
          <div className="tk-pin-sq">
            {p.cells && p.cells.length > 0 && p.cells.length <= MAX_SQUARES && <Squares cells={p.cells} maxPerRow={MAX_PER_ROW} testId={p.cellsId} />}
            <span data-testid={p.lineId}>{p.line}</span>
          </div>
        </div>
        {(p.pill || p.side) && (
          <div className="tk-pin-side">
            {p.pill && <span className="tk-pill">{p.pill}</span>}
            {p.side}
          </div>
        )}
      </div>
    </div>
  );
}

/** The name of a member or guest, "You" for the user. */
export function nameOf(v: GroupView, me: string | null, id: string): string {
  if (id === me) return W.you;
  return v.members.find((m) => m.id === id)?.name ?? v.guests.find((g) => g.id === id)?.name ?? W.someone;
}

/** C2: the decision that chose the members of a team, with its names and signatures, and who signs what. */
export function ModsBox(p: { v: GroupView; me: string | null; team: TeamView; activeCount: number }) {
  const { v, me, team } = p;
  const made: ProposalView | undefined = v.proposals.find((x) => x.code === team.madeBy) ?? v.proposals.find((x) => x.change.type === 'team.create' && x.change.team.id === team.id);
  if (!made) return null;
  const hideOrPause = team.powers.includes('hide-post') || team.powers.includes('pause-member');
  const people = teamPeople(team.name);
  const need = Math.floor(team.members.length / 2) + 1;
  const appealNeed = neededOf(v.settings.rulePage, p.activeCount);
  return (
    <div className="tk-mods" data-testid="rf.mods">
      <div className="tk-mods-kicker">
        <Icon icon={SquareCheck} colour={ICON_COLOUR.decide} size={14} />
        <span>{W.modsHead}</span>
      </div>
      <div className="tk-mods-title" data-testid="rf.mods.title">{made.title}</div>
      <div className="tk-mods-names" data-testid="rf.mods.names">
        {team.members.map((id) => (
          <span key={id} className="tk-mods-name">{nameOf(v, me, id)}</span>
        ))}
      </div>
      <div className="tk-mods-lines">
        <div data-testid="rf.mods.signed">{W.modsSigned(made.count, made.size, made.needed, fmt.dayYear(made.decidedAt ?? made.time))}</div>
        {hideOrPause && <div data-testid="rf.mods.who1">{W.modsWho1(people, team.members.length, need)}</div>}
        <div data-testid="rf.mods.who2">{W.modsWho2(p.activeCount, appealNeed)}</div>
      </div>
    </div>
  );
}
