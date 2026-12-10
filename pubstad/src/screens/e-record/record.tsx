// Record (board 6): the newest entries, "Try to break this group" and "Export study counts".
import { useEffect, useRef, useState } from 'react';
import { Download, Laptop, Shield, X } from 'lucide-react';
import type { EntryView, GroupView, ProposalView } from 'protocol0';
import type { GroupScreenProps } from '../../renderer/types';
import type { AttackName, AttackOutcome } from '../../shared/api';
import { api } from '../../renderer/api';
import { Table, Code, fmt } from '../../parts';
import { Icon } from '../../shell/icons';
import { MemberTile } from '../../shell/Mark';
import { words } from '../../words/en';

import './record.css';

const w = words.record;
const ws = words.study;
const num = words.shell.num;

// ----- what an entry is, worked out from the record

/** Group decisions: not objections, not team or community decisions. */
function groupDecisions(v: GroupView): ProposalView[] {
  return v.proposals.filter((p) => p.body.type === 'group' && p.change.type !== 'object');
}

/** "decision 31", "decision 12 of the Water pump team" or "network decision 4". */
function decisionName(v: GroupView, p: ProposalView): string {
  if (p.body.type === 'team') {
    const id = p.body.id;
    return w.teamDecision(p.no, v.teams.find((r) => r.id === id)?.name ?? id);
  }
  if (p.body.type === 'community') return w.networkDecision(p.no);
  return w.decision(p.no);
}

/** The words for what a proposal is about, as in "Signature on decision 31". Objections point to what they object to. */
function proposalName(v: GroupView, p: ProposalView): { name: string; objection: boolean } {
  if (p.change.type === 'object') {
    const target = v.proposals.find((x) => x.code === (p.change as { target: string }).target);
    return { name: target ? decisionName(v, target) : w.decision(p.no), objection: true };
  }
  return { name: decisionName(v, p), objection: false };
}

function pageName(v: GroupView, id: string): string {
  return v.pages.find((x) => x.id === id)?.name ?? id;
}

/** Entry code to the proposal that took effect at it. */
function effectAt(v: GroupView): Map<string, ProposalView> {
  const m = new Map<string, ProposalView>();
  for (const p of v.proposals) if (p.decidedBy && p.change.type !== 'object') m.set(p.decidedBy, p);
  return m;
}

/** Which proposal each signature entry names, read from the record (the entry's `about`). */
function signatureTargets(v: GroupView): Map<string, ProposalView> {
  const out = new Map<string, ProposalView>();
  const byCode = new Map(v.proposals.map((p) => [p.code, p]));
  for (const e of v.entries) {
    if (e.kind !== 'signature' || !e.about) continue;
    const p = byCode.get(e.about);
    if (p) out.set(e.code, p);
  }
  return out;
}

function describe(v: GroupView, e: EntryView, effect: Map<string, ProposalView>, targets: Map<string, ProposalView>): string {
  const took = effect.get(e.code);
  if (took) {
    const c = took.change;
    if (c.type === 'page') return w.pageChanged(pageName(v, c.page));
    if (c.type === 'constitution') return w.constitutionChanged;
    if (c.type === 'member.add' || c.type === 'member.remove') return w.membersChanged;
  }
  const own = v.proposals.find((p) => p.code === e.code);
  if (own) {
    const { name, objection } = proposalName(v, own);
    return objection ? w.objectionTo(name) : w.proposalFor(name);
  }
  if (e.kind === 'signature') {
    const t = targets.get(e.code);
    if (t) {
      const { name, objection } = proposalName(v, t);
      return w.signatureOn(objection ? w.objectionTo(name).toLowerCase() : name);
    }
  }
  if (took) return w.tookEffect(decisionName(v, took));
  return w.kinds[e.kind] ?? e.kind;
}

interface Row {
  e: EntryView;
  no: string;
  what: string;
  by: string;
  code: string;
  prev: string;
  mine: boolean;
  /** The reason in plain words when this copy refused the entry. */
  refused: string | null;
}

function newestRows(v: GroupView, myId: string | null, count: number): Row[] {
  const me = v.members.find((m) => m.id === myId)?.name;
  const effect = effectAt(v);
  const targets = signatureTargets(v);
  const why = new Map(v.refused.map((r) => [r.code, r.reason]));
  return v.entries
    .slice(-count)
    .reverse()
    .map((e) => {
      const mine = !!me && e.by === me;
      return {
        e,
        no: num(e.number),
        what: describe(v, e, effect, targets),
        by: mine ? w.you : e.by,
        code: fmt.short(e.code),
        prev: e.prev[0] ? fmt.short(e.prev[0]) : '',
        mine,
        refused: !e.accepted || why.has(e.code) ? w.refusedWhy(e.reason ?? why.get(e.code) ?? '') : null,
      };
    });
}

// ----- Record

/** The number of attack tests in protocol0 (docs/TESTS.md lists them). */
const PROTOCOL_TESTS = 15;

