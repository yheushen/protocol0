// The left sidebar: the Pubstad mark, search, the groups, the 8 sections of the open group, Apps and You.
import { Plus, Search } from 'lucide-react';
import type { AppStatus, GroupData } from '../shared/api';
import type { GroupTab, Route } from '../renderer/types';
import { words } from '../words/en';
import { GroupMark, MemberTile, PubstadMark } from './Mark';
import { AppsIcon, Icon, SectionIcon } from './icons';

const W = words.shell;
export const IS_MAC = typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform || navigator.userAgent);

export const SECTIONS: GroupTab[] = ['overview', 'talk', 'decide', 'keep', 'teams', 'members', 'record', 'helper'];

function Badge(p: { n: number; red?: boolean; title?: string; testId?: string }) {
  if (p.n <= 0) return null;
  return (
    <span className={'badge' + (p.red ? ' red' : '')} title={p.title} data-testid={p.testId}>
      {p.n}
    </span>
  );
}

export function Sidebar(p: {
  status: AppStatus;
  route: Route;
  data: GroupData | null;
  nav: (r: Route) => void;
  openGroup: (id: string) => void;
  openSearch: () => void;
}) {
  const { status, route } = p;
  const openId = route.screen === 'group' ? route.id : null;
  const here = route.screen === 'group' ? null : route.screen;
  const me = status.me;
  const group = (g: AppStatus['groups'][number]) => {
    const open = g.id === openId;
    return (
      <div key={g.id}>
        <button
          className={'side-group' + (open ? ' on' : '')}
          data-testid={`side.group.${g.example ?? g.id.slice(0, 8)}`}
          data-name={g.name}
          onClick={() => p.openGroup(g.id)}
        >
          <GroupMark code={g.id} example={g.example} size={24} testId={`side.mark.${g.example ?? g.id.slice(0, 8)}`} />
          <span className="side-name">{g.name}</span>
          {g.example && <span className="side-tag" data-testid={`side.madeUp.${g.example}`}>{W.side.madeUp}</span>}
          {g.closed && <span className="side-tag" data-testid={`side.closed.${g.id.slice(0, 8)}`}>{W.closed.tag}</span>}
          <Badge n={g.waiting} red title={W.side.waiting(g.waiting)} testId={`side.waiting.${g.example ?? g.id.slice(0, 8)}`} />
        </button>
        {open && route.screen === 'group' && (
          <div className="side-sections">
            {[...SECTIONS, ...(p.data?.view.community && p.data.kit !== 'decide' ? (['community'] as GroupTab[]) : [])].map((t) => (
              <button key={t} className={'side-section' + (route.tab === t ? ' on' : '')} data-testid={`tab-${t}`} onClick={() => p.nav({ screen: 'group', id: g.id, tab: t })}>
                <SectionIcon tab={t} />
                <span>{W.tabs[t]}</span>
                {t === 'decide' && <Badge n={g.openDecisions} title={W.side.openDecisions(g.openDecisions)} />}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };
  return (
    <aside className="side" data-testid="sidebar">
      <div className="side-top">
        <div className="side-brand">
          <PubstadMark size={20} />
          <span>{W.app}</span>
        </div>
        <button className="side-plus" title={W.side.newGroup} aria-label={W.side.newGroup} data-testid="nav.plus" onClick={() => p.nav({ screen: 'startGroup' })}>
          <Icon icon={Plus} colour="#31333f" size={15} />
        </button>
      </div>
      <button className="side-search" data-testid="search.open" onClick={p.openSearch}>
        <Icon icon={Search} size={15} />
        <span>{W.side.search}</span>
        <span className="kbd">{IS_MAC ? W.side.keyMac : W.side.keyOther}</span>
      </button>
      <div className="side-label side-label-row">
        <span>{W.side.yourGroups}</span>
        <button className={'side-all' + (here === 'groups' ? ' on' : '')} data-testid="nav.groups" onClick={() => p.nav({ screen: 'groups' })}>
          {W.side.allGroups}
        </button>
      </div>
      <div className="side-scroll">
        {status.groups.filter((g) => !g.example).map((g) => group(g))}
        {status.groups.some((g) => g.example) && (
          <div data-testid="side.examples">
            <div className="side-label">{W.side.examples}</div>
            {status.groups.filter((g) => g.example).map((g) => group(g))}
          </div>
        )}
      </div>
      <div className="side-bottom">
        <button className={'side-section' + (here === 'apps' ? ' on' : '')} data-testid="nav.apps" onClick={() => p.nav({ screen: 'apps' })}>
          <Icon icon={AppsIcon} />
          <span>{W.nav.apps}</span>
        </button>
        {me && (
          <button className={'side-you' + (here === 'you' ? ' on' : '')} data-testid="nav.you" onClick={() => p.nav({ screen: 'you' })}>
            <MemberTile name={me.name} code={me.keyCode} size={26} />
            <span className="side-you-text">
              <span className="side-you-name">{me.name}</span>
              <span className="side-you-key">
                {W.side.keyWord} <span className="mono">{me.keyCode}</span> {W.side.keyWhere(IS_MAC)}
              </span>
            </span>
          </button>
        )}
      </div>
    </aside>
  );
}
