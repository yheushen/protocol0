// The forms of Keep and Teams: a new version of a page, a new page, a change of the constitution, a new team.
import { useState } from 'react';
import type { BodyRef, GroupView, PageView, Settings, Threshold } from 'protocol0';
import type { Action, ActResult } from '../../shared/api';
import { constitutionText, words } from '../../words/en';
import { Button } from '../../parts';
import { MORE_THAN_HALF, activeMembers, groupSize, myGroupId, needed } from './util';

type Act = (a: Action) => Promise<ActResult>;

const randomLetters = () =>
  Array.from({ length: 4 }, () => 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]).join('');
const slug = (name: string, fallback: string) =>
  (name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || fallback) + '-' + randomLetters();

/** Runs a proposal. On ok the form closes; on error the words of the refusal show in the form. */
function useProposal(act: Act, onDone: () => void) {
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const run = async (a: Action) => {
    setBusy(true);
    try {
      const res = await act(a);
      if (res.ok) onDone();
      else setErr(res.error ?? 'refused');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'refused');
    } finally {
      setBusy(false);
    }
  };
  return { err, busy, run, setErr };
}

function ErrorBox(p: { err: string | null; testId: string }) {
  if (!p.err) return null;
  return (
    <div className="refused-box" style={{ margin: '10px 0' }} data-testid={p.testId}>
      {words.shell.error(p.err)}
    </div>
  );
}

/** Who may change a page, and by which body. Null when the user's body does not keep the page. */
export function bodyFor(v: GroupView, page: PageView, me: string | null): BodyRef | null {
  if (!v.canWrite || !me) return null;
  const mine = myGroupId(v, me);
  if (!mine) return null;
  if (page.id === 'constitution') return null;
  if (page.keeper === 'community') return v.community ? { type: 'community' } : null;
  if (page.keeper === 'group') return { type: 'group', id: v.groups[0]?.id ?? mine };
  const team = v.teams.find((r) => r.id === page.keeper);
  if (team) return team.members.includes(me) && team.powers.includes('keep-pages') ? { type: 'team', id: team.id } : null;
  return page.keeper === mine ? { type: 'group', id: mine } : null;
}

export function EditPageForm(p: { act: Act; page: PageView; body: BodyRef; onDone: () => void; onCancel: () => void }) {
  const W = words.keep.edit;
  const [text, setText] = useState(p.page.content ?? '');
  const { err, busy, run } = useProposal(p.act, p.onDone);
  return (
    <div data-testid="pg.form">
      <h2 className="heading-open">{W.heading(p.page.name)}</h2>
      <div className="small" style={{ marginBottom: 8 }}>
        {W.note}
      </div>
      <textarea className="field" style={{ height: 300, resize: 'none', fontFamily: 'inherit' }} value={text} onChange={(e) => setText(e.target.value)} data-testid="pg.content" />
      <ErrorBox err={err} testId="pg.error" />
      <div className="dk-actions" style={{ marginTop: 12 }}>
        <Button
          testId="pg.propose"
          disabled={busy}
          onClick={() => void run({ type: 'propose', change: { type: 'page', page: p.page.id, content: text }, title: W.title(p.page.name), body: p.body })}
        >
          {W.propose}
        </Button>
        <Button kind="second" onClick={p.onCancel} testId="pg.cancel">
          {W.cancel}
        </Button>
      </div>
    </div>
  );
}

