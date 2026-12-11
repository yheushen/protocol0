// Keep: the pages of a group (board 10). A list of pages on the left, the open page on the right.
import { useEffect, useState } from 'react';
import { Clock, FileText, Plus } from 'lucide-react';
import type { GroupView, PageView, ProposalView } from 'protocol0';
import type { GroupScreenProps } from '../../renderer/types';
import { words } from '../../words/en';
import { Button } from '../../parts';
import { Icon, ICON_COLOUR } from '../../shell/icons';
import { Actions, LinkButton } from './bits';
import { AddPageForm, ConstitutionForm, EditPageForm, GroupMoves, bodyFor, settingsRows } from './forms';
import {
  MORE_THAN_HALF,
  activeMembers,
  groupSize,
  changedArticle,
  decidedRecently,
  lastDecision,
  needed,
  myGroupId,
  oldRows,
  openOrLast,
  pageProposals,
  parsePage,
  rowKey,
  signBoth,
  tableOf,
} from './util';
import './keep.css';

const W = words.keep;
const KNOWN = ['constitution', 'rules', 'netrules', 'fund', 'schedule'];
/** The start of the test ids of a page: fund.rows-item, sched.title, con.open11, rules.rows-item. */
const PREFIX: Record<string, string> = { fund: 'fund', constitution: 'con', schedule: 'sched', rules: 'rules', netrules: 'rules', list: 'sc' };
/** The pages that are lists of rules: the rule book of a group and the rules of a network. */
const RULE_PAGES = ['rules', 'netrules'];
const prefixOf = (id: string) => PREFIX[id] ?? id;
const pad2 = (k: number) => String(k).padStart(2, '0');

function orderPages(v: GroupView, kit: string, me: string | null): PageView[] {
  if (v.community && kit === 'decide') {
    // A network lists the pages of the network, the pages of the user's town and the pages of its teams.
    // A page kept by another town (the rule book of the first town is 1) belongs to that town and is left out.
    const mine = myGroupId(v, me);
    const shown = v.pages.filter((p) => p.id === 'constitution' || p.keeper === 'community' || p.keeper === mine || v.teams.some((t) => t.id === p.keeper));
    const known = KNOWN.map((id) => shown.find((p) => p.id === id)).filter((p): p is PageView => !!p);
    return [...known, ...shown.filter((p) => !KNOWN.includes(p.id))];
  }
  // a group started since run 10 has the page of the Keep kit first, as the Keep kit did
  if (kit === 'keep' || kit === 'none') {
    const system = ['constitution', 'rules'];
    return [...v.pages.filter((p) => !system.includes(p.id)), ...v.pages.filter((p) => system.includes(p.id))];
  }
  const known = KNOWN.map((id) => v.pages.find((p) => p.id === id)).filter((p): p is PageView => !!p);
  return [...known, ...v.pages.filter((p) => !KNOWN.includes(p.id))];
}

