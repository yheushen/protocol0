// The shell of the window: the sidebar with the groups and their sections, the header of the main area,
// the story line, search (Cmd K or Ctrl K), the message after signing, and the screen of the route.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Action, AppStatus, GroupData } from '../shared/api';
import { api } from './api';
import { words } from '../words/en';
import { Pill } from '../parts';
import { KeyRound, Plus } from 'lucide-react';
import { IS_MAC, Sidebar } from '../shell/Sidebar';
import { SearchBox } from '../shell/Search';
import { Toast, signedWords } from '../shell/Toast';
import { GroupMark, PubstadMark } from '../shell/Mark';
import { Icon } from '../shell/icons';
import type { GroupTab, OutsideScreen, Route } from './types';
import { NO_FLAGS, storyLine, type StoryFlags } from './story';
import * as A from '../screens/a-outside';
import * as B from '../screens/b-decide';
import * as C from '../screens/c-talk';
import * as D from '../screens/d-keep';
import * as E from '../screens/e-record';

const W = words.shell;

const OUTSIDE: Record<OutsideScreen, (p: A.Props) => React.ReactNode> = {
  start: A.Start,
  groups: A.Groups,
  startGroup: A.StartGroup,
  join: A.Join,
  you: A.You,
  apps: A.Apps,
};

const GROUP: Record<GroupTab, (p: B.Props) => React.ReactNode> = {
  overview: B.Overview,
  talk: C.Talk,
  decide: B.Decide,
  keep: D.Keep,
  teams: D.Teams,
  members: B.Members,
  record: E.Record,
  helper: E.Helper,
  community: D.Community,
};

export function firstTab(kit: string): GroupTab {
  return kit === 'talk' || kit === 'none' ? 'talk' : kit === 'keep' ? 'keep' : 'overview';
}

