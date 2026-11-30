// Helper (board 13). The helper is off by default. It is on only while a decision of the group has opened pages to it.
// Turning it on is a proposal that changes the constitution (settings.helperPages), so no field was added to protocol0.
import { useState } from 'react';
import { Bot, Check, FileText, Plus, X } from 'lucide-react';
import type { GroupView, ProposalView } from 'protocol0';
import type { GroupScreenProps } from '../../renderer/types';
import { api } from '../../renderer/api';
import { Button } from '../../parts';
import { Icon, ICON_COLOUR } from '../../shell/icons';
import { words } from '../../words/en';
import { groupSize, needed } from '../d-keep/util';
import './record.css';

const w = words.record;
const MORE_THAN_HALF_T = { kind: 'more-than' as const, num: 1, den: 2 };

/** Group decisions: not objections, not team or community decisions. */
function groupDecisions(v: GroupView): ProposalView[] {
  return v.proposals.filter((p) => p.body.type === 'group' && p.change.type !== 'object');
}

/** The helper is on only when a decision opened at least 1 page to it. */
export function helperIsOn(v: GroupView): boolean {
  return v.pages.some((pg) => pg.openToHelper);
}

/** The pages that turning the helper on opens: the rules and the schedule when the group has them, else the rules, else the first page. */
export function pagesToOpen(v: GroupView): string[] {
  // A network opens its own rules (netrules), not the rule book that its first town keeps.
  const rules = v.pages.some((pg) => pg.id === 'netrules') ? 'netrules' : 'rules';
  const want = [rules, 'schedule'].filter((id) => v.pages.some((pg) => pg.id === id));
  if (want.length) return want;
  const other = v.pages.find((pg) => pg.id !== 'constitution');
  return other ? [other.id] : [];
}

/** An open proposal that would turn the helper on. */
function turnOnProposal(v: GroupView): ProposalView | undefined {
  return v.proposals.find((p) => p.status === 'open' && p.change.type === 'constitution' && (p.change.settings?.helperPages?.length ?? 0) > 0);
}

/** The decision that opened a page to the helper, if the record holds it. */
function openedBy(v: GroupView, pageId: string): ProposalView | undefined {
  const hits = v.proposals.filter((p) => p.status === 'decided' && p.change.type === 'constitution' && p.change.settings?.helperPages?.includes(pageId));
  return hits[hits.length - 1];
}

const list = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);

interface Ask {
  id: 'hp.ask1' | 'hp.ask2' | 'hp.ask3';
  label: string;
}

function helperAsks(p: GroupScreenProps): { asks: Ask[]; sign: ProposalView | null } {
  const v = p.data.view;
  const decisions = groupDecisions(v).sort((a, b) => a.no - b.no);
  const open = decisions.filter((d) => d.status === 'open');
  const newestOpen = open[open.length - 1] ?? decisions[decisions.length - 1];
  const newest = decisions[decisions.length - 1];
  const threads = v.subchats.filter((s) => s.id !== 'helper' && !s.team);
  const thread = threads[threads.length - 1];
  let first = newestOpen;
  let third = newest;
  let sign = newestOpen ?? null;
  let threadName = thread?.name;
  let net = false;
  if (p.data.example === 'flood') {
    // Flood Relief Network: the helper is asked about network decisions 9 and 11, and tries to sign network decision 9.
    const nets = v.proposals.filter((d) => d.body.type === 'community' && d.change.type !== 'object');
    const by = (no: number) => nets.find((d) => d.no === no);
    first = by(9) ?? first;
    third = by(11) ?? third;
    sign = by(9) ?? sign;
    threadName = w.floodThread;
    net = true;
  }
  const asks: Ask[] = [];
  if (first) asks.push({ id: 'hp.ask1', label: net ? w.ask.changeNet(first.no) : w.ask.change(first.no) });
  if (threadName) asks.push({ id: 'hp.ask2', label: w.ask.thread(threadName) });
  if (third) asks.push({ id: 'hp.ask3', label: net ? w.ask.needsNet(third.no) : w.ask.needs(third.no) });
  return { asks, sign };
}

