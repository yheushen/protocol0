// The outside screens: First start, Your groups, Start a group, Join with a code, You, Apps.
import { useState } from 'react';
import { Check, KeyRound, Laptop, Link2, Plus } from 'lucide-react';
import type { ScreenProps } from '../../renderer/types';
import { api } from '../../renderer/api';
import { words } from '../../words/en';
import { Code, Field, Pill, fmt } from '../../parts';
import type { Kit, StartGroupInput } from '../../shared/api';
import { GroupMark, MemberTile } from '../../shell/Mark';
import { Icon } from '../../shell/icons';
import { SettingsPanel } from '../settings';
import { Groups } from './groups';
import { Btn, WordsBox, message, reason } from './bits';
import './outside.css';

export type Props = ScreenProps;
export { Groups };

const W = words.outside;
const KITS = words.shell.kits;

const Row = (p: { label: string; children: React.ReactNode }) => (
  <div style={{ padding: '9px 0', borderTop: '1px solid var(--line-soft)' }} className="text">
    <div className="small">{p.label}</div>
    <div>{p.children}</div>
  </div>
);

// ----- First start (board 8)

export function Start(p: Props) {
  const w = W.start;
  const hasKey = p.status.hasKey;
  // the name starts empty: each person types their own before a key is made
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [recovery, setRecovery] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const step = (n: number, title: string, off: boolean, body: React.ReactNode, testId: string) => (
    <div className={'o-step' + (off ? ' off' : '')} data-testid={testId} data-off={off ? 'yes' : 'no'}>
      <span className="o-step-no">{n}</span>
      <div className="o-step-body">
        <h2 className="o-step-title">{title}</h2>
        {body}
      </div>
    </div>
  );
  return (
    <div data-testid="screen-start" className="o-start o-scope">
      <div className="o-start-left">
        <h1 className="o-welcome">{w.welcome}</h1>
        <div className="o-start-intro">{w.intro}</div>
      </div>
      <main className="o-start-steps">
        {step(
          1,
          w.step1,
          false,
          hasKey && p.status.me ? (
            <div className="o-done" data-testid="start.made">
              <Icon icon={Check} colour="#137a3a" />
              <span>{w.step1Done(p.status.me.keyCode)}</span>
            </div>
          ) : (
            <>
              <div className="o-step-text">{w.step1Text}</div>
              <div className="o-step-fields">
                <Field label={w.name} value={name} onChange={setName} placeholder={w.namePlaceholder} testId="start-name" />
              </div>
              <div className="o-step-row">
                <Btn
                  kind="main"
                  size="big"
                  icon={KeyRound}
                  testId="make-key"
                  disabled={!name.trim()}
                  onClick={async () => {
                    if (!name.trim()) return setError(w.needName);
                    try {
                      p.setStatus(await api.invoke('makeKey', name.trim()));
                    } catch (e) {
                      setError(reason(e));
                    }
                  }}
                >
                  {w.make}
                </Btn>
              </div>
              {error && (
                <div className="refused-box" style={{ marginTop: 10 }} data-testid="start.error">
                  {error}
                </div>
              )}
              <div className="small" style={{ marginTop: 8 }}>
                {w.note}
              </div>
            </>
          ),
          'start.step1',
        )}
        {step(
          2,
          w.step2,
          !hasKey,
          <>
            <div className="o-step-text">{w.step2Text}</div>
            {hasKey && (
              <>
                <div className="o-step-row">
                  <Btn
                    kind="second"
                    size="eq-s"
                    testId="start.words"
                    onClick={async () => {
                      if (recovery) return setRecovery(null);
                      try {
                        setRecovery((await api.invoke('recoveryWords')).words);
                      } catch (e) {
                        setError(reason(e));
                      }
                    }}
                  >
                    {recovery ? w.hideWords : w.showWords}
                  </Btn>
                </div>
                {recovery && <WordsBox words={recovery} rootId="start.wordsShown" wordId="start.word" />}
              </>
            )}
          </>,
          'start.step2',
        )}
        {step(
          3,
          w.step3,
          !hasKey,
          <>
            <div className="o-step-text">{w.step3Text}</div>
            <div className="o-step-row">
              <Btn kind="second" size="eq" icon={Plus} disabled={!hasKey} testId="start.community" onClick={() => p.nav({ screen: 'startGroup' })}>
                {w.startCommunity}
              </Btn>
              <Btn kind="second" size="eq" icon={Link2} disabled={!hasKey} testId="start.join" onClick={() => p.nav({ screen: 'join' })}>
                {w.join}
              </Btn>
            </div>
            <button
              className="o-link"
              data-testid="open-examples"
              disabled={!hasKey || busy}
              onClick={async () => {
                setBusy(true);
                try {
                  p.setStatus(await api.invoke('openExamples'));
                  p.nav({ screen: 'groups' });
                } catch (e) {
                  setError(reason(e));
                }
                setBusy(false);
              }}
            >
              {busy ? w.opening : w.openExamples}
            </button>
          </>,
          'start.step3',
        )}
      </main>
    </div>
  );
}

