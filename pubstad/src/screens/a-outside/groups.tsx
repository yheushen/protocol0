// Your groups (board FlagHome): the 6 example cards with lines counted from each record, what waits, other groups.
import { useEffect, useState } from 'react';
import type { ProposalView, GroupView } from 'protocol0';
import type { GroupData, Kit } from '../../shared/api';
import type { GroupTab, ScreenProps } from '../../renderer/types';
import { api } from '../../renderer/api';
import { words } from '../../words/en';
import { Pill, Squares, squareCols, type Square } from '../../parts';
import { GroupMark } from '../../shell/Mark';
import { townCells, townsOf, TownSquares, TOWN_BLOCK } from '../b-decide/network';
import { Btn } from './bits';
import './outside.css';

const W = words.outside.groups;
const KITS = words.shell.kits;

const firstTab = (kit: string): GroupTab => (kit === 'talk' || kit === 'none' ? 'talk' : kit === 'keep' ? 'keep' : 'overview');
const active = (v: GroupView) => v.members.filter((m) => m.status === 'member' && !m.helper);
const groupDecisions = (v: GroupView) => v.proposals.filter((p) => p.body.type === 'group' && p.change.type !== 'object');
const latest = (list: ProposalView[]) => [...list].sort((a, b) => b.time - a.time)[0];
const signedBy = (p: ProposalView | undefined, id: string | null) => !!p && !!id && p.signers.includes(id);

type Examples = Partial<Record<string, GroupData>>;

/** Fetches the record of each example group, and again whenever the status changes. */
function useExamples(p: ScreenProps): Examples {
  const [data, setData] = useState<Examples>({});
  useEffect(() => {
    let live = true;
    void (async () => {
      const next: Examples = {};
      for (const g of p.status.groups) if (g.example) next[g.example] = await api.invoke('group', g.id);
      if (live) setData(next);
    })();
    return () => {
      live = false;
    };
  }, [p.status]);
  return data;
}

/** A small grid of squares for long lists: rows of equal length, with the same data-signed and data-mine as the Squares part. */
function Mini(p: { cells: Square[]; size: number; maxPerRow: number; testId?: string }) {
  const cols = squareCols(p.cells.length, p.maxPerRow);
  return (
    <div className="o-grid" data-testid={p.testId} data-cols={cols} style={{ gridTemplateColumns: `repeat(${cols}, ${p.size}px)` }}>
      {p.cells.map((c) => (
        <button
          key={c.key}
          tabIndex={-1}
          aria-label={c.title ?? 'square'}
          title={c.title}
          data-signed={c.signed ? 'yes' : 'no'}
          data-mine={c.mine ? 'yes' : 'no'}
          className={['sq', c.signed ? 'signed' : '', c.mine && !c.signed ? 'mine' : ''].join(' ')}
          style={{ width: p.size, height: p.size }}
        />
      ))}
    </div>
  );
}

function memberCells(ids: string[], signers: string[], me: string | null): Square[] {
  return ids.map((id) => ({ key: id, signed: signers.includes(id), mine: id === me }));
}

function GroupCard(p: {
  id: string;
  /** The example name of the seed, for the fixed mark of the boards. */
  example: string;
  name: string;
  kit: Kit;
  caption: string;
  openTestId: string;
  onOpen: () => void;
  lines: React.ReactNode;
  cells: React.ReactNode;
}) {
  return (
    <div className="o-gcard">
      <div className="o-gcard-top">
        <GroupMark code={p.id} example={p.example} size={44} />
        <div className="o-gcard-text">
          <div className="o-gcard-head">
            <span className="o-gcard-name">{p.name}</span>
            {p.kit !== 'none' && <Pill kind={p.kit}>{KITS[p.kit]}</Pill>}
          </div>
          <div className="small">{p.caption}</div>
          <div className="o-gcard-line">{p.lines}</div>
        </div>
        <div className="o-gcard-cells">{p.cells}</div>
        <Btn testId={p.openTestId} onClick={p.onOpen}>
          {words.outside.open}
        </Btn>
      </div>
    </div>
  );
}