export function Keep(p: GroupScreenProps) {
  const { data, route, mark } = p;
  const v = data.view;
  const pages = orderPages(v, data.kit, data.myId);
  const network = v.community && data.kit === 'decide';
  const first = pages.find((x) => x.id === 'fund' || x.id === 'list')?.id ?? pages[0]?.id ?? '';
  const [sel, setSel] = useState<string>(route.select && pages.some((x) => x.id === route.select) ? route.select : first);
  const [err, setErr] = useState<string | null>(null);
  const [mode, setMode] = useState<'view' | 'edit' | 'add' | 'con'>('view');
  useEffect(() => {
    if (route.select && pages.some((x) => x.id === route.select)) {
      setSel(route.select);
      setMode('view');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.select]);

  const page = pages.find((x) => x.id === sel) ?? pages[0];
  const last = page ? lastDecision(v, page) : undefined;
  const changed = decidedRecently(last);
  useEffect(() => {
    if (page?.id === 'fund' && changed) mark('seenFund');
  }, [page?.id, changed, mark]);

  if (!page) {
    return (
      <div data-testid="screen-keep" className="dk">
        <p className="text">{W.noPages}</p>
      </div>
    );
  }
  const body = bodyFor(v, page, data.myId);
  const canWrite = v.canWrite && !!data.myId && !!myGroupId(v, data.myId);

  return (
    <div data-testid="screen-keep" className="dk dk-split">
      <div className="dk-list" data-testid="kp.list">
        {pages.map((pg) => {
          const known = KNOWN.includes(pg.id);
          return (
            <button
              key={pg.id}
              type="button"
              className={'dk-page' + (pg.id === page.id ? ' on' : '')}
              data-testid={known ? `kp.${pg.id}` : `kp-${pg.id}`}
              onClick={() => {
                setSel(pg.id);
                setMode('view');
                setErr(null);
              }}
            >
              <div className="dk-page-name">
                <Icon icon={FileText} colour={ICON_COLOUR.keep} />
                <span>{network && pg.id === 'constitution' ? W.charterName : pg.name}</span>
              </div>
              <div className="dk-page-line" data-testid={known ? `kp-${pg.id}` : undefined}>
                {listLine(v, pg, network)}
              </div>
            </button>
          );
        })}
        {canWrite && (
          <div className="dk-add">
            <Button kind="second" small onClick={() => setMode(mode === 'add' ? 'view' : 'add')} testId="pg.add">
              {W.add.button}
            </Button>
          </div>
        )}
      </div>
      <div className="dk-main">
        {err && (
          <div className="refused-box" data-testid="keep.error" style={{ marginBottom: 10 }}>
            {words.shell.error(err)}
          </div>
        )}
        {mode === 'add' ? (
          <AddPageForm
            act={p.act}
            v={v}
            onCancel={() => setMode('view')}
            onDone={(id) => {
              setSel(id);
              setMode('view');
            }}
          />
        ) : mode === 'edit' && body ? (
          <EditPageForm
            key={page.id}
            act={p.act}
            page={page}
            body={body}
            onCancel={() => setMode('view')}
            onDone={() => {
              setSel(page.id);
              setMode('view');
            }}
          />
        ) : mode === 'con' && page.id === 'constitution' ? (
          <ConstitutionForm act={p.act} v={v} real={!p.data.example} onCancel={() => setMode('view')} onDone={() => setMode('view')} />
        ) : page.id === 'list' ? (
          <ListPage {...p} page={page} setErr={setErr} onEdit={body ? () => setMode('edit') : undefined} />
        ) : (
          <PageBody {...p} page={page} onEdit={body ? () => setMode('edit') : undefined} onCon={canWrite ? () => setMode('con') : undefined} />
        )}
      </div>
    </div>
  );
}

/** The line under a page name in the list: the decision that changed it, or the team that keeps it. */
function listLine(v: GroupView, pg: PageView, network = false): string {
  const L = W.listLine;
  const team = v.teams.find((r) => r.id === pg.keeper);
  if (team) return L.teamKeeps(team.name);
  if (network && (pg.keeper === 'community' || pg.id === 'constitution')) {
    const d = lastDecision(v, pg);
    return d && d.body.type === 'community' ? L.networkDecision(d.no) : L.first;
  }
  if (pg.keeper === 'community') return L.community;
  if (pg.keeper !== 'group' && !v.groups.every((g) => g.id !== pg.keeper)) return L.ownGroup(v.groups.find((g) => g.id === pg.keeper)?.name ?? pg.keeper);
  const d = lastDecision(v, pg);
  return d ? L.decision(d.no) : L.first;
}

/** The words above the title of a page: who changes it and which version it is. */
function captionOf(v: GroupView, pg: PageView, network: boolean): string {
  const version = W.version(pg.versions.length);
  const size = groupSize(v);
  const who = v.name;
  if (network && (pg.keeper === 'community' || pg.id === 'constitution')) {
    const o = { needed: needed(MORE_THAN_HALF, v.groups.length), size: v.groups.length, version };
    return pg.id === 'constitution' ? W.caption.charter(o) : W.caption.network(o);
  }
  if (pg.keeper === 'group') {
    return pg.id === 'constitution'
      ? W.caption.constitution({ who, needed: needed(v.settings.constitution, size), version })
      : W.caption.group({ who, needed: needed(v.settings.rulePage, size), version });
  }
  if (pg.keeper === 'community') return W.caption.community({ name: v.name, needed: needed(MORE_THAN_HALF, v.groups.length), size: v.groups.length, version });
  const team = v.teams.find((r) => r.id === pg.keeper);
  if (team) return W.caption.team({ team: team.name, group: v.name, needed: needed(MORE_THAN_HALF, team.members.length), size: team.members.length, version });
  const g = v.groups.find((x) => x.id === pg.keeper);
  const gsize = activeMembers(v, pg.keeper).length;
  return W.caption.ownGroup({ group: g?.name ?? v.name, needed: needed(v.settings.rulePage, gsize), size: gsize, version });
}

/** The name of a decision in the history of a page. */
function decisionLabel(v: GroupView, pr: ProposalView): string {
  if (pr.body.type === 'team') {
    const id = pr.body.id;
    return W.history.teamDecision(pr.no, v.teams.find((r) => r.id === id)?.name ?? id);
  }
  if (pr.body.type === 'community') return W.history.networkDecision(pr.no);
  return W.history.decision(pr.no);
}

/** "How this page changed": the newest version first, each with the decision that made it, from the record. */
function History(p: { v: GroupView; page: PageView; all: boolean }) {
  const { v, page } = p;
  const H = W.history;
  const rows = page.versions
    .map((ver, i) => ({ ver, i, pr: v.proposals.find((x) => x.code === ver.decision) }))
    .reverse();
  const shown = p.all ? rows : rows.slice(0, 3);
  return (
    <div data-testid="pg.history">
      <div className="dk-h">{H.head}</div>
      {shown.map(({ i, pr }) => (
        <div key={i} className="dk-hist-row" data-testid="hist-item">
          <span className="dk-code">{pr ? `${pr.body.type === 'community' ? 'n' : 'd'}${pad2(pr.no)}` : `v${pad2(i + 1)}`}</span>
          <div className="dk-hist-text">{pr ? H.row({ label: decisionLabel(v, pr), title: pr.title }) : i === 0 ? H.first : H.other(i + 1)}</div>
          {pr && <div className="dk-hist-count">{pr.groups ? H.signedTowns(pr.groupsSigned ?? 0, pr.size) : H.signed(pr.count, pr.size)}</div>}
        </div>
      ))}
    </div>
  );
}

function PageBody(p: GroupScreenProps & { page: PageView; onEdit?: () => void; onCon?: () => void }) {
  const { data, page, nav } = p;
  const v = data.view;
  const network = v.community && data.kit === 'decide';
  const pre = prefixOf(page.id);
  const blocks = parsePage(page.content);
  const last = lastDecision(v, page);
  const changed = decidedRecently(last);
  // a row that the last version added is tinted for the first day after the decision
  const fresh = decidedRecently(last, 1) ? oldRows(page) : new Set(tableOf(page.content).rows.map(rowKey));
  const size = groupSize(v);
  const waiting = pageProposals(v, page).slice(0, 2);
  const isCon = page.id === 'constitution';
  const who = W.members;
  const [all, setAll] = useState(false);

  // a first text line that sits above a table is the title of the page
  const titleLine = blocks[0]?.type === 'text' && blocks[1]?.type === 'table' ? blocks[0].text : null;
  const rest = titleLine ? blocks.slice(1) : blocks;
  const heading = isCon ? (network ? W.charterTitle(v.name) : W.constitutionTitle(v.name)) : titleLine ?? page.name;
  const onlyTable = rest.length === 1 && rest[0].type === 'table' && !RULE_PAGES.includes(page.id);

  const goDecide = (pr: ProposalView) => void nav({ screen: 'group', id: v.id, tab: 'decide', select: pr.code });
  const goTeam = (pr: ProposalView) => void nav({ screen: 'group', id: v.id, tab: 'teams', select: pr.body.type === 'team' ? pr.body.id : undefined });

  return (
    <div data-testid={`pg.${page.id}`}>
      <div className="dk-caption" data-testid={`${pre}.caption`}>
        {captionOf(v, page, network)}
      </div>
      <div className="dk-title" data-testid={titleLine ? `${pre}.title` : `${pre}.heading`}>
        {heading}
      </div>
      {page.content === null ? (
        <div className="dk-box">{W.noKey}</div>
      ) : (
        <div className={'dk-box' + (onlyTable ? ' flush' : '')} data-testid={`${pre}.box`}>
          {rest.map((b, i) => {
            if (b.type === 'text') {
              const isHead = isCon && /^Article \d+\. [^.]*$/.test(b.text);
              return (
                <div key={i} className={isHead ? 'dk-art' : 'dk-line'}>
                  {b.text}
                </div>
              );
            }
            if (RULE_PAGES.includes(page.id)) return <RuleList key={i} rows={b.rows} fresh={fresh} pre={pre} />;
            return (
              <table key={i} className="table">
                <thead>
                  <tr>
                    {b.head.map((h, j) => (
                      <th key={j}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {b.rows.map((r) => (
                    <tr key={rowKey(r)} className={fresh.has(rowKey(r)) ? '' : 'on'} data-testid={`${pre}.rows-item`}>
                      {r.map((c, j) => (
                        <td key={j}>{c}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            );
          })}
        </div>
      )}

      {waiting.map((pr, i) => {
        const body = pr.body;
        const team = body.type === 'team' ? v.teams.find((r) => r.id === body.id) : undefined;
        const key = i === 0 ? `${pre}.waiting` : `${pre}.waiting${pr.no}`;
        if (isCon) {
          return (
            <div key={pr.code} className="dk-waiting dashed" style={{ fontSize: 14 }} data-testid={`con.open${pr.no}`}>
              {pr.groups ? W.waiting.constitutionNet({
                no: pr.no,
                article: changedArticle(page.content, pr.change.type === 'constitution' ? pr.change.text : undefined),
                count: pr.groupsSigned ?? 0,
                size: pr.size,
                needed: pr.needed,
              }) : W.waiting.constitution({
                no: pr.no,
                article: changedArticle(page.content, pr.change.type === 'constitution' ? pr.change.text : undefined),
                count: pr.count,
                size: pr.size,
                needed: pr.needed,
                who,
              })}{' '}
              <LinkButton onClick={() => goDecide(pr)} testId={`con.go${pr.no}`}>
                {pr.groups ? W.waiting.openNet(pr.no) : W.waiting.openDecision(pr.no)}
              </LinkButton>
            </div>
          );
        }
        return (
          <div key={pr.code} className="dk-waiting" data-testid={key}>
            <div className="small">{page.id === 'fund' ? W.waiting.fund : page.id === 'schedule' ? W.waiting.schedule : W.waiting.other}</div>
            <div style={{ fontSize: 16 }}>{waitingTitle(page, pr)}</div>
            <div style={{ fontSize: 14 }}>
              {team
                ? W.waiting.teamCount({ count: pr.count, size: pr.size, team: team.name, needed: pr.needed })
                : pr.groups
                  ? W.waiting.netCount({ count: pr.groupsSigned ?? 0, size: pr.size, needed: pr.needed })
                  : W.waiting.groupCount({ count: pr.count, size: pr.size, who })}{' '}
              {team ? (
                <LinkButton onClick={() => goTeam(pr)} testId={`${pre}.openTeam`}>
                  {W.waiting.openTeam(team.name)}
                </LinkButton>
              ) : (
                <LinkButton onClick={() => goDecide(pr)} testId={`${pre}.open${pr.no}`}>
                  {pr.groups ? W.waiting.openNet(pr.no) : W.waiting.openDecision(pr.no)}
                </LinkButton>
              )}
            </div>
          </div>
        );
      })}

      {changed && last && (
        <div className="dk-note" data-testid={`${pre}.changed`}>
          {page.id === 'fund'
            ? last.body.type === 'community'
              ? W.changed.fundNet({ no: last.no, computers: size })
              : W.changed.fund({ no: last.no, computers: size })
            : (page.id === 'schedule' ? W.changed.schedule : W.changed.page)({ label: changedLabel(v, last), computers: size })}
        </div>
      )}

      <div>
        <Actions>
          {isCon && p.onCon ? (
            <Button onClick={p.onCon} testId="con.edit">
              <Icon icon={Plus} colour="#ffffff" size={15} />
              {W.con.edit}
            </Button>
          ) : (
            p.onEdit && (
              <Button onClick={p.onEdit} testId="pg.edit">
                <Icon icon={Plus} colour="#ffffff" size={15} />
                {W.propose}
              </Button>
            )
          )}
          <Button kind="second" onClick={() => setAll(!all)} testId="pg.versions">
            <Icon icon={Clock} colour="#31333f" size={15} />
            {all ? W.fewerVersions : W.seeVersions}
          </Button>
        </Actions>
      </div>

      {isCon && p.onCon && !data.example && (
        <GroupMoves
          act={p.act}
          v={v}
          target={p.status.protocols?.find((x) => x.version === '0.2')}
          onProposed={(code) => void nav({ screen: 'group', id: v.id, tab: 'decide', select: code })}
        />
      )}

      <History v={v} page={page} all={all} />

      {isCon && (
        <div className="dk-two">
          <div data-testid="keep.rights">
            <div className="dk-h" style={{ marginTop: 0 }}>
              {W.fixed.title}
            </div>
            {(
              [
                [W.fixed.inProtocol, W.fixed.inProtocolValue],
                [W.fixed.whoChangesRule, W.fixed.whoChangesRuleValue],
                [
                  W.fixed.whoChangesPage,
                  network
                    ? W.fixed.whoChangesCharter(needed(MORE_THAN_HALF, v.groups.length), v.groups.length)
                    : W.fixed.whoChangesPageValue(needed(v.settings.constitution, size), size),
                ],
              ] as [string, string][]
            ).map(([k, val]) => (
              <div key={k} className="dk-fact">
                <div className="small">{k}</div>
                <div>{val}</div>
              </div>
            ))}
          </div>
          <div data-testid="con.settings">
            <div className="dk-h" style={{ marginTop: 0 }}>
              {W.con.settingsTitle}
            </div>
            {settingsRows(v).map(([k, val]) => (
              <div key={k} className="dk-fact-set">
                <span className="small">{k}: </span>
                {val}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function changedLabel(v: GroupView, pr: ProposalView): string {
  if (pr.body.type === 'community') return W.history.networkDecision(pr.no);
  if (pr.body.type === 'team') {
    const id = pr.body.id;
    return W.changed.teamDecision(pr.no, v.teams.find((r) => r.id === id)?.name ?? id);
  }
  return W.changed.decision(pr.no);
}

/** The second line of a waiting box: what the decision would add or change. */
function waitingTitle(page: PageView, pr: ProposalView): string {
  if (pr.change.type !== 'page') return pr.title;
  if (page.id === 'fund') {
    const now = tableOf(page.content);
    const next = tableOf(pr.change.content);
    const seen = new Set(now.rows.map(rowKey));
    const row = next.rows.filter((r) => !seen.has(rowKey(r))).pop();
    const at = (name: string) => next.head.findIndex((h) => h.toLowerCase() === name);
    const entry = at('entry');
    if (row && entry >= 0) {
      const out = row[at('paid out')] ?? '';
      const inn = row[at('paid in')] ?? '';
      if (out) return W.waiting.paidOut(row[entry], out);
      if (inn) return W.waiting.paidIn(row[entry], inn);
      return row[entry];
    }
  }
  const first = parsePage(pr.change.content)[0];
  if (page.id === 'schedule' && first?.type === 'text') return first.text;
  return pr.title;
}

function RuleList(p: { rows: string[][]; fresh: Set<string>; pre: string }) {
  return (
    <div>
      {p.rows.map((r) => (
        <div key={rowKey(r)} data-testid={`${p.pre}.rows-item`} className={'dk-sc-row' + (p.fresh.has(rowKey(r)) ? '' : ' fresh')}>
          <div style={{ fontWeight: 600 }}>{r[0]}</div>
          <div>
            <div style={{ fontSize: 16 }}>{r.length > 2 ? r.slice(1, -1).join(' ') : r[1]}</div>
            {r.length > 2 && <div className="small">{r[r.length - 1]}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}

/** The page "list" of a keep group, as in the click-through of Scam List Central. */
function ListPage(p: GroupScreenProps & { page: PageView; setErr: (e: string | null) => void; onEdit?: () => void }) {
  const { data, page, nav, act, setErr } = p;
  const v = data.view;
  const me = data.myId;
  const mine = myGroupId(v, me);
  const { rows } = tableOf(page.content);
  const last = lastDecision(v, page);
  const fresh = decidedRecently(last, 1) ? oldRows(page) : new Set(rows.map(rowKey));
  const size = activeMembers(v, mine).length;
  const waiting = v.proposals.find((x) => x.status === 'open' && x.body.type === 'group' && x.body.id === mine && x.change.type === 'page' && x.change.page === 'list');
  const community = openOrLast(v.proposals.filter((x) => x.body.type === 'community' && x.change.type !== 'object'));
  const signedLast = !!last && !!me && last.signers.includes(me);
  const listed = !waiting && !!last && decidedRecently(last) && signedLast;
  const [all, setAll] = useState(false);

  const sign = async () => {
    const res = await signBoth(act, v, me);
    setErr(res && !res.ok ? res.error ?? 'refused' : null);
  };

  const plain = parsePage(page.content).find((b) => b.type === 'text');
  // A real group (no example) shows every plain line of the page in order, above the rows of its table.
  const lines = parsePage(page.content).flatMap((b) => (b.type === 'text' ? [b.text] : []));
  return (
    <div data-testid="pg.list">
      <div className="dk-caption">
        {W.caption.ownGroup({ group: v.name, needed: needed(v.settings.rulePage, size), size, version: '' })}
        <span data-testid="sc.version">{W.version(page.versions.length)}</span>
      </div>
      <div className="dk-title">{W.list.heading}</div>
      <div className="dk-box" style={{ padding: '6px 12px' }}>
        {data.example && rows.length === 0 && <div className="dk-line">{plain && plain.type === 'text' ? plain.text : W.list.none}</div>}
        {!data.example && lines.length === 0 && rows.length === 0 && <div className="dk-line" data-testid="sc.none">{W.list.none}</div>}
        {!data.example &&
          lines.map((line, i) => (
            <div key={i} className="dk-line" data-testid="sc.lines-item">
              {line}
            </div>
          ))}
        {rows.map((r) => {
          const meta = r[2] ?? '';
          const off = /^taken off/i.test(meta);
          return (
            <div key={rowKey(r)} data-testid="sc.rows-item" className={'dk-sc-row' + (fresh.has(rowKey(r)) ? '' : ' fresh')} style={{ lineHeight: 1.5 }}>
              <div style={{ fontWeight: 600 }}>{r[0]}</div>
              <div>
                <div style={{ fontSize: 16 }}>
                  {r[1]}
                  {off && <span className="dk-tag">{W.list.takenOff}</span>}
                </div>
                <div className="small">{off ? meta.replace(/\s*taken off$/i, '') : meta}</div>
              </div>
            </div>
          );
        })}
      </div>
      {waiting && (
        <div className="dk-waiting" data-testid="sc.waiting">
          <div className="small">{W.list.waiting}</div>
          <div style={{ fontSize: 16 }}>{waiting.title}</div>
          <div style={{ fontSize: 14 }}>
            {W.list.count({ count: waiting.count, size: waiting.size, needed: waiting.needed, mine: !!me && waiting.signers.includes(me) })}
          </div>
          <div style={{ marginTop: 12 }}>
            <Button onClick={() => void sign()} testId="sc.sign">
              {W.list.sign}
            </Button>
          </div>
        </div>
      )}
      {listed && last && (
        <div className="dk-note" data-testid="sc.listed">
          {W.list.listed({ count: last.count, size: last.size, groups: community ? community.groupsSigned ?? 0 : null, groupSize: community?.size ?? 0 })}{' '}
          {v.community && (
            <LinkButton onClick={() => void nav({ screen: 'group', id: v.id, tab: 'community' })} testId="sc.openNetwork">
              {W.list.openNetwork}
            </LinkButton>
          )}
        </div>
      )}
      <div>
        <Actions>
          {p.onEdit && (
            <Button onClick={p.onEdit} testId="pg.edit">
              <Icon icon={Plus} colour="#ffffff" size={15} />
              {W.propose}
            </Button>
          )}
          <Button kind="second" onClick={() => setAll(!all)} testId="pg.versions">
            <Icon icon={Clock} colour="#31333f" size={15} />
            {all ? W.fewerVersions : W.seeVersions}
          </Button>
        </Actions>
      </div>
      <History v={v} page={page} all={all} />
    </div>
  );
}