export function Record(p: GroupScreenProps) {
  const [tab, setTab] = useState<'newest' | 'tests'>(p.route.select === 'tests' ? 'tests' : 'newest');
  const [study, setStudy] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => {
    if (p.route.select === 'tests') setTab('tests');
  }, [p.route.select]);

  const exportCounts = async () => {
    try {
      const r = await api.invoke('exportStudyCounts', p.data.view.id);
      setStudy({ ok: true, text: ws.saved(r.path) });
    } catch (e) {
      setStudy({ ok: false, text: ws.failed(e instanceof Error ? e.message : 'unknown') });
    }
  };

  return (
    <div data-testid="screen-record" className="er">
      <div className="er-tools">
        <div className="er-head" data-testid="rv.head">
          {w.head(p.data.view.entries.length)}
        </div>
        <button type="button" className="btn second small er-export" onClick={() => void exportCounts()} data-testid="study.export">
          <Icon icon={Download} colour="#31333f" size={15} />
          {ws.button}
        </button>
        <div className="er-seg" role="tablist">
          {(['newest', 'tests'] as const).map((id) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} className={'er-seg-btn' + (tab === id ? ' on' : '')} onClick={() => setTab(id)} data-testid={`rv.${id}`}>
              {w.tabs[id]}
            </button>
          ))}
        </div>
      </div>
      {study && (
        <div className={study.ok ? 'er-saved' : 'refused-box'} data-testid="study.saved" style={{ marginBottom: 14 }}>
          {study.text} {study.ok && ws.lead}
        </div>
      )}
      {tab === 'newest' ? <Newest {...p} /> : <Tests {...p} />}
    </div>
  );
}

function Newest(p: GroupScreenProps) {
  const { view, myId } = p.data;
  const rows = newestRows(view, myId, 7);
  const chain = newestRows(view, myId, 5).reverse();
  const refused = view.refused.length;
  // The tint of the user's rows sits in the cell, so it fills the row.
  const cell = (r: Row, x: React.ReactNode) => (
    <div
      style={
        r.refused
          ? { margin: '0 -10px', padding: '6px 10px', minHeight: 41, lineHeight: '20px', background: 'var(--refused)' }
          : { margin: '0 -10px', padding: '0 10px', height: 41, lineHeight: '41px', background: r.mine ? 'var(--red-tint)' : undefined }
      }
    >
      {x}
    </div>
  );
  // A refused entry carries a mark and its reason under what it is.
  const what = (r: Row) =>
    r.refused ? (
      <>
        <span className="er-mark" data-testid="entries-refused">{w.refusedMark}</span> {r.what}
        <div className="er-why" data-testid="entries-why">{r.refused}</div>
      </>
    ) : (
      r.what
    );
  return (
    <div className="col" style={{ gap: 14 }} data-testid="rv.newestBox">
      {rows.length === 0 ? (
        <div className="small">{w.noEntries}</div>
      ) : (
        <>
          <div className="er-chain" data-testid="chain">
            {chain.map((c, i) => (
              <div key={c.e.code} className="er-chain-cell">
                <div className={'er-chain-item' + (i === chain.length - 1 ? ' last' : '') + (c.refused ? ' refused' : '')} data-testid="chain-item" data-refused={c.refused ? 'yes' : 'no'}>
                  {c.refused && <span className="er-mark" data-testid="chain-refused">{w.refusedMark}</span>}
                  <div>{c.what}</div>
                  <div className="mono er-chain-code">{c.code}</div>
                  {c.refused && <div className="er-why" data-testid="chain-why">{c.refused}</div>}
                </div>
                {i < chain.length - 1 && <div className="er-chain-link" />}
              </div>
            ))}
          </div>
          <Table
            testId="entries"
            columns={[
              { head: w.columns.no, width: 80, cell: (r: Row) => cell(r, r.no) },
              { head: w.columns.what, cell: (r: Row) => cell(r, what(r)) },
              { head: w.columns.by, width: 160, cell: (r: Row) => cell(r, r.by) },
              { head: w.columns.code, width: 110, cell: (r: Row) => cell(r, <Code>{r.code}</Code>) },
              { head: w.columns.builds, width: 120, cell: (r: Row) => cell(r, <Code>{r.prev}</Code>) },
            ]}
            rows={rows}
            rowKey={(r) => r.e.code}
            rowTestId="entries-item"
            rowProps={(r) => ({ 'data-no': String(r.e.number), 'data-mine': r.mine ? 'yes' : 'no', 'data-refused': r.refused ? 'yes' : 'no' })}
          />
        </>
      )}
      <div>
        <div className="heading">{w.checksHead}</div>
        <div className="text" data-testid="rv.checked">
          {w.checked(view.entries.length, refused)}
        </div>
        <div className="small">{w.codesLine}</div>
      </div>
    </div>
  );
}

// ----- Try to break this group

const ORDER: AttackName[] = ['old', 'one', 'removed', 'maker'];

function match(line: string | undefined, re: RegExp): RegExpExecArray | null {
  return line ? re.exec(line) : null;
}