export function Groups(p: ScreenProps) {
  const [busy, setBusy] = useState(false);
  // the real group whose remove step is open, and what went wrong
  const [removing, setRemoving] = useState<string | null>(null);
  const [removeError, setRemoveError] = useState<string | null>(null);
  const R = W.remove;
  const remove = async (id: string) => {
    setBusy(true);
    try {
      p.setStatus(await api.invoke('removeFromComputer', id));
      setRemoving(null);
      setRemoveError(null);
    } catch (e) {
      setRemoveError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  const ex = useExamples(p);
  const cardOf = (example: string) => p.status.groups.find((g) => g.example === example);
  const go = (id: string, kit: string) => p.nav({ screen: 'group', id, tab: firstTab(kit) });

  // ----- Renters Forum
  const renters = ex.renters;
  const rv = renters?.view;
  const rid = renters?.myId ?? null;
  const mia = rv ? latest(rv.proposals.filter((x) => x.change.type === 'member.add' && x.body.type === 'group')) : undefined;
  const hide = rv ? latest(rv.proposals.filter((x) => x.change.type === 'hide' && x.body.type === 'group')) : undefined;
  const joinWait = !!mia && mia.status === 'open' && !signedBy(mia, rid);
  const hideWait = !!hide && hide.status === 'open' && !signedBy(hide, rid);
  const forumWait = (joinWait ? 1 : 0) + (hideWait ? 1 : 0);
  const miaName = mia && mia.change.type === 'member.add' ? mia.change.people[0]?.name ?? '' : '';

  // ----- Flood Relief Network: network decision 9, with each of the 6 towns as a block of squares (board FlagHome)
  const flood = ex.flood;
  const fv = flood?.view;
  const fid = flood?.myId ?? null;
  const fnet = fv ? fv.proposals.filter((x) => x.body.type === 'community' && x.change.type !== 'object') : [];
  const d9 = fnet.find((x) => x.no === 9) ?? fnet.find((x) => x.status === 'open');
  const myTown = fv?.groups.find((g) => fid && g.members.includes(fid));
  const myTownSigned = !!d9?.groups?.find((g) => g.id === myTown?.id)?.signed;
  const floodWaiting = cardOf('flood')?.waiting ?? 0;
  const floodWait = !!d9 && d9.status === 'open' && !signedBy(d9, fid);

  // ----- Bay Fishers Co-op and Greenfield Land Trust: 1 open decision each
  const openOf = (d: GroupData | undefined, no: number) => (d ? groupDecisions(d.view).find((x) => x.no === no) ?? groupDecisions(d.view).find((x) => x.status === 'open') : undefined);
  const fishers = ex.fishers;
  const d14 = openOf(fishers, 14);
  const fishersWait = !!d14 && d14.status === 'open' && !signedBy(d14, fishers?.myId ?? null);
  const landEx = ex.land;
  const d6 = openOf(landEx, 6);
  const landWait = !!d6 && d6.status === 'open' && !signedBy(d6, landEx?.myId ?? null);

  // ----- Scam List Central
  const scam = ex.scam;
  const sv = scam?.view;
  const sid = scam?.myId ?? null;
  const community = sv ? sv.proposals.filter((x) => x.body.type === 'community') : [];
  const net = community.find((x) => x.no === 4) ?? [...community].sort((a, b) => b.no - a.no)[0];
  const myGroup = sv?.groups.find((g) => sid && g.members.includes(sid));
  const myNet = net?.groups?.find((g) => g.id === myGroup?.id);
  const netWait = !!net && net.status === 'open' && !myNet?.signed;

  // ----- Riders Forum
  const riders = ex.riders;
  const dv = riders?.view;
  const did = riders?.myId ?? null;
  const pause = dv ? latest(dv.proposals.filter((x) => x.change.type === 'pause')) : undefined;
  const appeal = dv && pause ? latest(dv.proposals.filter((x) => x.change.type === 'object' && x.change.target === pause.code)) : undefined;
  const phase = !pause ? null : pause.status === 'open' ? 'pause' : appeal ? (appeal.status === 'decided' ? 'ended' : 'appeal') : 'decided';
  const ridersWait = !!pause && pause.status === 'open' && !signedBy(pause, did);
  const modTeam = dv && pause && pause.body.type === 'team' ? dv.teams.find((r) => r.id === (pause.body as { id: string }).id) : undefined;

  // ----- the list of what waits, each with the mark of its group
  // in the order of the cards, as on the board of Your groups
  const waits: { id: string; text: string }[] = [];
  if (floodWait && fv && d9) waits.push({ id: fv.id, text: W.waitFlood(d9.no, Math.max(0, floodWaiting - 1)) });
  if (fishersWait && fishers) waits.push({ id: fishers.view.id, text: W.waitFishers });
  if (landWait && landEx) waits.push({ id: landEx.view.id, text: W.waitLand });
  if (ridersWait && dv && pause && pause.change.type === 'pause') waits.push({ id: dv.id, text: W.waitRiders(dv.members.find((m) => m.id === (pause.change as { member: string }).member)?.name ?? '') });
  if (forumWait && rv) waits.push({ id: rv.id, text: W.waitForum({ join: joinWait ? miaName : null, hide: hideWait }) });
  if (netWait && net && sv) waits.push({ id: sv.id, text: W.waitNet(net.no) });

  // every real group, each with its own step to remove it from this computer
  const others = p.status.groups.filter((g) => !g.example);
  const none = p.status.groups.length === 0;

  return (
    <div data-testid="screen-groups" className="o-groups o-scope">
      <main className="o-groups-main">
        {none && (
          <div className="o-empty" data-testid="g.none">
            <div>{W.none}</div>
            {!p.status.examplesOpen && (
              <button
                className="o-link"
                data-testid="open-examples"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  p.setStatus(await api.invoke('openExamples'));
                  setBusy(false);
                }}
              >
                {busy ? words.outside.start.opening : words.outside.start.openExamples}
              </button>
            )}
          </div>
        )}

        {p.status.examplesOpen && (
          <h2 className="heading o-examples-head" data-testid="g.examplesHead">
            {W.examplesHeading}
          </h2>
        )}

        {flood && fv && cardOf('flood') && (
          <GroupCard
            id={fv.id}
            example="flood"
            name={fv.name}
            kit={flood.kit}
            caption={W.floodCard(active(fv).length, fv.groups.length)}
            openTestId="nav.overview"
            onOpen={() => go(fv.id, flood.kit)}
            lines={
              <div data-testid="g.floodLine">
                {d9 ? W.floodLine({ no: d9.no, signed: d9.groupsSigned ?? 0, size: d9.size, decided: d9.status === 'decided', mine: myTownSigned }) : W.floodNone}
              </div>
            }
            cells={
              <div className="o-towns" data-testid="g.cells" data-cols={3}>
                {townsOf(fv).map((t) => {
                  const signed = !!d9?.groups?.find((x) => x.id === t.id)?.signed;
                  return (
                    <div key={t.id} className={'o-town' + (signed ? ' signed' : '')} data-town={t.id} data-town-signed={signed ? 'yes' : 'no'} title={t.name}>
                      <TownSquares cells={townCells(t, d9, fid)} max={TOWN_BLOCK} size={4} gap={1} testId={`g.town-${t.id}`} />
                    </div>
                  );
                })}
              </div>
            }
          />
        )}

        {fishers && cardOf('fishers') && (
          <GroupCard
            id={fishers.view.id}
            example="fishers"
            name={fishers.view.name}
            kit={fishers.kit}
            caption={W.fishersCard(active(fishers.view).length)}
            openTestId="nav.fishers"
            onOpen={() => go(fishers.view.id, fishers.kit)}
            lines={<div data-testid="g.fishersLine">{d14 ? W.decisionLine({ no: d14.no, count: d14.count, needed: d14.needed, decided: d14.status === 'decided', mine: signedBy(d14, fishers.myId) }) : W.decisionNone}</div>}
            cells={<Mini testId="g.fishcells" size={6} maxPerRow={20} cells={memberCells(active(fishers.view).map((m) => m.id), d14?.signers ?? [], fishers.myId)} />}
          />
        )}

        {landEx && cardOf('land') && (
          <GroupCard
            id={landEx.view.id}
            example="land"
            name={landEx.view.name}
            kit={landEx.kit}
            caption={W.landCard(active(landEx.view).length)}
            openTestId="nav.land"
            onOpen={() => go(landEx.view.id, landEx.kit)}
            lines={<div data-testid="g.landLine">{d6 ? W.decisionLine({ no: d6.no, count: d6.count, needed: d6.needed, decided: d6.status === 'decided', mine: signedBy(d6, landEx.myId) }) : W.decisionNone}</div>}
            cells={<Mini testId="g.landcells" size={6} maxPerRow={15} cells={memberCells(active(landEx.view).map((m) => m.id), d6?.signers ?? [], landEx.myId)} />}
          />
        )}

        {riders && dv && cardOf('riders') && (
          <GroupCard
            id={dv.id}
            example="riders"
            name={dv.name}
            kit={riders.kit}
            caption={W.ridersCard(active(dv).length, dv.teams.find((r) => r.id === 'mods')?.members.length ?? 0)}
            openTestId="nav.riders"
            onOpen={() => go(dv.id, riders.kit)}
            lines={
              <>
                <div data-testid="g.ridersTop">
                  {phase && pause ? W.ridersTop({ phase, count: phase === 'pause' || phase === 'decided' ? pause.count : appeal?.count ?? 0, size: phase === 'pause' || phase === 'decided' ? pause.size : appeal?.size ?? 0 }) : W.ridersNoPause}
                </div>
                <div data-testid="g.ridersLine">{phase ? W.ridersLine({ phase, mine: signedBy(pause, did) }) : ''}</div>
              </>
            }
            cells={
              appeal && (phase === 'appeal' || phase === 'ended') ? (
                <Mini testId="g.rcells" size={6} maxPerRow={20} cells={memberCells(active(dv).map((m) => m.id), appeal.signers, did)} />
              ) : (
                <Squares testId="g.rcells" maxPerRow={12} cells={memberCells(modTeam?.members ?? [], pause?.signers ?? [], did)} />
              )
            }
          />
        )}
        {renters && rv && cardOf('renters') && (
          <GroupCard
            id={rv.id}
            example="renters"
            name={rv.name}
            kit={renters.kit}
            caption={W.forumCard(active(rv).length)}
            openTestId="nav.forum"
            onOpen={() => go(rv.id, renters.kit)}
            lines={
              <>
                <div data-testid="g.forumJoin">{mia ? W.forumJoin({ name: miaName, count: mia.count, size: mia.size, done: mia.status === 'decided' }) : W.forumNoJoin}</div>
                <div data-testid="g.forumLine">{W.forumLine({ join: joinWait, hide: hideWait })}</div>
              </>
            }
            cells={<Squares testId="g.fcells" maxPerRow={12} cells={memberCells(active(rv).map((m) => m.id), mia?.signers ?? [], rid)} />}
          />
        )}

        {scam && sv && cardOf('scam') && (
          <GroupCard
            id={sv.id}
            example="scam"
            name={sv.name}
            kit={scam.kit}
            caption={W.scamCard(myGroup?.members.length ?? 0, sv.groups.length)}
            openTestId="nav.scam"
            onOpen={() => go(sv.id, scam.kit)}
            lines={
              <>
                <div data-testid="g.netTop">{net ? W.netTop(net.no, net.title) : W.netNone}</div>
                <div data-testid="net.short">{net ? W.netShort({ signed: net.groupsSigned ?? 0, groups: net.groups?.length ?? sv.groups.length, decided: net.status === 'decided', mine: !!myNet?.signed }) : ''}</div>
              </>
            }
            cells={
              <div data-testid="net.cells" className="o-net">
                {sv.groups.map((g) => (
                  <div key={g.id} data-group={g.id} className="o-net-row">
                    {memberCells(g.members, net?.signers ?? [], sid).map((c) => (
                      <button
                        key={c.key}
                        tabIndex={-1}
                        aria-label="square"
                        data-signed={c.signed ? 'yes' : 'no'}
                        data-mine={c.mine ? 'yes' : 'no'}
                        className={['sq', c.signed ? 'signed' : '', c.mine && !c.signed ? 'mine' : ''].join(' ')}
                        style={{ width: 8, height: 8 }}
                      />
                    ))}
                  </div>
                ))}
              </div>
            }
          />
        )}

      </main>

      <aside className="o-groups-side">
        <div className="o-side-panel grey">
          <h2 className="heading" style={{ margin: 0 }}>
            {W.waitHeading}
          </h2>
          {waits.length === 0 && (
            <div className="o-wait">
              <div data-testid="g.wait1">{W.nothingWaits}</div>
            </div>
          )}
          {waits.map((w, i) => (
            <div className="o-wait" key={w.id}>
              <GroupMark code={w.id} example={p.status.groups.find((g) => g.id === w.id)?.example} size={24} />
              <div data-testid={`g.wait${i + 1}`}>{w.text}</div>
            </div>
          ))}
        </div>
        {others.length > 0 && (
          <div className="o-side-panel" data-testid="g.extra">
            <h2 className="heading" style={{ margin: 0 }}>
              {W.otherHeading}
            </h2>
            {others.map((g) => (
              <div key={g.id} data-testid="g.extra-row" data-group={g.id}>
                <button className="o-extra" data-testid="g.extra-item" onClick={() => go(g.id, g.kit)}>
                  <GroupMark code={g.id} example={g.example} size={24} />
                  <div style={{ minWidth: 0 }}>
                    <div data-testid={`open-group-${g.id}`} className="text" style={{ fontWeight: 600 }}>
                      {g.name}
                    </div>
                    <div className="small">{W.otherKind({ members: g.memberCount, kit: g.kit === 'none' ? null : KITS[g.kit], setting: W.settings[g.setting] ?? g.setting, role: g.role })}</div>
                  </div>
                </button>
                {removing === g.id ? (
                  <div className="note" style={{ margin: '4px 0 8px 34px', padding: '10px 12px', fontSize: 14 }} data-testid="g.removeConfirm">
                    <div data-testid="g.removeText">{R.text}</div>
                    {removeError && (
                      <div className="refused-box" style={{ marginTop: 8 }} data-testid="g.removeError">
                        {removeError}
                      </div>
                    )}
                    <div className="row" style={{ gap: 8, marginTop: 10 }}>
                      <button className="btn small" data-testid="g.removeYes" disabled={busy} onClick={() => void remove(g.id)}>
                        {R.confirm}
                      </button>
                      <button className="btn second small" data-testid="g.removeCancel" onClick={() => setRemoving(null)}>
                        {R.cancel}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    className="o-link"
                    style={{ margin: '0 0 8px 34px', fontSize: 13 }}
                    data-testid="g.remove"
                    onClick={() => {
                      setRemoving(g.id);
                      setRemoveError(null);
                    }}
                  >
                    {R.button}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}
