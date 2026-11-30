// Teams (board 12): the cards of the teams of a group, and the page of one team with the decision of the team.
import { useEffect, useState } from 'react';
import { ArrowLeft, Plus } from 'lucide-react';
import type { GroupView, ProposalView, TeamView } from 'protocol0';
import type { GroupScreenProps } from '../../renderer/types';
import { words } from '../../words/en';
import { Button, Squares, fmt } from '../../parts';
import { Icon } from '../../shell/icons';
import { MemberTile } from '../../shell/Mark';
import { Facts } from './bits';
import { MakeTeamForm } from './forms';
import { MORE_THAN_HALF, groupSize, needed, openOrLast } from './util';
import { HeadAction, mainNetDecision, myTownOf, townCells, townCount, townsOf, TownSquares, TOWN_BLOCK, TOWN_CARD, type Town } from '../b-decide/network';
import './keep.css';

const W = words.keep.teams;
const MAX_ROW = 12;

/** The 8 board colours for a tile come from the key code, which a member view does not hold, so the member id stands in. */
const tileOf = (v: GroupView, id: string) => ({ name: v.members.find((m) => m.id === id)?.name ?? id, code: id });

/** The decisions of a team: its own proposals, objections left out. */
const teamDecisions = (v: GroupView, team: TeamView) => v.proposals.filter((x) => x.body.type === 'team' && x.body.id === team.id && x.change.type !== 'object');

