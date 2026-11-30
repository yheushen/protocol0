// Overview (board 2): 3 numbers over the table, "Waiting for your signature" in red over the right column,
// the open decisions with a thin bar and a mark at the number needed, and the map of the group and its teams.
import type { ProposalView, TeamView } from 'protocol0';
import { fmt, type Square } from '../../parts';
import { words } from '../../words/en';
import type { Props } from './index';
import { MiniSquares } from './squares';
import { HeadAction, isNet, isNetwork, mainNetDecision, myTownOf, townCells, townCount, townsOf, TownSquares, countOf, TOWN_BLOCK } from './network';
import { Plus } from 'lucide-react';
import { Icon } from '../../shell/icons';
import { activeMembers, belongs, byBodyThenNo, byOf, dayWords, folk, isDecision, listWords, neededFor } from './helpers';
import './b-decide.css';

const W = words.decide.overview;

export function Overview({ data, nav }: Props) {
  const v = data.view;
  const me = data.myId;
  const people = folk(data);
  const members = activeMembers(v);
  const mine = (p: ProposalView) => !!me && p.signers.includes(me);

  // The decisions of the bodies the user belongs to: the group, and the teams the user is in.
  const network = isNetwork(data);
  // In a network, its decisions come first: the user's town takes part in each of them.
  const open = v.proposals.filter((p) => isDecision(p) && p.status === 'open' && (network && isNet(p) ? true : p.body.type !== 'community' && belongs(data, p))).sort(byBodyThenNo);
  const towns = townsOf(v);
  const waiting = open.filter((p) => !mine(p));
  const nextEnd = open.length ? Math.min(...open.map((p) => p.endsAt)) : null;
  const last = v.entries[v.entries.length - 1];
  const groupNeed = neededFor(v.settings.rulePage, members.length);

  const lines = {
    members: network ? W.memberLineNet({ needed: Math.floor(towns.length / 2) + 1, size: towns.length }) : W.memberLine({ needed: groupNeed, body: people.body }),
    open: nextEnd === null ? W.noneOpen : W.nextEnds(dayWords(nextEnd)),
    entries: last ? W.lastEntry(W.atTime(dayWords(last.time), fmt.time(last.time))) : '',
    waiting: waiting.length ? W.waitingLine(listWords(waiting.map((p) => String(p.no)), W.and, W.more)) : W.waitingNone,
  };

  const go = (p: ProposalView) => nav({ screen: 'group', id: v.id, tab: 'decide', select: p.code });

  return (
    <div className="b-screen b-over" data-testid="screen-overview">
      <div className="b-over-top">
        <div className="b-numbers">
          <Stat label={network ? W.membersNet : W.members} value={members.length} line={lines.members} id="m.members" />
          <Stat label={W.open} value={open.length} line={lines.open} id="m.open" />
          <Stat label={W.entries} value={v.entries.length} line={lines.entries} id="m.entries" />
        </div>
        <div className="b-right">
          <Stat label={W.waiting} value={waiting.length} line={lines.waiting} id="m.waiting" red={waiting.length > 0} />
        </div>
      </div>
      <div className="b-over-cols">
        <div className="b-left">
          <h2 className="b-h">{W.openHead}</h2>
          {open.length === 0 ? (
            <p className="text b-grey" data-testid="rows-none">{W.listNone}</p>
          ) : (
            <>
              <div className="b-rows" data-testid="rows">
                {open.map((p) => {
                  const c = countOf(p);
                  return (
                    <button key={p.code} className="b-row" onClick={() => go(p)} data-testid="rows-item" data-row={p.code}>
                      <span className="b-row-no">{p.no}</span>
                      <span className="b-row-text">
                        <span className="b-row-title">{p.title}</span>
                        <span className="b-row-sub">{isNet(p) ? W.needsNet(p.needed) : W.needs(byOf(data, p), p.needed)}</span>
                      </span>
                      <Bar p={p} />
                      <span className="b-row-count">{W.ofCount(c.count, c.size)}</span>
                    </button>
                  );
                })}
              </div>
              <div className="b-hint">{W.barHint}</div>
            </>
          )}
        </div>
        <div className="b-right">{network ? <TownMap /> : <TeamMap />}</div>
      </div>
      {network && (
        <HeadAction>
          <button className="btn second b-btn mid" data-testid="head.propose" onClick={() => nav({ screen: 'group', id: v.id, tab: 'keep' })}>
            <Icon icon={Plus} colour="#31333f" size={15} />
            {W.proposeChange}
          </button>
        </HeadAction>
      )}
    </div>
  );

  /** The 6 towns as blocks of squares: a blue frame on each town that signed the first open network decision. */
  function TownMap() {
    const main = mainNetDecision(v);
    const mine = myTownOf(v, me);
    return (
      <div className="b-map" data-testid="map">
        <div className="b-map-head">
          <span>{W.mapHeadNet(towns.length)}</span>
          <span>{W.mapVolunteers(members.length)}</span>
        </div>
        <div className="nw-map">
          {towns.map((t) => {
            const signed = !!main && !!townCount(main, t.id)?.signed;
            return (
              <div key={t.id} className={'nw-town' + (signed ? ' signed' : '')} data-testid={`town-${t.id}`} data-town-signed={signed ? 'yes' : 'no'}>
                <div className="nw-town-head">
                  <span className={t.id === mine?.id ? 'mine' : ''}>{t.name}</span>
                  <span>{t.members.length}</span>
                </div>
                <TownSquares cells={townCells(t, main, me)} max={TOWN_BLOCK} size={6} gap={2} testId={`town-${t.id}-squares`} />
              </div>
            );
          })}
        </div>
        <div className="b-note" data-testid="map.note">{W.noteNet(towns.length)}</div>
      </div>
    );
  }

  function TeamMap() {
    const note = v.teams.length ? W.teamNote({ size: members.length, people: people.people }) : W.teamNoteNone({ size: members.length, people: people.people });
    return (
      <div className="b-map" data-testid="map">
        <div className="b-map-head">
          <span>{W.mapHead(v.name)}</span>
          <span>{W.mapMembers(members.length)}</span>
        </div>
        {v.teams.length > 0 && (
          <div className="b-teams">
            {v.teams.map((r) => (
              <Team key={r.id} team={r} />
            ))}
          </div>
        )}
        <div className="b-note" data-testid="map.note">{note}</div>
      </div>
    );
  }

  function Team({ team }: { team: TeamView }) {
    const tp = v.proposals.filter((p) => isDecision(p) && p.body.type === 'team' && p.body.id === team.id && p.status === 'open').sort((a, b) => b.no - a.no)[0];
    const cells: Square[] = team.members.map((id) => ({
      key: id,
      signed: !!tp && tp.signers.includes(id),
      mine: id === me,
      title: v.members.find((m) => m.id === id)?.name,
    }));
    const keeps = team.pages.length ? W.teamKeeps(team.pages.length) : team.powers.some((x) => x !== 'keep-pages') ? W.teamPowers : W.teamNothing;
    return (
      <div className="b-team" data-testid={`team-${team.id}`}>
        <div className="b-team-head">
          <span>{team.name}</span>
          <span title={W.teamCount(team.members.length)}>{team.members.length}</span>
        </div>
        <MiniSquares cells={cells} testId={`team-${team.id}-squares`} />
        <div className="b-team-line">{keeps}</div>
        {tp && (
          <div className="b-team-signed" data-testid={`team-${team.id}-line`}>
            {W.teamSigned(tp.count, tp.size)}
          </div>
        )}
      </div>
    );
  }
}