/** A plain summary of 1 test, with the numbers of the outcome and of the record. */
function testText(v: GroupView, o: AttackOutcome): string {
  const by = o.refusedBy;
  const of = o.copies;
  if (o.copies === 0) return o.lines[0]?.did ?? w.cannotRun;
  if (o.which === 'old') {
    const m = match(o.lines[0]?.did, /entry number (\d+) with code ([0-9a-f]+)/i);
    return w.oldText({ entry: m ? num(Number(m[1])) : null, code: m ? m[2] : null, by, of });
  }
  if (o.which === 'one') {
    const pages = groupDecisions(v).filter((x) => x.change.type === 'page');
    const rule = pages.find((x) => x.change.type === 'page' && x.change.page === 'rules') ?? pages[pages.length - 1];
    return w.oneText({ needed: rule ? rule.needed : null, by, of });
  }
  if (o.which === 'removed') {
    const m = match(o.lines[0]?.did, /Refused (\d+) entr(?:y|ies) signed with the key of (.+?):/);
    const name = m ? m[2] : null;
    const gone = name ? v.members.find((x) => x.name === name && x.status === 'removed') : undefined;
    const d = gone ? v.proposals.find((x) => x.change.type === 'member.remove' && x.change.member === gone.id && x.status === 'decided') : undefined;
    return w.removedText({ name, decision: d ? w.decision(d.no) : null, entries: m ? Number(m[1]) : null, by, of });
  }
  if (o.which === 'maker') return w.makerText({ by, of });
  return w.otherText({ by, of });
}

/** The line of a copy without its first word "Refused", which the badge says. */
function didWords(did: string): string {
  const t = did.replace(/^Refused\s+/, '');
  return t.charAt(0).toUpperCase() + t.slice(1);
}

const isComputer = (name: string) => /^(A new computer|Your copy|This computer)/.test(name);

function Tests(p: GroupScreenProps) {
  const { view } = p.data;
  const [which, setWhich] = useState<AttackName | null>(null);
  const [result, setResult] = useState<AttackOutcome | null>(null);
  const [busy, setBusy] = useState<AttackName | null>(null);
  const alive = useRef(true);
  useEffect(() => () => void (alive.current = false), []);

  const run = async (k: AttackName) => {
    p.mark('tested');
    setWhich(k);
    setBusy(k);
    try {
      const o = await api.invoke('attack', p.data.view.id, k);
      if (alive.current) setResult(o);
    } finally {
      if (alive.current) setBusy(null);
    }
  };

  return (
    <div className="er-tests" data-testid="rv.testsBox">
      <div className="er-pick">
        <div className="heading" style={{ marginBottom: 2 }}>
          {w.testsHead}
        </div>
        <div className="small" style={{ marginBottom: 6 }}>
          {w.testsLead}
        </div>
        {ORDER.map((k) => (
          <button key={k} type="button" className={'er-attack' + (which === k ? ' on' : '')} onClick={() => void run(k)} disabled={busy !== null} data-testid={`tests.${k}`}>
            <Icon icon={Shield} colour={which === k ? '#d92d2d' : '#5a5d6a'} />
            <span>{w.testButtons[k]}</span>
          </button>
        ))}
      </div>
      <div className="er-result">
        {busy ? (
          <div className="note" data-testid="test.waiting">
            {w.waiting}
          </div>
        ) : result ? (
          <div data-testid="test.shown">
            <div className="er-banner">
              <div className="er-banner-icon">
                <Icon icon={Shield} colour="#31333f" size={20} />
              </div>
              <div className="er-banner-text">
                <div className="er-banner-title" data-testid="test.refusedBy">
                  {w.refusedBy(result.refusedBy, result.copies)}
                </div>
                <div data-testid="test.text">{testText(view, result)}</div>
              </div>
            </div>
            <div className="heading" style={{ margin: '14px 0 4px' }}>
              {w.whatCopiesDid}
            </div>
            <div data-testid="test.lines">
              {result.lines.map((l, i) => {
                const refused = l.did.startsWith('Refused');
                return (
                  <div key={i} className="er-copy" data-testid="test.lines-item">
                    {isComputer(l.copy) ? (
                      <div className="er-laptop">
                        <Icon icon={Laptop} colour="#31333f" />
                      </div>
                    ) : (
                      <MemberTile name={l.copy} code={l.copy} size={32} />
                    )}
                    <div className="er-copy-text">
                      <div className="er-copy-name">{l.copy}</div>
                      <div className="small">{didWords(l.did)}</div>
                    </div>
                    <span className={'er-badge' + (refused ? '' : ' no')}>
                      <Icon icon={X} colour="#31333f" size={13} />
                      {refused ? w.refused : w.notRefused}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="note" data-testid="test.none">
            {w.none}
          </div>
        )}
        <div className="small" style={{ marginTop: 14 }}>
          {w.protocolTestsLead(PROTOCOL_TESTS)} <Code>{w.protocolTestsCommand}</Code>
        </div>
      </div>
    </div>
  );
}
