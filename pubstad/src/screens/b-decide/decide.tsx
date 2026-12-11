// Decide (boards 3 and 5): the decisions of the body on the left with filters, and the open decision on the right
// with its squares (blue signed, empty not yet, red outline you), the Sign button, Object, what it changes and the objections.
import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import type { ProposalView } from 'protocol0';
import { Button, Pill, fmt } from '../../parts';
import { Icon } from '../../shell/icons';
import { MemberTile } from '../../shell/Mark';
import { words } from '../../words/en';
import type { Props } from './index';
import { BigSquares } from './squares';
import { constitutionBefore, nameBefore, pageBefore, settingLines } from './changes';
import { HeadAction, countOf, isNet, isNetwork, myTownOf, townCells, townCount, townsOf, TownSquares, TOWN_BLOCK } from './network';
import { Plus } from 'lucide-react';
import {
  belongs, byBodyThenNo, cellsOf, townNameOf, dayWords, filterOf, folk, isObjection, nameOf, pageIdOf, pageNameOf, peopleOf, targetOf, teamOf, whereOf,
  type Filter,
} from './helpers';
import './b-decide.css';

const W = words.decide.decide;
const D = words.decide;
const FILTERS: Filter[] = ['open', 'decided', 'closed', 'objections'];
/**
 * The change types that protocol0 can undo after they passed (applyChange in protocol0/src/state.ts returns a way
 * back for each). An objection itself is left out: its undo does nothing, and protocol0 refuses an objection to it.
 */
export const UNDOABLE = new Set(['member.add', 'member.remove', 'member.key', 'helper.add', 'page', 'constitution', 'team.create', 'team.members', 'subchat', 'hide', 'pause', 'group.add', 'group.rename', 'group.close']);