export function AddPageForm(p: { act: Act; v: GroupView; onDone: (id: string) => void; onCancel: () => void }) {
  const W = words.keep.add;
  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const go = async () => {
    const trimmed = name.trim();
    if (!trimmed) return setErr(W.needName);
    const page = slug(trimmed, 'page');
    const mine = myGroupId(p.v, p.v.me.id);
    setBusy(true);
    const res = await p.act({
      type: 'propose',
      change: { type: 'page', page, name: trimmed, content },
      title: W.title(trimmed),
      body: { type: 'group', id: p.v.community ? mine : p.v.groups[0]?.id ?? mine },
    });
    setBusy(false);
    if (res.ok) p.onDone(page);
    else setErr(res.error ?? 'refused');
  };
  return (
    <div data-testid="pg.addForm">
      <h2 className="heading-open">{W.heading}</h2>
      <label className="col" style={{ gap: 4, marginBottom: 10 }}>
        <span className="small">{W.name}</span>
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} data-testid="pg.newName" />
      </label>
      <label className="col" style={{ gap: 4 }}>
        <span className="small">{W.content}</span>
        <textarea className="field" style={{ height: 240, resize: 'none', fontFamily: 'inherit' }} value={content} onChange={(e) => setContent(e.target.value)} data-testid="pg.newContent" />
      </label>
      <ErrorBox err={err} testId="pg.error" />
      <div className="dk-actions" style={{ marginTop: 12 }}>
        <Button testId="pg.addPropose" disabled={busy} onClick={() => void go()}>
          {W.propose}
        </Button>
        <Button kind="second" onClick={p.onCancel} testId="pg.addCancel">
          {words.keep.edit.cancel}
        </Button>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------- the constitution

type Choice = 'half' | 'two' | 'all' | 'custom';
const THRESHOLDS: Record<Exclude<Choice, 'custom'>, Threshold> = {
  half: MORE_THAN_HALF,
  two: { kind: 'at-least', num: 2, den: 3 },
  all: { kind: 'at-least', num: 1, den: 1 },
};
const choiceOf = (t: Threshold): Choice => {
  for (const k of ['half', 'two', 'all'] as const) {
    const x = THRESHOLDS[k];
    if (x.kind === t.kind && x.num === t.num && x.den === t.den) return k;
  }
  return 'custom';
};
const NUMBER_KEYS = ['rulePage', 'constitution', 'memberList', 'hidePost'] as const;

/** A threshold in words: "More than half", "2 of every 3", "Everyone". */
export function thresholdWords(t: Threshold): string {
  const c = choiceOf(t);
  return c === 'custom' ? words.keep.con.custom(t.num, t.den) : words.keep.con.choice[c];
}

/** The settings of the group, counted from the record, shown on the constitution page. */
export function settingsRows(v: GroupView): [string, string][] {
  const W = words.keep.con;
  const size = groupSize(v);
  const s = v.settings;
  const pageName = (id: string) => v.pages.find((x) => x.id === id)?.name ?? id;
  return [
    // In a community the constitution changes only by a decision of more than half of the groups (protocol0).
    ...NUMBER_KEYS.map((k): [string, string] =>
      k === 'constitution' && v.community
        ? [W[k], (v.meta.kit === 'decide' ? W.townsNumber : W.groupsNumber)(Math.floor(v.groups.length / 2) + 1, v.groups.length)]
        : [W[k], W.number(thresholdWords(s[k]), needed(s[k], size), size)],
    ),
    [W.lifetime, W.days(s.proposalDays)],
    [W.relays, s.relays.length ? s.relays.join(', ') : W.noRelays],
    [W.runs, W.runsLine(s.protocol.version, s.protocol.code)],
    [W.helperPages, s.helperPages.length ? s.helperPages.map(pageName).join(', ') : W.noHelperPages],
  ];
}

export function ConstitutionForm(p: { act: Act; v: GroupView; real: boolean; onDone: () => void; onCancel: () => void }) {
  const W = words.keep.con;
  const s = p.v.settings;
  const [picks, setPicks] = useState<Record<string, Choice>>(() => Object.fromEntries(NUMBER_KEYS.map((k) => [k, choiceOf(s[k])])));
  const [relays, setRelays] = useState(s.relays.join(', '));
  const [version, setVersion] = useState(s.protocol.version);
  const [code, setCode] = useState(s.protocol.code);
  const { err, busy, run, setErr } = useProposal(p.act, p.onDone);

  const go = () => {
    const settings: Partial<Settings> = {};
    for (const k of NUMBER_KEYS) {
      if (picks[k] !== choiceOf(s[k]) && picks[k] !== 'custom') settings[k] = THRESHOLDS[picks[k]];
    }
    const list = relays.split(',').map((x) => x.trim()).filter(Boolean);
    if (list.join(',') !== s.relays.join(',')) settings.relays = list;
    if (version.trim() !== s.protocol.version || code.trim() !== s.protocol.code) settings.protocol = { version: version.trim(), code: code.trim() };
    if (Object.keys(settings).length === 0) return setErr(W.nothing);
    // In a real group a change of a number also sends the text, rewritten with the new numbers. Example groups keep their text.
    const numberChanged = NUMBER_KEYS.some((k) => k in settings);
    const n = { ...s, ...settings };
    const text =
      p.real && !p.v.community && numberChanged
        ? constitutionText({ rulePage: n.rulePage, constitution: n.constitution, memberList: n.memberList, hidePost: n.hidePost, days: n.proposalDays })
        : undefined;
    void run({ type: 'propose', change: { type: 'constitution', settings, ...(text ? { text } : {}) }, title: W.title, body: p.v.community ? { type: 'community' } : { type: 'group', id: p.v.groups[0]?.id } });
  };

  return (
    <div data-testid="con.form">
      <h2 className="heading-open">{W.formTitle}</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 24px', maxWidth: 720 }}>
        {NUMBER_KEYS.map((k) => (
          <label key={k} className="col" style={{ gap: 4 }}>
            <span className="small">{W[k]}</span>
            <select className="field" value={picks[k]} onChange={(e) => setPicks({ ...picks, [k]: e.target.value as Choice })} data-testid={`con.${k}`}>
              {picks[k] === 'custom' || choiceOf(s[k]) === 'custom' ? <option value="custom">{thresholdWords(s[k])}</option> : null}
              <option value="half">{W.choice.half}</option>
              <option value="two">{W.choice.two}</option>
              <option value="all">{W.choice.all}</option>
            </select>
          </label>
        ))}
        <label className="col" style={{ gap: 4, gridColumn: '1 / span 2' }}>
          <span className="small">{W.relaysField}</span>
          <input className="field" value={relays} onChange={(e) => setRelays(e.target.value)} data-testid="con.relays" />
        </label>
        <label className="col" style={{ gap: 4 }}>
          <span className="small">{W.version}</span>
          <input className="field" value={version} onChange={(e) => setVersion(e.target.value)} data-testid="con.version" />
        </label>
        <label className="col" style={{ gap: 4 }}>
          <span className="small">{W.code}</span>
          <input className="field" value={code} onChange={(e) => setCode(e.target.value)} data-testid="con.code" />
        </label>
      </div>
      <ErrorBox err={err} testId="con.error" />
      <div className="dk-actions" style={{ marginTop: 14 }}>
        <Button testId="con.propose" disabled={busy} onClick={go}>
          {W.propose}
        </Button>
        <Button kind="second" onClick={p.onCancel} testId="con.cancel">
          {W.cancel}
        </Button>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------- teams

const POWERS = ['keep-pages', 'hide-post', 'pause-member'] as const;

export function MakeTeamForm(p: { act: Act; v: GroupView; me: string | null; onDone: (id: string) => void; onCancel: () => void }) {
  const W = words.keep.make;
  const [name, setName] = useState('');
  const [members, setMembers] = useState<string[]>(p.me ? [p.me] : []);
  const [pages, setPages] = useState<string[]>([]);
  const [powers, setPowers] = useState<string[]>(['keep-pages']);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const toggle = (list: string[], set: (l: string[]) => void, id: string) => set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const people = activeMembers(p.v, p.v.community ? myGroupId(p.v, p.me) : undefined);
  const pageList = p.v.pages.filter((x) => x.id !== 'constitution' && x.id !== 'rules');

  const go = async () => {
    const trimmed = name.trim();
    if (!trimmed) return setErr(W.needName);
    if (members.length === 0) return setErr(W.needMembers);
    const id = slug(trimmed, 'team');
    setBusy(true);
    try {
      const res = await p.act({
        type: 'propose',
        change: { type: 'team.create', team: { id, name: trimmed, members, pages, powers: powers as ('keep-pages' | 'hide-post' | 'pause-member')[] } },
        title: W.title(trimmed),
        body: { type: 'group', id: p.v.community ? myGroupId(p.v, p.me) : p.v.groups[0]?.id },
      });
      if (res.ok) p.onDone(id);
      else setErr(res.error ?? 'refused');
    } finally {
      setBusy(false);
    }
  };

  const box = (testId: string, checked: boolean, onChange: () => void, label: string) => (
    <label key={testId} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14, padding: '2px 0' }}>
      <input type="checkbox" checked={checked} onChange={onChange} data-testid={testId} style={{ accentColor: '#d92d2d' }} />
      {label}
    </label>
  );

  return (
    <div data-testid="rm.form">
      <h2 className="heading-open">{W.heading}</h2>
      <div className="row" style={{ gap: 32, alignItems: 'flex-start' }}>
        <div style={{ flex: '0 0 300px' }}>
          <label className="col" style={{ gap: 4, marginBottom: 12 }}>
            <span className="small">{W.name}</span>
            <input className="field" value={name} onChange={(e) => setName(e.target.value)} data-testid="rm.newName" />
          </label>
          <div className="small">{W.pages}</div>
          <div style={{ maxHeight: 130, overflowY: 'auto', marginBottom: 12 }}>
            {pageList.map((x) => box(`rm.page-${x.id}`, pages.includes(x.id), () => toggle(pages, setPages, x.id), x.name))}
          </div>
          <div className="small">{W.powers}</div>
          {POWERS.map((x) => box(`rm.power-${x}`, powers.includes(x), () => toggle(powers, setPowers, x), W.power[x]))}
        </div>
        <div style={{ flex: '1 1 260px', minWidth: 0 }}>
          <div className="small">{W.members}</div>
          <div style={{ maxHeight: 300, overflowY: 'auto', border: '1px solid var(--line)', borderRadius: 8, padding: '6px 12px' }} data-testid="rm.members">
            {people.map((m) => box(`rm.member-${m.id}`, members.includes(m.id), () => toggle(members, setMembers, m.id), m.id === p.me ? W.you : m.name))}
          </div>
        </div>
      </div>
      <ErrorBox err={err} testId="rm.error" />
      <div className="dk-actions" style={{ marginTop: 12 }}>
        <Button testId="rm.propose" disabled={busy} onClick={() => void go()}>
          {W.propose}
        </Button>
        <Button kind="second" onClick={p.onCancel} testId="rm.cancel">
          {W.cancel}
        </Button>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------- rename and close by decision (protocol0 0.2)

/**
 * On the constitution page of a real group: propose a new name, or propose to close the group with a second
 * button to confirm. A group on protocol0 0.1 shows 1 line and a button that proposes the move to 0.2 instead.
 */
export function GroupMoves(p: { act: Act; v: GroupView; target: { version: string; code: string } | undefined; onProposed: (code: string) => void }) {
  const W = words.keep.con;
  const v = p.v;
  const [mode, setMode] = useState<'none' | 'rename' | 'close'>('none');
  const [name, setName] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const run = async (a: Action) => {
    setBusy(true);
    try {
      const res = await p.act(a);
      if (res.ok && res.code) {
        setMode('none');
        setName('');
        setErr(null);
        p.onProposed(res.code);
      } else setErr(res.error ?? 'refused');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'refused');
    } finally {
      setBusy(false);
    }
  };
  const body: BodyRef = v.community ? { type: 'community' } : { type: 'group', id: v.groups[0]?.id };

  if (v.settings.protocol.version !== '0.2') {
    return (
      <div className="dk-note" data-testid="con.move">
        <div data-testid="con.moveLine">{W.move.line}</div>
        <ErrorBox err={err} testId="con.moveError" />
        <div className="dk-actions" style={{ marginTop: 10 }}>
          <Button
            kind="second"
            testId="con.moveButton"
            disabled={busy || !p.target}
            onClick={() => p.target && void run({ type: 'propose', change: { type: 'constitution', settings: { protocol: { ...p.target } } }, title: W.move.title, body })}
          >
            {W.move.button}
          </Button>
        </div>
      </div>
    );
  }

  const sendName = () => {
    const trimmed = name.trim();
    const size = [...trimmed].length;
    if (size < 1 || size > 60) return setErr(W.rename.need);
    if (trimmed === v.name) return setErr(W.rename.same);
    void run({ type: 'rename', name: trimmed, title: W.rename.title(trimmed) });
  };

  return (
    <div data-testid="con.moves" style={{ marginTop: 12 }}>
      {mode === 'rename' ? (
        <div className="dk-note" data-testid="con.renameForm">
          <label className="col" style={{ gap: 4, maxWidth: 420 }}>
            <span className="small">{W.rename.head}</span>
            <input className="field" value={name} placeholder={W.rename.hint} onChange={(e) => setName(e.target.value)} data-testid="con.renameName" aria-label={W.rename.field} />
          </label>
          <ErrorBox err={err} testId="con.renameError" />
          <div className="dk-actions" style={{ marginTop: 10 }}>
            <Button testId="con.renameSend" disabled={busy} onClick={sendName}>
              {W.rename.send}
            </Button>
            <Button kind="second" testId="con.renameCancel" onClick={() => { setMode('none'); setErr(null); }}>
              {W.cancel}
            </Button>
          </div>
        </div>
      ) : mode === 'close' ? (
        <div className="dk-note" data-testid="con.closeConfirm">
          <div data-testid="con.closeLine">{W.close.line}</div>
          <ErrorBox err={err} testId="con.closeError" />
          <div className="dk-actions" style={{ marginTop: 10 }}>
            <Button testId="con.closeYes" disabled={busy} onClick={() => void run({ type: 'close', title: W.close.title })}>
              {W.close.confirm}
            </Button>
            <Button kind="second" testId="con.closeCancel" onClick={() => { setMode('none'); setErr(null); }}>
              {W.cancel}
            </Button>
          </div>
        </div>
      ) : (
        <div className="dk-actions">
          <Button kind="second" testId="con.rename" onClick={() => setMode('rename')}>
            {W.rename.button}
          </Button>
          <Button kind="second" testId="con.close" onClick={() => setMode('close')}>
            {W.close.button}
          </Button>
        </div>
      )}
    </div>
  );
}