export function Teams(p: GroupScreenProps) {
  const { data, route, act } = p;
  const v = data.view;
  const me = data.myId;
  const teams = v.teams;
  const network = v.community && data.kit === 'decide';
  const towns = network ? townsOf(v) : [];
  const known = (id?: string) => !!id && teams.some((r) => r.id === id);
  const [sel, setSel] = useState<string | null>(known(route.select) ? route.select! : null);
  const [townSel, setTownSel] = useState<string | null>(null);
  const [make, setMake] = useState(false);
  useEffect(() => {
    if (known(route.select)) {
      setSel(route.select!);
      setMake(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.select]);

  const team = teams.find((r) => r.id === sel);
  const town = towns.find((t) => t.id === townSel);
  const canWrite = v.canWrite && !!me && v.members.some((m) => m.id === me && m.status === 'member');

  const makeButton = canWrite && (
    <Button kind="second" small onClick={() => setMake(!make)} testId="rm.make">
      <Icon icon={Plus} colour="#31333f" size={15} />
      {words.keep.make.button}
    </Button>
  );

  if (make) {
    return (
      <div data-testid="screen-teams" className="dk dk-teams">
        <MakeTeamForm
          act={act}
          v={v}
          me={me}
          onCancel={() => setMake(false)}
          onDone={(id) => {
            setSel(id);
            setMake(false);
          }}
        />
      </div>
    );
  }
  if (town) {
    return (
      <div data-testid="screen-teams" className="dk dk-teams">
        <div className="dk-back">
          <Button kind="second" small onClick={() => setTownSel(null)} testId="rm.back">
            <Icon icon={ArrowLeft} colour="#31333f" size={15} />
            {W.back}
          </Button>
        </div>
        <TownBody {...p} town={town} />
      </div>
    );
  }
  if (team) {
    return (
      <div data-testid="screen-teams" className="dk dk-teams">
        <div className="dk-back">
          <Button kind="second" small onClick={() => setSel(null)} testId="rm.back">
            <Icon icon={ArrowLeft} colour="#31333f" size={15} />
            {W.back}
          </Button>
        </div>
        <TeamBody {...p} team={team} />
      </div>
    );
  }
  if (network) {
    const main = mainNetDecision(v);
    const mine = myTownOf(v, me);
    return (
      <div data-testid="screen-teams" className="dk dk-teams">
        {canWrite && (
          <HeadAction>
            <button type="button" className="btn second b-btn mid" onClick={() => setMake(!make)} data-testid="rm.make">
              <Icon icon={Plus} colour="#31333f" size={15} />
              {words.keep.make.button}
            </button>
          </HeadAction>
        )}
        <div className="dk-netgrid">
          {towns.map((t) => (
            <div key={t.id} className="dk-card dk-ncard" data-testid={`town-card-${t.id}`}>
              <div className="dk-card-top">
                <div className={'dk-teamname' + (t.id === mine?.id ? ' mine' : '')}>{t.name}</div>
                <div className="dk-card-count">{W.volunteers(t.members.length)}</div>
              </div>
              <div className="dk-card-line">{W.townLines[t.id] ?? ''}</div>
              <TownSquares cells={townCells(t, main, me)} max={TOWN_CARD} size={6} gap={2} testId={`rt.cells-${t.id}`} />
              <div className="dk-card-foot">
                <div className="dk-tiles">
                  {[...t.members.filter((m) => m.id === me), ...t.members.filter((m) => m.id !== me)].slice(0, 3).map((m) => (
                    <MemberTile key={m.id} name={m.name} code={m.keys[0] ?? m.id} size={24} />
                  ))}
                </div>
                <button type="button" className="dk-open" data-testid={`rt.${t.id}`} onClick={() => setTownSel(t.id)}>
                  {W.open}
                </button>
              </div>
            </div>
          ))}
          {teams.map((r) => {
            const d = openOrLast(teamDecisions(v, r));
            return (
              <div key={r.id} className="dk-card dk-ncard" data-testid={`rm-card-${r.id}`}>
                <div className="dk-card-top">
                  <div className="dk-teamname">{r.name}</div>
                  <div className="dk-card-count">{W.members(r.members.length)}</div>
                </div>
                <div className="dk-card-line">{W.teamLines[r.id] ?? W.cardLine({ pages: r.pages.map((id) => v.pages.find((pg) => pg.id === id)?.name ?? id), powers: [] })}</div>
                <TownSquares
                  cells={r.members.map((id) => ({ key: id, signed: !!d && d.status === 'open' && d.signers.includes(id), mine: id === me, title: tileOf(v, id).name }))}
                  max={TOWN_CARD}
                  size={6}
                  gap={2}
                  testId={`rm.cells-${r.id}`}
                />
                <div className="dk-card-foot">
                  <div className="dk-tiles">
                    {r.members.slice(0, 3).map((id) => {
                      const t = v.members.find((m) => m.id === id);
                      return <MemberTile key={id} name={t?.name ?? id} code={t?.keys[0] ?? id} size={24} />;
                    })}
                  </div>
                  <button type="button" className="dk-open" data-testid={`rm.${r.id}`} onClick={() => setSel(r.id)}>
                    {W.open}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <div className="dk-teams-note" data-testid="teams.note">
          {W.noteNet(needed(MORE_THAN_HALF, towns.length), towns.length)}
        </div>
      </div>
    );
  }
  return (
    <div data-testid="screen-teams" className="dk dk-teams">
      <div className="dk-teams-top">
        <div className="dk-teams-head" data-testid="teams.head">
          {teams.length === 0 ? '' : W.head(teams.length)}
        </div>
        {makeButton}
      </div>
      {teams.length === 0 ? (
        <div className="dk-waiting dashed" data-testid="teams.none" style={{ fontSize: 14 }}>
          {W.none}
        </div>
      ) : (
        <div className="dk-grid">
          {teams.map((r) => (
            <TeamCard key={r.id} v={v} team={r} me={me} d={openOrLast(teamDecisions(v, r))} onOpen={() => setSel(r.id)} />
          ))}
        </div>
      )}
      <div className="dk-teams-note" data-testid="teams.note">
        {W.note(words.record.who.group)}
      </div>
    </div>
  );
}

function TeamCard(p: { v: GroupView; team: TeamView; me: string | null; d: ProposalView | undefined; onOpen: () => void }) {
  const { v, team, me, d } = p;
  const pages = team.pages.map((id) => v.pages.find((pg) => pg.id === id)?.name ?? id);
  const powers = team.powers.map((x) => W.power[x] ?? '').filter(Boolean);
  const mine = !!me && team.members.includes(me);
  const known = ['boats', 'treasurers'].includes(team.id);
  return (
    <div className="dk-card" data-testid={`rm-card-${team.id}`}>
      <div className="dk-card-top">
        <div className="dk-teamname">{team.name}</div>
        <div className="dk-card-count">{W.members(team.members.length)}</div>
      </div>
      <div className="dk-card-line">{W.cardLine({ pages, powers })}</div>
      <Squares
        testId={`rm.cells-${team.id}`}
        maxPerRow={MAX_ROW}
        cells={team.members.map((id) => ({ key: id, signed: !!d && d.status === 'open' && d.signers.includes(id), mine: id === me, title: id === me ? 'You' : undefined }))}
      />
      <div className="dk-card-foot">
        <div className="dk-tiles">
          {team.members.slice(0, 4).map((id) => {
            const t = tileOf(v, id);
            return <MemberTile key={id} name={t.name} code={t.code} size={26} />;
          })}
          <span className="dk-you" data-testid={known ? `rm-${team.id}` : undefined}>
            {mine ? W.youAre : W.youAreNot}
          </span>
        </div>
        <button type="button" className="dk-open" data-testid={known ? `rm.${team.id}` : `rm-${team.id}`} onClick={p.onOpen}>
          {W.open}
        </button>
      </div>
    </div>
  );
}

function TeamBody(p: GroupScreenProps & { team: TeamView }) {
  const { data, nav, act, team } = p;
  const v = data.view;
  const me = data.myId;
  const network = v.community && data.kit === 'decide';
  const [err, setErr] = useState<string | null>(null);
  const isMember = !!me && team.members.includes(me);
  const all = teamDecisions(v, team);
  const d = openOrLast(all);
  const pageNames = team.pages.map((id) => v.pages.find((pg) => pg.id === id)?.name ?? id);
  const size = groupSize(v);
  const run = async (a: Parameters<typeof act>[0]) => {
    const res = await act(a);
    setErr(res.ok ? null : res.error ?? 'refused');
  };
  const changedPage = d && d.status === 'decided' && d.change.type === 'page' ? v.pages.find((pg) => pg.id === (d.change as { page: string }).page) : undefined;
  const chosen = v.proposals.find((x) => x.code === team.madeBy && x.change.type === 'team.create');
  // A proposal that changes who is in the team is a decision of the group, and it shows here with its status in plain words.
  const memberLists = v.proposals.filter((x) => x.change.type === 'team.members' && x.change.team === team.id);
  const others = [...all.filter((x) => x !== d), ...memberLists].sort((a, b) => b.time - a.time);
  const powers = team.powers.map((x) => W.power[x] ?? '').filter(Boolean);

  return (
    <div className="dk-detail">
      <div className="dk-detail-main">
        <div className="dk-caption" data-testid="team.kicker">
          {W.kicker({ group: v.name, members: team.members.length, mine: isMember })}
        </div>
        <div className="dk-title dk-teamname" style={{ fontSize: 24 }} data-testid="team.name">
          {team.name}
        </div>
        <div style={{ fontSize: 14, marginTop: 2 }} data-testid="team.pages">
          {W.keepsPages(pageNames)}
        </div>
        <div className="dk-box" style={{ lineHeight: 1.5 }}>
          <div className="small" data-testid="team.dKicker">
            {d ? W.decision({ no: d.no, team: team.name }) : W.noDecision}
          </div>
          <div style={{ fontSize: 18, fontWeight: 600 }} data-testid="team.dTitle">
            {d ? d.title : W.noDecisionTitle}
          </div>
          <div style={{ marginTop: 10 }}>
            <Squares
              big
              testId="team.cells"
              maxPerRow={MAX_ROW}
              cells={team.members.map((id) => ({
                key: id,
                signed: !!d && d.signers.includes(id),
                mine: id === me,
                title: id === me ? 'You' : undefined,
              }))}
            />
          </div>
          {d && (
            <div style={{ marginTop: 8, fontSize: 14 }} data-testid="team.dLine">
              {W.line({ count: d.count, size: d.size, needed: d.needed, status: d.status === 'open' || d.status === 'decided' ? d.status : W.status[d.status] ?? d.status })}
            </div>
          )}
          {err && (
            <div className="refused-box" style={{ marginTop: 10 }} data-testid="team.error">
              {words.shell.error(err)}
            </div>
          )}
          {d && d.status === 'open' && isMember && me && !d.signers.includes(me) && (
            <div style={{ marginTop: 12 }} data-testid="team.canSign">
              <Button testId="team.sign" onClick={() => void run({ type: 'sign', proposal: d.code })}>
                {W.sign(d.no)}
              </Button>
            </div>
          )}
          {d && d.status === 'open' && data.exampleMembers && (
            <div style={{ marginTop: 12, padding: '8px 12px', border: '1px dashed var(--muted)', borderRadius: 8 }} data-testid="team.open">
              <div className="small">{words.keep.onlyExample}</div>
              <div style={{ marginTop: 4 }}>
                <Button kind="example" small testId="team.more" onClick={() => void run({ type: 'exampleSign', proposal: d.code })}>
                  {W.more(Math.max(0, d.needed - d.count))}
                </Button>
              </div>
            </div>
          )}
          {changedPage && (
            <div style={{ marginTop: 12 }} data-testid="team.passed">
              <Button testId="team.openPage" onClick={() => void nav({ screen: 'group', id: v.id, tab: 'keep', select: changedPage.id })}>
                {W.openPage(changedPage.name)}
              </Button>
            </div>
          )}
          {!isMember && (
            <div className="small" style={{ marginTop: 10 }} data-testid="team.notMember">
              {W.notMember}
            </div>
          )}
        </div>

        {others.length > 0 && (
          <div data-testid="team.proposals">
            <div className="dk-h">{W.listHead}</div>
            {others.slice(0, 5).map((x) => (
              <div key={x.code} className="dk-prop" data-testid="team.proposals-item" data-status={x.status}>
                <div>{x.body.type === 'team' ? W.listRow({ no: x.no, title: x.title }) : W.listRowGroup({ no: x.no, title: x.title })}</div>
                <div className="small">{W.listStatus({ status: x.status, count: x.count, size: x.size, needed: x.needed })}</div>
              </div>
            ))}
          </div>
        )}
        <div className="small" style={{ marginTop: 14 }} data-testid="team.version">
          {W.versionLine(fmt.short(team.version))}
        </div>

        {chosen && <Chosen v={v} team={team} d={chosen} powers={powers} />}
      </div>
      <div className="dk-detail-side">
        <Facts
          title={W.decides}
          rows={[
            [W.ownPages, W.keepsLine(team.name, pageNames)],
            [W.ownNumber, W.numberLine(needed(MORE_THAN_HALF, team.members.length), team.members.length)],
          ]}
          testId="team.decides"
        />
        <div style={{ height: 16 }} />
        <Facts
          title={W.stays(network)}
          rows={
            network
              ? [
                  [W.charter, W.needsTowns(needed(MORE_THAN_HALF, v.groups.length), v.groups.length)],
                  [W.memberList, W.townMembers],
                  [W.reliefFund, W.needsTowns(needed(MORE_THAN_HALF, v.groups.length), v.groups.length)],
                ]
              : [
                  [W.constitution, W.needs(needed(v.settings.constitution, size), size)],
                  [W.memberList, W.needs(needed(v.settings.memberList, size), size)],
                  [W.fund, W.needs(needed(v.settings.rulePage, size), size)],
                ]
          }
          testId="team.stays"
        />
      </div>
    </div>
  );
}

/** How a team was chosen: the decision that made it, the people it chose with their signatures, and who signs what. */
function Chosen(p: { v: GroupView; team: TeamView; d: ProposalView; powers: string[] }) {
  const { v, team, d } = p;
  return (
    <div data-testid="team.chosen">
      <div className="dk-h">{W.chosenHead}</div>
      <div className="dk-box" style={{ marginTop: 8, lineHeight: 1.5, fontSize: 14 }}>
        <div data-testid="team.chosenTitle" style={{ fontWeight: 600 }}>
          {W.chosenDecision({ no: d.no, title: d.title })}
        </div>
        <div data-testid="team.chosenLine">{W.chosenSigned({ count: d.count, size: d.size, needed: d.needed })}</div>
        <div style={{ marginTop: 8 }}>
          <Squares
            testId="team.chosenCells"
            maxPerRow={30}
            cells={v.members
              .filter((m) => m.status === 'member' && !m.helper)
              .map((m) => ({ key: m.id, signed: d.signers.includes(m.id), title: m.name }))}
          />
        </div>
        <div className="small" style={{ marginTop: 10 }}>
          {W.chosenNames}
        </div>
        <div className="dk-people" data-testid="team.chosenNames">
          {team.members.map((id) => {
            const t = tileOf(v, id);
            return (
              <div key={id} className="dk-person" data-testid="team.chosenNames-item">
                <MemberTile name={t.name} code={t.code} size={22} />
                <span className="dk-pname">{t.name}</span>
                <span className={'dk-sq-mark' + (d.signers.includes(id) ? ' signed' : '')} title={d.signers.includes(id) ? 'Signed' : 'Not signed'} />
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 12 }} data-testid="team.whoSigns">
          <div>{W.whoSignsChoice({ needed: d.needed, size: d.size })}</div>
          <div>{W.whoSignsWork({ team: team.name, needed: needed(MORE_THAN_HALF, team.members.length), size: team.members.length, powers: p.powers })}</div>
        </div>
      </div>
    </div>
  );
}

/** 1 town of a network: its volunteers, how it signs a network decision, and the decisions of the town itself. */
function TownBody(p: GroupScreenProps & { town: Town }) {
  const { data, nav, town } = p;
  const v = data.view;
  const me = data.myId;
  const main = mainNetDecision(v);
  const tc = main ? townCount(main, town.id) : undefined;
  const mine = town.members.some((m) => m.id === me);
  const own = v.proposals.filter((x) => x.body.type === 'group' && x.body.id === town.id && x.change.type !== 'object').sort((a, b) => b.no - a.no);
  return (
    <div data-testid="town.body">
      <div className="dk-caption" data-testid="town.kicker">
        {W.townKicker({ size: town.members.length, needed: needed(MORE_THAN_HALF, town.members.length), mine })}
      </div>
      <div className="dk-title">{town.name}</div>
      {main && (
        <div className="dk-town-net">
          <div className="small" data-testid="town.net">
            {tc?.signed ? W.townNetSigned({ no: main.no, count: tc.count, size: tc.size }) : W.townNetOpen({ no: main.no, count: tc?.count ?? 0, size: tc?.size ?? town.members.length, needed: tc?.needed ?? 0 })}
          </div>
          <TownSquares cells={townCells(town, main, me)} max={TOWN_BLOCK} size={9} gap={2} testId="town.cells" />
          <button type="button" className="dk-link" data-testid="town.openNet" onClick={() => nav({ screen: 'group', id: v.id, tab: 'decide', select: main.code })}>
            {words.keep.waiting.openNet(main.no)}
          </button>
        </div>
      )}
      <div className="dk-h">{W.townDecisions}</div>
      {own.length === 0 && <div className="small">{W.townNone}</div>}
      {own.map((x) => (
        <div key={x.code} className="dk-hist-row" data-testid="town.decisions-item">
          <span className="dk-code">{`d${String(x.no).padStart(2, '0')}`}</span>
          <div className="dk-hist-text">{W.listRow({ no: x.no, title: x.title })}</div>
          <div className="dk-hist-count">{W.listStatus({ status: x.status, count: x.count, size: x.size, needed: x.needed })}</div>
        </div>
      ))}
    </div>
  );
}