export function Decide({ data, route, act, nav }: Props) {
  const v = data.view;
  const me = data.myId;
  const people = folk(data);
  const [picked, setPicked] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter | null>(null);
  const [square, setSquare] = useState<number | null>(null);
  const [objOpen, setObjOpen] = useState(false);
  const [objText, setObjText] = useState('');
  const [error, setError] = useState<string | null>(null);

  // A link from another screen (search, Overview, the story line) picks the decision it names.
  useEffect(() => {
    setPicked(null);
    setFilter(null);
    setSquare(null);
    setObjOpen(false);
    setError(null);
  }, [route.select]);

  const wanted = picked ?? route.select ?? null;
  const mine = (p: ProposalView) => !!me && p.signers.includes(me);
  // The decisions of the bodies the user belongs to, and the 1 that a link names.
  const network = isNetwork(data);
  const towns = townsOf(v);
  const myTown = myTownOf(v, me);
  // In a network, the network decisions are on Decide too: the user's town signs each of them.
  const all = v.proposals.filter((p) => (network && isNet(p)) || (p.body.type !== 'community' && (belongs(data, p) || p.code === wanted)));
  const lists: Record<Filter, ProposalView[]> = {
    open: all.filter((p) => !isObjection(p) && p.status === 'open').sort(byBodyThenNo),
    decided: all.filter((p) => !isObjection(p) && p.status === 'decided').sort((a, b) => (b.decidedAt ?? b.time) - (a.decidedAt ?? a.time)),
    closed: all.filter((p) => !isObjection(p) && p.status !== 'open' && p.status !== 'decided').sort((a, b) => b.time - a.time),
    objections: all.filter(isObjection).sort((a, b) => a.time - b.time),
  };
  const fallback =
    lists.open[0] ?? lists.objections.find((p) => p.status === 'open') ?? lists.decided[0] ?? lists.closed[0] ?? lists.objections[0] ?? null;
  const cur = all.find((p) => p.code === wanted) ?? fallback;

  if (!cur) {
    return (
      <div className="b-screen" data-testid="screen-decide">
        <p className="text b-grey" data-testid="d.none">{W.none}</p>
      </div>
    );
  }

  const shown = filter ?? filterOf(cur);
  const run = async (a: Parameters<Props['act']>[0]) => {
    // the decision stays on the screen after the user acts on it, even when it leaves the list
    setPicked(cur.code);
    setFilter(shown);
    const r = await act(a);
    setError(r.ok ? null : words.shell.error(r.error ?? ''));
    return r;
  };
  const pick = (code: string) => {
    setPicked(code);
    setSquare(null);
    setObjOpen(false);
    setError(null);
  };

  const isObj = isObjection(cur);
  const target = isObj ? targetOf(v, cur) : undefined;
  const team = teamOf(v, cur);
  const open = cur.status === 'open';
  const decided = cur.status === 'decided';
  const net = isNet(cur);
  // A closed group takes only an objection to the closing decision and its signatures; a member who left reads only.
  const closing = !!v.closed && (cur.code === v.closedBy || (isObj && target?.code === v.closedBy));
  const readOnly = v.me.role === 'left' || v.me.role === 'removed' || (!!v.closed && !closing);
  const inBody = (net ? !!myTown : belongs(data, cur)) && !readOnly;
  const signedByMe = mine(cur);
  const shownCount = countOf(cur).count;
  const missing = Math.max(0, cur.needed - shownCount);
  const cells = net ? towns.flatMap((t) => townCells(t, cur, me)) : cellsOf(data, cur);
  const myTownCount = net && myTown ? townCount(cur, myTown.id) : undefined;
  const who = peopleOf(data, cur);
  const aim = target ?? cur;
  const where = whereOf(data, aim);
  const ids = { no: aim.no, where };
  const day = dayWords(open ? cur.endsAt : cur.decidedAt ?? cur.time);
  const kicker = net
    ? isObj
      ? open ? W.kickerNetObjOpen({ no: aim.no, day }) : decided ? W.kickerNetObjDecided({ no: aim.no, day }) : W.kickerNetObjClosed(aim.no)
      : open ? W.kickerNetOpen({ no: aim.no, day }) : decided ? W.kickerNetDecided({ no: aim.no, day }) : W.kickerNetClosed(aim.no)
    : isObj
      ? open ? W.kickerObjOpen({ ...ids, day }) : decided ? W.kickerObjDecided({ ...ids, day }) : W.kickerObjClosed(ids)
      : open ? W.kickerOpen({ ...ids, day }) : decided ? W.kickerDecided({ ...ids, day }) : W.kickerClosed(ids);

  const c = cur.change;
  const pageId = pageIdOf(cur);
  const pageName = pageId ? pageNameOf(v, pageId) : '';
  const done = c.type === 'page' ? W.done.page(pageName) : c.type === 'constitution' ? W.done.constitution : W.done.other;
  const line = net && open
    ? myTown && myTownCount
      ? myTownCount.signed
        ? W.netLineSigned({ count: cur.count, total: towns.reduce((a, t) => a + (townCount(cur, t.id)?.size ?? 0), 0), town: myTown.name, signed: myTownCount.count, size: myTownCount.size })
        : W.netLine({ count: cur.count, total: towns.reduce((a, t) => a + (townCount(cur, t.id)?.size ?? 0), 0), town: myTown.name, needed: myTownCount.needed, size: myTownCount.size })
      : W.lineOpenOutside(missing)
    : open
    ? !inBody
      ? W.lineOpenOutside(missing)
      : signedByMe
        ? W.lineOpenSigned(missing)
        : W.lineOpenYours(missing)
    : decided
      ? done
      : W.lineClosed[cur.status] ?? W.lineClosedOther(cur.status);

  const changes =
    c.type === 'object'
      ? net
        ? W.changes.objectionNet({ no: target?.no ?? cur.no, needed: cur.needed, done: decided, undid: target?.status === 'undone' })
        : W.changes.objection({ no: target?.no ?? cur.no, needed: cur.needed, done: decided, undid: target?.status === 'undone' })
      : c.type === 'page'
        ? W.changes.page(pageNameOf(v, c.page))
        : c.type === 'constitution'
          ? W.changes.constitution({ needed: cur.needed, size: cur.size })
          : c.type === 'member.add'
            ? W.changes.memberAdd(c.people.map((x) => x.name).join(', '))
            : c.type === 'member.remove'
              ? W.changes.memberRemove(nameOf(data, c.member))
              : c.type === 'hide'
                ? W.changes.hide
                : c.type === 'pause'
                  ? W.changes.pause(nameOf(data, c.member), c.days)
                  : c.type === 'team.create' || c.type === 'team.members'
                    ? W.changes.team
                    : c.type === 'group.rename'
                      ? W.changes.rename({ needed: cur.needed, size: cur.size })
                      : c.type === 'group.close'
                        ? W.changes.close({ needed: cur.needed, size: cur.size })
                        : W.changes.other(c.type);
  // A hide decision shows its post: the sub chat, the writer and the time, and the words only while it is not decided.
  const hidden = c.type === 'hide' ? v.posts.find((x) => x.code === c.post) : undefined;
  const hiddenSub = hidden ? v.subchats.find((x) => x.id === hidden.subchat) : undefined;
  const hiddenWords = hidden && cur.status !== 'decided' && !hidden.hidden ? hidden.text : null;
  // what the change would change: the text of a page or of the constitution, and each setting before and after
  const proposedText = c.type === 'page' ? c.content : c.type === 'constitution' && c.text !== undefined ? c.text : c.type === 'group.rename' ? c.name.trim() : null;
  const beforeText = c.type === 'page' ? pageBefore(v, cur) : c.type === 'constitution' ? constitutionBefore(v, cur) : c.type === 'group.rename' ? nameBefore(v, data.startName ?? null, cur) : null;
  const settingRows = settingLines(v, data.startSettings ?? null, cur);
  const rule = v.settings.rulePage;
  const ruleLine = !net && !team && !isObj && c.type === 'page' && rule.kind === 'at-least' && rule.num < rule.den ? ` ${W.whoRule({ num: rule.num, den: rule.den, people: people.people, body: people.body })}` : '';
  const whoText = net ? (isObj ? W.whoObjectionNet(cur.size) : W.whoNet(cur.size)) : isObj ? W.whoObjection({ size: cur.size, people: people.people }) : team ? W.whoTeam({ size: cur.size, team: team.name }) : W.whoGroup({ size: cur.size, people: people.people });
  const reason = c.type === 'object' && c.reason !== cur.title ? c.reason : null;

  const objections = isObj ? [] : v.proposals.filter((o) => isObjection(o) && o.change.type === 'object' && o.change.target === cur.code).sort((a, b) => a.time - b.time);
  const iObjected = !!me && objections.some((o) => o.author === me);
  // A decision that passed can still be undone by an objection that the group (or each town) signs.
  const canObjectDecided = decided && !isObj && UNDOABLE.has(c.type) && !iObjected && !readOnly && (net ? !!myTown : v.me.role === 'member');
  // A real group (no example) starts the field of an objection empty; the example groups keep their text.
  const objDefault = data.example ? ((cur.body.type === 'group' || net ? D.decide.myObjection[data.example]?.[cur.no] : undefined) ?? D.decide.myObjectionOther) : '';

  let pickedLine = '';
  if (square !== null && cells[square]?.title) {
    const cell = cells[square]!;
    pickedLine = cell.mine ? (cell.signed ? W.pickedYouSigned : W.pickedYouNot) : cell.signed ? W.pickedSigned(cell.title!) : W.pickedNot(cell.title!);
  }

  const kindOf = (p: ProposalView) => {
    if (isObjection(p)) return isNet(p) ? W.itemObjectionNet(targetOf(v, p)?.no ?? p.no) : W.itemObjection(targetOf(v, p)?.no ?? p.no);
    if (isNet(p)) return W.itemNet(p.no);
    const t = teamOf(v, p);
    const town = townNameOf(v, p);
    return t ? W.itemDecisionTeam(p.no, t.name) : town ? W.itemDecisionTown(p.no, town) : W.itemDecision(p.no);
  };
  const stateOf = (p: ProposalView) => (p.status === 'decided' ? W.stateDecided(dayWords(p.decidedAt ?? p.time)) : p.status === 'undone' ? W.stateUndone : W.stateClosed);

  return (
    <div className="b-screen b-split" data-testid="screen-decide">
      <div className="b-list" data-testid="list">
        <div className="b-pills">
          {FILTERS.filter((f) => f !== 'closed' || lists.closed.length > 0 || shown === 'closed').map((f) => (
            <button key={f} className={'b-pill' + (shown === f ? ' on' : '')} onClick={() => setFilter(f)} aria-pressed={shown === f} data-testid={`dl.${f}`}>
              {W.filters[f](lists[f].length)}
            </button>
          ))}
        </div>
        {lists[shown].length === 0 && <div className="b-list-none" data-testid="dl.none">{W.listNone}</div>}
        {lists[shown].map((p) => (
          <button key={p.code} className={'b-item' + (p.code === cur.code ? ' on' : '')} onClick={() => pick(p.code)} data-testid="dl.item" data-code={p.code}>
            <span className="b-item-kicker">{kindOf(p)}</span>
            <span className="b-item-title">{p.title}</span>
            {p.status === 'open' ? (
              <span className="b-item-bar">
                <span className="b-item-track">
                  <span className="b-item-fill" style={{ width: `${p.size ? Math.min(100, (countOf(p).count / p.size) * 100) : 0}%` }} />
                </span>
                <span className="b-item-of">{W.itemOf(countOf(p).count, p.size)}</span>
              </span>
            ) : (
              <span className="b-item-state">{stateOf(p)}</span>
            )}
          </button>
        ))}
      </div>
      <div className="b-detail">
        {net ? (
          <div className="nw-puzzle">
            <div className="nw-towns" data-testid="d.cells">
              {towns.map((t) => {
                const tc = townCount(cur, t.id);
                return (
                  <div key={t.id} className={'nw-ptown' + (tc?.signed ? ' signed' : '')} data-testid="d.town" data-town={t.id} data-town-signed={tc?.signed ? 'yes' : 'no'}>
                    <div className={'nw-ptown-name' + (t.id === myTown?.id ? ' mine' : '')}>{t.name}</div>
                    <div className={'nw-ptown-line' + (tc?.signed ? ' signed' : '')} data-testid="d.townLine">
                      {tc?.signed ? W.townSigned : W.townCount(tc?.count ?? 0, tc?.size ?? t.members.length)}
                    </div>
                    <TownSquares cells={townCells(t, cur, me)} max={TOWN_BLOCK} size={10} gap={2} onPick={(key) => setSquare(cells.findIndex((x) => x.key === key))} />
                  </div>
                );
              })}
            </div>
            <div className="b-legend nw-legend">
              <span>{W.legendVolunteer}</span>
              <span>{W.legendFrame}</span>
              {cells.some((x) => x.mine) && <span className="you">{W.legendYou}</span>}
            </div>
            <div className="b-picked" data-testid="d.picked">{pickedLine}</div>
          </div>
        ) : (
          <div>
            <BigSquares cells={cells} onPick={(i) => setSquare(i)} testId="d.cells" />
            <div className="b-legend">
              <span>{W.legendSigned}</span>
              <span>{open ? W.legendNotYet : W.legendNotSigned}</span>
              {cells.some((x) => x.mine) && <span className="you">{W.legendYou}</span>}
            </div>
            <div className="b-picked" data-testid="d.picked">{pickedLine}</div>
          </div>
        )}
        <div className="b-info">
          <div className="b-kicker" data-testid="d.kicker">{kicker}</div>
          <h2 className="b-title" data-testid="d.title">{cur.title}</h2>
          <div className="b-count">
            <span className="b-count-n" data-testid="d.count">{shownCount}</span>
            <span className="b-count-of" data-testid="d.of">
              {net ? W.netOf({ size: cur.size, needed: cur.needed, open, decided }) : W.haveSigned({ size: cur.size, people: who, needed: cur.needed, open, decided })}
            </span>
          </div>
          <div className="b-line" data-testid="d.line">{line}</div>
          {!open && (
            <div className="b-state" data-testid="d.state">
              {decided ? <Pill kind="decide">{W.pillDecided}</Pill> : <Pill kind={cur.status === 'undone' ? 'refused' : 'empty'}>{cur.status === 'undone' ? W.pillUndone : W.pillClosed}</Pill>}
            </div>
          )}
          {error && <div className="refused-box b-error" data-testid="d.error">{error}</div>}
          {open && inBody && (
            <div className="b-pair">
              {signedByMe ? (
                <div className="note b-btn" data-testid="d.signedOpen" style={{ borderRadius: 8, fontSize: 14 }}>{W.signed}</div>
              ) : (
                <button className="btn b-btn" data-testid="d.sign" onClick={() => void run({ type: 'sign', proposal: cur.code })}>
                  <Icon icon={Check} colour="#ffffff" size={15} />
                  {isObj ? W.signObjection : net && myTown ? W.signTown(myTown.name) : W.sign(cur.no)}
                </button>
              )}
              {isObj ? (
                <button className="btn second b-btn" data-testid="d.openTarget" disabled={!target} onClick={() => target && pick(target.code)}>
                  {W.openDecision(target?.no ?? cur.no)}
                </button>
              ) : (
                <button
                  className="btn second b-btn"
                  data-testid="d.object"
                  disabled={iObjected}
                  onClick={() => {
                    setObjText(objDefault);
                    setObjOpen(true);
                  }}
                >
                  {W.object}
                </button>
              )}
            </div>
          )}
          {objOpen && !iObjected && !isObj && (
            <div className="note b-form" data-testid="d.objForm">
              <div style={{ fontWeight: 600 }}>{W.yourObjection}</div>
              <textarea className="field" value={objText} placeholder={W.yourObjection} onChange={(e) => setObjText(e.target.value)} data-testid="d.myObj" />
              <div className="small" style={{ marginBottom: 8 }}>{W.objectionNote(people.body)}</div>
              <Button
                testId="d.file"
                kind="second"
                disabled={!objText.trim()}
                onClick={() =>
                  void run({ type: 'object', target: cur.code, reason: objText.trim() }).then((r) => {
                    if (r.ok) setObjOpen(false);
                  })
                }
              >
                {W.file}
              </Button>
            </div>
          )}
          {decided && (
            <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }} data-testid="d.passed">
              {pageId && (
                <button className="btn second b-btn" data-testid="d.openPage" onClick={() => nav({ screen: 'group', id: v.id, tab: 'keep', select: pageId })}>
                  {W.openPage(pageName)}
                </button>
              )}
              {canObjectDecided && (
                <button
                  className="btn second b-btn"
                  data-testid="d.object"
                  onClick={() => {
                    setObjText(objDefault);
                    setObjOpen(true);
                  }}
                >
                  {W.object}
                </button>
              )}
            </div>
          )}
          {open && inBody && data.exampleMembers && missing > 0 && (
            <div className="b-example">
              <div className="small">{W.exampleNote}</div>
              <Button testId="d.more" kind="example" small onClick={() => void run({ type: 'exampleSign', proposal: cur.code })}>
                {net ? W.moreTowns(missing) : W.more(missing, people.people, people.person)}
              </Button>
            </div>
          )}
          <div className="b-block">
            <div className="b-block-head">{W.changesHead}</div>
            <div data-testid="d.changes">{changes}</div>
            {c.type === 'hide' && (
              <div className="b-hidepost" data-testid="d.hidePost">
                {hidden ? (
                  <>
                    <div data-testid="d.hidePost.where">
                      {W.hidePost.where({ sub: hiddenSub?.name ?? hidden.subchat, who: nameOf(data, hidden.author), day: fmt.day(hidden.time), time: fmt.time(hidden.time) })}
                    </div>
                    {hiddenWords !== null ? (
                      <div className="b-text">
                        <div className="b-text-head">{W.hidePost.wordsHead}</div>
                        <div className="b-text-box" data-testid="d.hidePost.words">{hiddenWords}</div>
                      </div>
                    ) : (
                      cur.status === 'decided' && <div className="small" data-testid="d.hidePost.gone">{W.hidePost.gone}</div>
                    )}
                    {hiddenWords !== null && hiddenSub && (
                      <button className="btn second b-btn" data-testid="d.hidePost.open" onClick={() => nav({ screen: 'group', id: v.id, tab: 'talk', select: hiddenSub.id })}>
                        {W.hidePost.open(hiddenSub.name)}
                      </button>
                    )}
                  </>
                ) : (
                  <div className="small">{W.hidePost.missing}</div>
                )}
              </div>
            )}
            {settingRows.length > 0 && (
              <ul className="b-settings" data-testid="d.settings">
                {settingRows.map((x) => (
                  <li key={x} data-testid="d.settings-item">{x}</li>
                ))}
              </ul>
            )}
            {proposedText !== null && (
              <div className="b-texts">
                {beforeText !== null && (
                  <div className="b-text">
                    <div className="b-text-head">{W.what.before}</div>
                    <div className="b-text-box" data-testid="d.textBefore">{beforeText}</div>
                  </div>
                )}
                <div className="b-text">
                  <div className="b-text-head">{beforeText !== null ? W.what.after : W.what.proposed}</div>
                  <div className="b-text-box" data-testid="d.textAfter">{proposedText || W.what.empty}</div>
                </div>
              </div>
            )}
          </div>
          {reason && (
            <div className="b-block">
              <div className="b-block-head">{W.reasonHead}</div>
              <div data-testid="d.reason">{reason}</div>
            </div>
          )}
          <div className="b-block">
            <div className="b-block-head">{W.whoHead}</div>
            <div data-testid="d.who">{whoText}{ruleLine}</div>
          </div>
          {!isObj && (
            <div className="b-block">
              <div className="b-block-head" data-testid="d.objLine">{W.objectionsHead(objections.length)}</div>
              <div className="b-objs">
                {objections.map((o) => {
                  const m = v.members.find((x) => x.id === o.author);
                  return (
                    <button key={o.code} className="b-obj" onClick={() => { setFilter('objections'); pick(o.code); }} data-testid="d.objs-item">
                      <MemberTile name={nameOf(data, o.author)} code={m?.keys[0] ?? o.author} size={26} />
                      <span className="b-obj-text">
                        <span>{o.change.type === 'object' ? o.change.reason : o.title}</span>
                        <span className="b-obj-sub">
                          {isNet(o) ? W.objByNet(nameOf(data, o.author), o.groupsSigned ?? 0, o.size) : W.objBy(nameOf(data, o.author), o.count, o.size)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
      {network && (
        <HeadAction>
          <button className="btn second b-btn mid" data-testid="head.propose" onClick={() => nav({ screen: 'group', id: v.id, tab: 'keep' })}>
            <Icon icon={Plus} colour="#31333f" size={15} />
            {words.decide.overview.proposeChange}
          </button>
        </HeadAction>
      )}
    </div>
  );
}