// ----- Start a group

/** What a change needs with this many members, the same sums as protocol0 (see protocol0/src/threshold.ts). */
const NEEDED = { half: (n: number) => Math.floor(n / 2) + 1, two: (n: number) => Math.ceil((n * 2) / 3), all: (n: number) => n };
const EXAMPLE_MEMBERS = 5;

function Choice(p: { id: string; label: string; text: string; on: boolean; onPick: () => void }) {
  return (
    <button className={'option' + (p.on ? ' on' : '')} data-testid={`sg.o.${p.id}`} data-on={p.on ? 'yes' : 'no'} onClick={p.onPick} style={{ minHeight: 64, borderRadius: 12 }}>
      <strong style={{ display: 'block' }}>{p.label}</strong>
      <span className="small" style={{ display: 'block' }}>
        {p.text}
      </span>
    </button>
  );
}

export function StartGroup(p: Props) {
  const w = W.startGroup;
  const [threshold, setThreshold] = useState<StartGroupInput['threshold']>('half');
  const [inside, setInside] = useState(false);
  const [name, setName] = useState<string>(w.nameDefault);
  const [relays, setRelays] = useState('');
  const [error, setError] = useState('');
  return (
    <div data-testid="screen-start-group" className="col o-scope" style={{ gap: 12 }}>
      <div className="row" style={{ flexWrap: 'wrap', alignItems: 'flex-start', gap: '20px 32px' }}>
        <section className="col grow" style={{ gap: 8, flex: '1 1 280px' }}>
          <h2 className="heading" style={{ margin: 0 }}>
            {w.h2}
          </h2>
          <div className="small">{w.h2note}</div>
          {w.rules.map(([id, label]) => (
            <Choice key={id} id={id} label={label} text={w.rule(EXAMPLE_MEMBERS, NEEDED[id](EXAMPLE_MEMBERS))} on={threshold === id} onPick={() => setThreshold(id)} />
          ))}
        </section>
        <section className="col grow" style={{ gap: 8, flex: '1 1 280px' }}>
          <h2 className="heading" style={{ margin: 0 }}>
            {w.h3}
          </h2>
          <div className="small">{w.h3note}</div>
          {w.who.map(([id, label, text]) => (
            <Choice key={id} id={id} label={label} text={text} on={inside === (id === 'inside')} onPick={() => setInside(id === 'inside')} />
          ))}
          <Field label={w.nameLabel} value={name} onChange={setName} testId="sg.name" />
          <label className="col" style={{ gap: 4 }}>
            <span className="small">{w.relaysLabel}</span>
            <textarea className="o-field-area" value={relays} onChange={(e) => setRelays(e.target.value)} placeholder={w.relaysPlaceholder} data-testid="sg.relays" />
            <span className="small">{w.relaysNote}</span>
          </label>
        </section>
      </div>
      <div className="row" style={{ alignItems: 'center', gap: 16, borderTop: '1px solid var(--line-soft)', paddingTop: 12 }}>
        <Btn
          kind="main"
          testId="sg.start"
          onClick={async () => {
            try {
              const r = await api.invoke('startGroup', { name, threshold, inside, relays: relays.split(/[\s,]+/).filter(Boolean) });
              p.setStatus(r.status);
              p.nav({ screen: 'groups' });
            } catch (e) {
              setError(reason(e));
            }
          }}
        >
          {w.start}
        </Btn>
        <span className="small">{w.note}</span>
      </div>
      {error && (
        <div className="refused-box" data-testid="sg.error">
          {error}
        </div>
      )}
    </div>
  );
}

// ----- Join with a code (board 9)