export function App() {
  const [status, setStatus] = useState<AppStatus | null>(null);
  const [route, setRoute] = useState<Route>({ screen: 'start' });
  const [data, setData] = useState<GroupData | null>(null);
  const [flags, setFlags] = useState<StoryFlags>(NO_FLAGS);
  const [facts, setFacts] = useState<{ flood?: GroupData; riders?: GroupData; renters?: GroupData }>({});
  const [searching, setSearching] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const closeToast = useCallback(() => setToast(null), []);
  const routeRef = useRef(route);
  routeRef.current = route;

  const loadFacts = useCallback(async (s: AppStatus) => {
    if (!s.examplesOpen) return setFacts({});
    const get = async (ex: string) => {
      const g = s.groups.find((x) => x.example === ex);
      return g ? await api.invoke('group', g.id) : undefined;
    };
    setFacts({ flood: await get('flood'), riders: await get('riders'), renters: await get('renters') });
  }, []);

  const refresh = useCallback(async () => {
    const s = await api.invoke('status');
    setStatus(s);
    const r = routeRef.current;
    if (r.screen === 'group') {
      if (s.groups.some((g) => g.id === r.id)) setData(await api.invoke('group', r.id));
      else setRoute({ screen: 'groups' });
    }
    void loadFacts(s);
  }, [loadFacts]);

  useEffect(() => {
    void (async () => {
      const s = await api.invoke('status');
      setStatus(s);
      setRoute({ screen: s.hasKey ? 'groups' : 'start' });
      void loadFacts(s);
    })();
    api.onChanged(() => void refresh());
    // D3: a click on a system notification opens the item it names.
    api.onOpen((to) => void navRef.current({ screen: 'group', id: to.id, tab: to.tab as GroupTab, select: to.select }));
  }, [refresh, loadFacts]);

  const mark = useCallback((f: keyof StoryFlags) => setFlags((x) => (x[f] ? x : { ...x, [f]: true })), []);

  const nav = useCallback(
    async (r: Route) => {
      if (r.screen === 'group') {
        const d = await api.invoke('group', r.id);
        setData(d);
        if (d.example === 'flood') {
          mark('opened');
          if (r.tab === 'talk') mark('seenTalk');
          if (r.tab === 'record') mark('seenRecord');
        }
      } else setData(null);
      setRoute(r);
    },
    [mark],
  );

  const navRef = useRef(nav);
  navRef.current = nav;

  const act = useCallback(async (a: Action) => {
    const r = routeRef.current;
    if (r.screen !== 'group') throw new Error('no group open');
    const res = await api.invoke('act', r.id, a);
    setData(res.data);
    const s = await api.invoke('status');
    setStatus(s);
    void loadFacts(s);
    return res;
  }, [loadFacts]);

  /** Every action of a screen; after a signature it says what changed, from the record. */
  const signAct = useCallback(async (a: Action) => {
    const res = await act(a);
    if (a.type === 'sign' && res.ok) {
      const p = res.data.view.proposals.find((x) => x.code === a.proposal);
      if (p) setToast(signedWords(p, res.data.view.community && res.data.kit === 'decide'));
    }
    return res;
  }, [act]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (routeRef.current.screen !== 'start') setSearching((x) => !x);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!status) return <div className="app" />;

  // The story line belongs to the example groups: it shows only on an example group or on the board that holds their cards.
  const onExamples = (route.screen === 'group' && !!data?.example && data.view.id === route.id) || (route.screen === 'groups' && status.examplesOpen);
  const line = !onExamples ? null : storyLine(status, flags, facts, W.story);
  const resetStory = async () => {
    const s = await api.invoke('resetExamples');
    setFlags(NO_FLAGS);
    setStatus(s);
    void loadFacts(s);
    setRoute({ screen: 'groups' });
  };

  const common = { status, nav, refresh, setStatus };
  const openGroup = (id: string) => {
    const g = status.groups.find((x) => x.id === id);
    void nav({ screen: 'group', id, tab: firstTab(g?.kit ?? 'empty') });
  };
  let head: React.ReactNode;
  let screen: React.ReactNode;
  if (route.screen === 'group' && data && data.view.id === route.id) {
    const v = data.view;
    const members = v.members.filter((m) => m.status === 'member' && !m.helper).length;
    head = (
      <header className="main-head group">
        <GroupMark code={v.id} example={data.example} size={32} testId="head.mark" />
        <div className="main-head-text">
          <div className="row" style={{ alignItems: 'center', gap: 8 }}>
            <h1 className="title" data-testid="title">
              {v.name}
            </h1>
            {data.kit !== 'none' && <Pill kind={data.kit}>{W.kits[data.kit]}</Pill>}
            {v.closed && (
              <span data-testid="head.closed">
                <Pill kind="refused">{W.closed.tag}</Pill>
              </span>
            )}
          </div>
          <p className="caption" data-testid="caption">
            {captionOf(data, members, route.tab)}
          </p>
          {v.closed && (
            <p className="caption" data-testid="head.closedLine">
              {W.closed.line(v.proposals.find((x) => x.code === v.closedBy)?.no ?? 0)}
            </p>
          )}
          {!v.closed && v.me.role === 'left' && (
            <p className="caption" data-testid="head.leftLine">
              {W.closed.left}
            </p>
          )}
        </div>
        <div className="head-actions" id="head-actions" data-testid="head.actions" />
      </header>
    );
    const Screen = GROUP[route.tab];
    screen = <Screen {...common} data={data} route={route} act={signAct} mark={mark} />;
  } else if (route.screen !== 'group') {
    const [title, caption] = W.outsideTitles[route.screen];
    head = (
      <header className="main-head outside">
        <div className="main-head-text">
          <h1 className="title big" data-testid="title">
            {title}
          </h1>
          <p className="caption" data-testid="caption">
            {route.screen === 'groups' && status.groups.length > 0 ? W.groupsCaption({ groups: status.groups.length, mac: IS_MAC }) : caption}
          </p>
        </div>
        {route.screen === 'groups' && (
          <div className="row" style={{ gap: 8 }}>
            <button className="btn second mid" data-testid="tab-join" onClick={() => void nav({ screen: 'join' })}>
              <Icon icon={KeyRound} colour="#31333f" />
              {W.outsideTabs.join}
            </button>
            <button className="btn mid" data-testid="tab-startGroup" onClick={() => void nav({ screen: 'startGroup' })}>
              <Icon icon={Plus} colour="#ffffff" />
              {W.outsideTabs.startGroup}
            </button>
          </div>
        )}
      </header>
    );
    const Screen = OUTSIDE[route.screen];
    screen = <Screen {...common} mark={mark} />;
  } else {
    head = (
      <header className="main-head outside">
        <h1 className="title big" data-testid="title">
          {W.loading}
        </h1>
      </header>
    );
    screen = null;
  }

  return (
    <div className="app">
      {status.hasKey ? (
        <Sidebar status={status} route={route} data={data} nav={(r) => void nav(r)} openGroup={openGroup} openSearch={() => setSearching(true)} />
      ) : (
        <aside className="side" data-testid="sidebar">
          <div className="side-top">
            <div className="side-brand">
              <PubstadMark size={20} />
              <span>{W.app}</span>
            </div>
          </div>
          <div className="side-label">{W.side.yourGroups}</div>
          <p className="side-empty">{W.side.empty}</p>
        </aside>
      )}
      <main className="main">
        {route.screen === 'group' && data?.example && data.view.id === route.id && (
          <div className="example-band" data-testid="example.band">
            <span className="side-tag">{W.side.madeUp}</span>
            <span data-testid="example.text">{W.exampleBand.text}</span>
            <button className="btn second small" data-testid="example.back" onClick={() => void nav({ screen: 'groups' })}>
              {W.exampleBand.back}
            </button>
          </div>
        )}
        {head}
        {line && (
          <div className="storyline" data-testid="story">
            <span data-testid="story-text">{line.text}</span>
            {line.go && (
              <button className="btn second small" onClick={() => void nav(line.go!)} data-testid="story-go">
                {W.goThere}
              </button>
            )}
            <button className="btn second small" onClick={() => void resetStory()} data-testid="story-reset">
              {W.startAgain}
            </button>
          </div>
        )}
        <div className="body">{screen}</div>
      </main>
      {searching && <SearchBox status={status} onClose={() => setSearching(false)} nav={(r) => void nav(r)} firstTab={firstTab} />}
      {toast && <Toast text={toast} onClose={closeToast} />}
    </div>
  );
}

/** The line under the name of a group. The example groups have 1 line for each section, as on the boards. */
function captionOf(d: GroupData, members: number, tab: GroupTab): string {
  const v = d.view;
  type O = { members: number; teams: number; entries: number; version: string; code: string; groups: number; tab: GroupTab };
  const caps = W.captions as Record<string, (o: O) => string>;
  const o: O = { members, teams: v.teams.length, entries: v.entries.length, version: v.settings.protocol.version, code: v.settings.protocol.code, groups: v.groups.length, tab };
  const byTab = d.example ? W.tabCaptions[d.example]?.[tab] : undefined;
  if (byTab) return byTab(o);
  if (d.example && caps[d.example]) return caps[d.example](o);
  return W.groupCaption(o);
}