export function Helper(p: GroupScreenProps) {
  const { data, nav, act } = p;
  const v = data.view;
  const on = helperIsOn(v);
  const network = v.community && data.kit === 'decide';
  const who = w.who.group;
  const size = groupSize(v);
  const needs = needed(v.settings.constitution, size);
  const waiting = turnOnProposal(v);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { asks, sign } = helperAsks(p);
  const [answer, setAnswer] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [signing, setSigning] = useState(false);
  const [signed, setSigned] = useState<{ refused: boolean; copies: number; refusedBy: number; reason: string } | null>(null);

  const open = v.pages.filter((pg) => pg.openToHelper);
  const planned = pagesToOpen(v).map((id) => v.pages.find((pg) => pg.id === id)!).filter(Boolean);
  const shown = on ? open : planned;
  // In a network, a page kept by 1 town (the rule book of the first town) is that town's, so it is left out here as in Keep.
  const closed = v.pages.filter((pg) => pg.id !== 'constitution' && !shown.some((x) => x.id === pg.id) && !(network && pg.keeper === 'group'));
  closed.sort((a, b) => (a.id === 'fund' ? -1 : b.id === 'fund' ? 1 : 0));
  const closedNames = closed.slice(0, 2).map((x) => x.name);
  const more = closed.length - closedNames.length;
  const closedList = list(more > 0 ? [...closedNames, `${more} other pages`] : closedNames);

  const turnOn = async () => {
    setBusy(true);
    try {
      const res = await act({
        type: 'propose',
        change: { type: 'constitution', settings: { helperPages: pagesToOpen(v) } },
        title: w.helperProposeTitle,
        body: v.community ? { type: 'community' } : { type: 'group', id: v.groups[0]?.id },
      });
      setErr(res.ok ? null : res.error ?? 'refused');
    } finally {
      setBusy(false);
    }
  };
  const ask = async (q: string) => {
    setAsking(true);
    try {
      const a = await api.invoke('ask', v.id, q);
      setAnswer(a.answer);
    } finally {
      setAsking(false);
    }
  };
  const trySign = async () => {
    if (!sign) return;
    setSigning(true);
    try {
      setSigned(await api.invoke('helperTrySign', v.id, sign.code));
    } finally {
      setSigning(false);
    }
  };

  const decisionOf = open.length ? openedBy(v, open[0].id) : undefined;
  const canWrite = v.canWrite && !!data.myId && planned.length > 0;

  const can: [string, boolean][] = [
    [w.can.read, true],
    [w.can.sum, true],
    [w.can.draft, true],
    [w.can.sign, false],
    [w.can.readClosed, false],
  ];

  return (
    <div data-testid="screen-helper" className="er er-helper">
      <div className="er-hmain">
        <div className="er-hcard" data-testid="hp.card" data-on={on ? 'yes' : 'no'}>
          <div className="er-hicon">
            <Icon icon={Bot} colour={ICON_COLOUR.helper} size={22} />
          </div>
          <div className="er-hcard-text">
            <div className="er-hcard-title" data-testid="hp.title">
              {on ? w.helperHeadOn(v.name) : w.helperHeadOff(v.name)}
            </div>
            <div data-testid="hp.lead">
              {on
                ? decisionOf?.groups
                  ? w.helperOnLineNet({ no: decisionOf.no, pages: open.length })
                  : w.helperOnLine({ no: decisionOf ? decisionOf.no : null, pages: open.length })
                : waiting
                  ? waiting.groups
                    ? w.helperWaitingNet({ no: waiting.no, signed: waiting.groupsSigned ?? 0, size: waiting.size, needed: waiting.needed })
                    : w.helperWaiting({ no: waiting.no, count: waiting.count, size: waiting.size, needed: waiting.needed })
                  : network
                    ? w.helperTurnOnNet(needed(MORE_THAN_HALF_T, v.groups.length), v.groups.length)
                    : w.helperTurnOn(needs, who)}
            </div>
          </div>
          {!on && !waiting && canWrite && (
            <Button onClick={() => void turnOn()} disabled={busy} testId="hp.turnOn">
              <Icon icon={Plus} colour="#ffffff" size={15} />
              {w.helperPropose}
            </Button>
          )}
          {!on && waiting && (
            <Button kind="second" onClick={() => void nav({ screen: 'group', id: v.id, tab: 'decide', select: waiting.code })} testId="hp.openDecision">
              {w.helperOpenDecision(waiting.no)}
            </Button>
          )}
        </div>
        {err && (
          <div className="refused-box" style={{ marginTop: 10 }} data-testid="hp.error">
            {words.shell.error(err)}
          </div>
        )}

        <div className="heading" style={{ margin: '22px 0 4px' }}>
          {w.canHead}
        </div>
        <div data-testid="hp.can">
          {can.map(([t, yes]) => (
            <div key={t} className="er-can" data-yes={yes ? 'yes' : 'no'}>
              <Icon icon={yes ? Check : X} colour={yes ? '#1b32d1' : '#31333f'} />
              <span>{t}</span>
            </div>
          ))}
        </div>
        <div className="small" style={{ marginTop: 14 }}>
          {w.keyLine}
        </div>

        {on && (
          <div className="er-hask" data-testid="hp.useBox">
            <div className="heading" style={{ marginBottom: 6 }}>
              {w.askHead}
            </div>
            <div className="er-hbtns">
              {asks.map((a) => (
                <Button key={a.id} kind="second" small disabled={asking} onClick={() => void ask(a.label)} testId={a.id}>
                  {a.label}
                </Button>
              ))}
            </div>
            {asking && <div className="small">{w.askWaiting}</div>}
            {answer && !asking && (
              <div className="helper-post" style={{ marginTop: 8 }} data-testid="hp.answered">
                <span data-testid="hp.answer">{answer}</span>
              </div>
            )}
            <div className="small" style={{ marginTop: 6 }}>
              {w.noModel}
            </div>
            <div className="heading" style={{ margin: '16px 0 6px' }}>
              {w.tryHead}
            </div>
            {sign ? (
              <div className="er-hbtns">
                <Button kind="second" small disabled={signing} onClick={() => void trySign()} testId="hp.trySign">
                  {w.trySign(sign.no)}
                </Button>
              </div>
            ) : (
              <div className="small">{w.trySkipped}</div>
            )}
            {signing && <div className="small">{w.tryWaiting}</div>}
            {signed && !signing && (
              <div className="refused-box" style={{ marginTop: 8 }} data-testid="hp.refused">
                {signed.refused ? w.helperRefused(signed.refusedBy, signed.copies) : w.helperNotRefused(signed.refusedBy, signed.copies)}
                {signed.reason && <div className="small">{w.helperReason(signed.reason)}</div>}
              </div>
            )}
          </div>
        )}
      </div>

      <aside className="er-hside" data-testid="hp.pagesBox">
        <div className="heading" style={{ marginBottom: 10 }}>
          {on ? w.pagesOpenHead : w.pagesWouldHead}
        </div>
        <div data-testid="hp.pages">
          {shown.length === 0 && <div className="small">{w.pagesNone}</div>}
          {shown.map((pg) => (
            <div key={pg.id} className="er-hpage" data-testid="hp.pages-item" data-open={on ? 'yes' : 'no'}>
              <Icon icon={FileText} colour={ICON_COLOUR.keep} />
              <span>{pg.name}</span>
            </div>
          ))}
        </div>
        {closed.length > 0 && (
          <div className="small" style={{ marginTop: 10 }} data-testid="hp.closed">
            {w.pagesClosed(closedList, closed.length)}
          </div>
        )}
      </aside>
    </div>
  );
}