export function Join(p: Props) {
  const w = W.join;
  const [code, setCode] = useState('');
  const [name, setName] = useState(p.status.me?.name ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ id: string; name: string; kit: Kit; members: number } | null>(null);
  return (
    <div data-testid="screen-join" className="o-join o-scope">
      <main className="o-join-main">
        {!done && (
          <div data-testid="j.open">
            <div className="o-code">
              <span style={{ paddingTop: 2 }}>
                <Icon icon={Link2} />
              </span>
              <textarea value={code} onChange={(e) => setCode(e.target.value)} placeholder={w.placeholder} data-testid="j.code" spellCheck={false} />
            </div>
            <p className="o-join-note">{w.note}</p>
            <div className="o-join-name">
              <Field label={w.name} value={name} onChange={setName} testId="j.name" />
            </div>
            <div className="o-join-actions">
              <Btn
                kind="main"
                size="eq-s"
                icon={Check}
                testId="j.join"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  setError('');
                  try {
                    const r = await api.invoke('join', code, name);
                    p.setStatus(r.status);
                    const d = await api.invoke('group', r.id);
                    setDone({ id: r.id, name: r.name, kit: d.kit, members: d.view.members.filter((m) => m.status === 'member' && !m.helper).length });
                  } catch (e) {
                    // a code without its relay address gets its own message, in place of "Every copy refused this"
                    setError(message(e) === w.noRelay ? w.noRelay : reason(e));
                  }
                  setBusy(false);
                }}
              >
                {w.ask}
              </Btn>
              <Btn
                kind="second"
                size="eq-s"
                testId="j.cancel"
                onClick={() => {
                  setCode('');
                  setError('');
                  p.nav({ screen: 'groups' });
                }}
              >
                {w.cancel}
              </Btn>
            </div>
            {error && (
              <div className="refused-box" style={{ marginTop: 14 }} data-testid="j.error">
                {error}
              </div>
            )}
          </div>
        )}
        {done && (
          <div className="o-card o-join-card" style={{ marginTop: 0 }} data-testid="j.done">
            <div className="o-join-card-head">
              <GroupMark code={done.id} size={44} />
              <div>
                <div className="row" style={{ alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 18, fontWeight: 600 }} data-testid="j.title">
                    {w.doneTitle(done.name)}
                  </span>
                  {done.kit !== 'none' && <Pill kind={done.kit}>{KITS[done.kit]}</Pill>}
                </div>
              </div>
            </div>
            <div className="text" style={{ marginTop: 10 }}>
              {w.done1}
            </div>
            <div className="text">{w.done2(done.members)}</div>
            <div style={{ marginTop: 14 }}>
              <Btn kind="second" size="eq" testId="j.back" onClick={() => p.nav({ screen: 'groups' })}>
                {w.back}
              </Btn>
            </div>
          </div>
        )}
      </main>
      <aside className="o-join-aside">
        <div className="o-card">
          <h2 className="heading">{w.guestHeading}</h2>
          {w.guest.map(([label, text]) => (
            <Row key={label} label={label}>
              {text}
            </Row>
          ))}
        </div>
      </aside>
    </div>
  );
}

// ----- You (board 7)