function Stat(p: { label: string; value: number; line: string; id: string; red?: boolean }) {
  return (
    <div className={'b-num' + (p.red ? ' red' : '')}>
      <div className="b-num-label">{p.label}</div>
      <div className="b-num-value" data-testid={p.id}>
        {words.shell.num(p.value)}
      </div>
      <div className="b-num-line" data-testid={`${p.id}.line`}>{p.line}</div>
    </div>
  );
}

/** A thin bar: the blue part is the signatures, the dark mark stands at the number needed. */
function Bar({ p }: { p: ProposalView }) {
  const W104 = 104;
  const { count, size, needed } = countOf(p);
  p = { ...p, count, size, needed };
  const fill = p.size > 0 ? Math.min(W104, Math.round((p.count / p.size) * W104)) : 0;
  const mark = p.size > 0 ? Math.min(W104 - 2, Math.round((p.needed / p.size) * W104) - 1) : 0;
  return (
    <div className="b-bar" role="img" aria-label={W.barLabel({ count: p.count, size: p.size, needed: p.needed })} data-testid="bar" data-count={p.count} data-needed={p.needed} data-size={p.size}>
      <div className="b-bar-fill" style={{ width: fill }} />
      <div className="b-bar-mark" style={{ left: mark }} data-testid="bar.mark" />
    </div>
  );
}