export function You(p: Props) {
  const w = W.you;
  const me = p.status.me;
  const [link, setLink] = useState<{ code: string; minutes: number } | null>(null);
  const [recovery, setRecovery] = useState<string[] | null>(null);
  const [typed, setTyped] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  // The key recovery line names the user's own town in Flood Relief Network, with its numbers from the record.
  const flood = p.status.groups.find((g) => g.example === 'flood');
  const town = flood?.myGroup;
  const groups = p.status.groups.filter((g) => g.role === 'member').length;
  if (!me) return <div data-testid="screen-you" />;
  return (
    <div data-testid="screen-you" className="o-two o-you o-scope">
      <div className="o-stack">
        <div className="o-card">
          <div className="o-person" data-testid="y.me">
            <MemberTile name={me.name} code={me.keyCode} size={52} />
            <div>
              <div className="o-person-name" data-testid="y.name">
                {me.name}
              </div>
              <div className="o-sub" data-testid="y.groups">
                {w.groupsLine(groups)}
              </div>
            </div>
          </div>
          <div className="o-keyline">
            <Icon icon={KeyRound} />
            <span>{w.shortCode}</span>
            <Code>{me.keyCode}</Code>
          </div>
          <div className="o-tiny" style={{ marginTop: 4 }} data-testid="y.made">
            {w.madeOn(fmt.dayYear(me.madeAt))}
          </div>
        </div>
        <div className="o-card">
          <h2 className="o-card-title">{w.computersHeading}</h2>
          {me.computers.map((c, i) => (
            <div className="o-computer" key={i}>
              <span className="o-computer-icon">
                <Icon icon={Laptop} />
              </span>
              <div className="o-computer-text">
                <div className="text" style={{ fontWeight: 600 }}>
                  {c.label}
                </div>
                <div className="o-tiny">{w.computerKind({ kind: c.kind, thisOne: c.thisOne, day: fmt.day(c.linkedAt) })}</div>
              </div>
              <span className="o-tiny">{c.thisOne ? w.now : fmt.day(c.linkedAt)}</span>
            </div>
          ))}
          <div style={{ marginTop: 14 }}>
            <Btn
              kind="second"
              icon={Plus}
              testId="y.link"
              onClick={async () => {
                try {
                  setLink(await api.invoke('linkComputer'));
                } catch (e) {
                  setError(reason(e));
                }
              }}
            >
              {w.link}
            </Btn>
          </div>
          {link && (
            <div className="note" style={{ marginTop: 12, padding: '12px 16px', fontSize: 14 }} data-testid="y.shown">
              {w.shownA} <Code>{link.code}</Code> {w.shownB(link.minutes)}
            </div>
          )}
        </div>
        <div className="o-card">
          <h2 className="o-card-title">{w.loseHeading}</h2>
          <div className="text" style={{ marginTop: 6 }} data-testid="y.lose">
            {town ? w.loseTown({ town: town.name, needed: Math.floor(town.members / 2) + 1, size: town.members }) : w.loseGeneral}
          </div>
          <div className="text" style={{ marginTop: 6 }}>
            {town ? w.lose3 : `${w.lose2} ${w.lose3}`}
          </div>
        </div>
      </div>
      <div className="o-stack">
        <div className="o-card">
          <div className="o-rowtop">
            <h2 className="o-card-title">{w.wordsHeading}</h2>
            <Btn
              kind="second"
              size="eq-s"
              testId="y.words"
              onClick={async () => {
                if (recovery) return setRecovery(null);
                try {
                  setRecovery((await api.invoke('recoveryWords')).words);
                } catch (e) {
                  setError(reason(e));
                }
              }}
            >
              {recovery ? w.wordsHide : w.wordsButton}
            </Btn>
          </div>
          <div className="o-sub" style={{ marginTop: 4 }}>
            {w.wordsNote}
          </div>
          {recovery && <WordsBox words={recovery} rootId="y.wordsShown" wordId="y.word" />}
          <div className="o-rule">
            <div className="text">{w.restoreLabel}</div>
            <div className="o-tiny">{w.restoreNote}</div>
            <textarea className="o-restore" value={typed} onChange={(e) => setTyped(e.target.value)} data-testid="y.restoreWords" spellCheck={false} />
            <div style={{ marginTop: 10 }}>
              <Btn
                kind="second"
                size="eq-s"
                testId="y.restore"
                onClick={async () => {
                  setError('');
                  setNote('');
                  try {
                    p.setStatus(await api.invoke('restoreFromWords', typed.trim().split(/\s+/).filter(Boolean)));
                    setNote(w.restored);
                    setTyped('');
                  } catch (e) {
                    setError(reason(e));
                  }
                }}
              >
                {w.restoreButton}
              </Btn>
            </div>
            {note && (
              <div className="note" style={{ marginTop: 10 }} data-testid="y.restored">
                {note}
              </div>
            )}
          </div>
        </div>
        <div className="o-card" data-testid="y.removed">
          <h2 className="o-card-title">{w.removed.heading}</h2>
          {(p.status.removed ?? []).length === 0 && (
            <div className="o-sub" style={{ marginTop: 4 }} data-testid="y.removedNone">
              {w.removed.none}
            </div>
          )}
          {(p.status.removed ?? []).map((r) => (
            <div className="o-computer" key={r.id} data-testid="y.removed-item" data-group={r.id}>
              <span className="o-computer-icon">
                <GroupMark code={r.id} size={24} />
              </span>
              <div className="o-computer-text">
                <div className="text" style={{ fontWeight: 600 }}>
                  {r.name}
                </div>
                <div className="o-tiny">{w.removed.when(fmt.day(r.removedAt))}</div>
              </div>
              <Btn
                kind="second"
                size="eq-s"
                testId="y.bringBack"
                onClick={async () => {
                  setError('');
                  try {
                    p.setStatus(await api.invoke('bringBack', r.id));
                  } catch (e) {
                    setError(reason(e));
                  }
                }}
              >
                {w.removed.back}
              </Btn>
            </div>
          ))}
        </div>
        <SettingsPanel {...p} />
        {error && (
          <div className="refused-box" data-testid="y.error">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}

// ----- Apps (no board: the first content of Apps, restyled like You)

const MAX_GROUPS = 7;

export function Apps(p: Props) {
  const w = W.apps;
  const [code, setCode] = useState<string | null>(null);
  const [error, setError] = useState('');
  const groups = p.status.groups;
  const shown = groups.slice(0, MAX_GROUPS);
  // every version of protocol0 that this app runs
  const versions = p.status.protocols?.length ? p.status.protocols : [p.status.protocol];
  return (
    <div data-testid="screen-apps" className="o-apps o-scope">
      <main className="o-apps-main">
        <div className="o-app-card" data-testid="ap.protocol">
          <div className="o-app-row">
            <div className="o-app-name">{w.protocol(w.versions(versions.map((x) => x.version)))}</div>
            <div className="small" data-testid="ap.codes">
              {w.itsCode}{' '}
              {versions.map((x, i) => (
                <span key={x.version}>
                  {i > 0 && ` ${w.and} `}
                  <Code>{x.code}</Code> {w.forVersion(x.version)}
                </span>
              ))}
            </div>
          </div>
          <div className="text">{w.protocolText}</div>
          <div className="text">{w.bothText}</div>
        </div>
        <div className="col" style={{ paddingLeft: 36, gap: 4 }}>
          <div className="o-app-card">
            <div className="o-app-row">
              <div className="o-app-name">{w.pubstad}</div>
              <div className="small">{w.thisApp}</div>
            </div>
            <div className="text">{w.pubstadText}</div>
          </div>
          <div className="col" style={{ paddingLeft: 36, gap: 4 }} data-testid="ap.groups">
            {shown.map((g) => (
              <div key={g.id} data-testid="ap.groups-item" className="o-app-group">
                <GroupMark code={g.id} example={g.example} size={24} />
                <div style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{g.name}</div>
                {g.kit !== 'none' && <Pill kind={g.kit}>{KITS[g.kit]}</Pill>}
                <div className="small" style={{ whiteSpace: 'nowrap' }}>
                  {w.groupRecord(g.memberCount)}
                </div>
              </div>
            ))}
            {groups.length > shown.length && <div className="small">{w.more(groups.length - shown.length)}</div>}
          </div>
        </div>
        {p.status.apps.map((a, i) => (
          <div key={i} className="o-app-card" style={{ marginTop: 4 }} data-testid="ap.apps-item">
            <div className="o-app-row">
              <div className="o-app-name">{a.name}</div>
              <div className="small">{w.approved(fmt.day(a.approvedAt))}</div>
            </div>
            <div className="text">{w.appText}</div>
          </div>
        ))}
        <div className="text" style={{ marginTop: 6 }}>
          {w.note1}
        </div>
        <div className="text">{w.note2}</div>
      </main>
      <aside className="o-apps-aside o-card">
        <h2 className="o-card-title" style={{ marginBottom: 8 }}>
          {w.runsHeading}
        </h2>
        {w.runs.map(([label, text]) => (
          <Row key={label} label={label}>
            {text}
          </Row>
        ))}
        <div style={{ marginTop: 14 }}>
          <Btn
            kind="second"
            icon={Plus}
            testId="ap.approve"
            onClick={async () => {
              try {
                const r = await api.invoke('approveApp');
                setCode(r.code);
                p.setStatus(await api.invoke('status'));
              } catch (e) {
                setError(reason(e));
              }
            }}
          >
            {w.approve}
          </Btn>
        </div>
        {code && (
          <div className="note" style={{ marginTop: 12, padding: '12px 16px', fontSize: 14 }} data-testid="ap.shown">
            {w.shownA}{' '}
            <span data-testid="ap.code">
              <Code>{code}</Code>
            </span>{' '}
            {w.shownB}
          </div>
        )}
        {error && (
          <div className="refused-box" style={{ marginTop: 12 }} data-testid="ap.error">
            {error}
          </div>
        )}
      </aside>
    </div>
  );
}
