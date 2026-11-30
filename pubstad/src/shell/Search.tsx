// Search: Cmd K on a Mac, Ctrl K elsewhere. It searches groups, decisions, members and sub chats,
// and Enter opens the result.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import type { AppStatus, GroupData } from '../shared/api';
import type { GroupTab, Route } from '../renderer/types';
import { words } from '../words/en';
import { api } from '../renderer/api';
import { GroupMark } from './Mark';
import { Icon } from './icons';

const W = words.shell.search;

export interface Hit {
  kind: 'group' | 'decision' | 'member' | 'subchat';
  label: string;
  group: string;
  groupName: string;
  route: Route;
}

/** Every item that search can find, from the records of the groups on this computer. */
export function searchItems(status: AppStatus, datas: GroupData[], firstTab: (kit: string) => GroupTab): Hit[] {
  const out: Hit[] = [];
  for (const d of datas) {
    const v = d.view;
    const card = status.groups.find((g) => g.id === v.id);
    if (!card) continue;
    out.push({ kind: 'group', label: v.name, group: v.id, groupName: v.name, route: { screen: 'group', id: v.id, tab: firstTab(card.kit) } });
    for (const p of v.proposals) {
      // A network decision opens on Decide in a network that opens on Decide (Flood Relief Network), else on Community.
      const net = p.body.type === 'community';
      if (p.change.type === 'object' || (net && card.kit !== 'decide')) continue;
      out.push({ kind: 'decision', label: net ? W.netDecision(p.no, p.title) : W.decision(p.no, p.title), group: v.id, groupName: v.name, route: { screen: 'group', id: v.id, tab: 'decide', select: p.code } });
    }
    for (const m of v.members) {
      if (m.status !== 'member' || m.helper) continue;
      out.push({ kind: 'member', label: m.name, group: v.id, groupName: v.name, route: { screen: 'group', id: v.id, tab: 'members', select: m.id } });
    }
    for (const s of v.subchats) {
      out.push({ kind: 'subchat', label: s.name, group: v.id, groupName: v.name, route: { screen: 'group', id: v.id, tab: 'talk', select: s.id } });
    }
  }
  return out;
}

/** Every word of the query must appear in the label or the group name. Groups come first, then decisions. */
export function searchFind(items: Hit[], query: string, max = 12): Hit[] {
  const q = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (q.length === 0) return items.filter((h) => h.kind === 'group').slice(0, max);
  const order = { group: 0, decision: 1, subchat: 2, member: 3 };
  return items
    .filter((h) => q.every((w) => (h.label + ' ' + h.groupName).toLowerCase().includes(w)))
    .sort((a, b) => order[a.kind] - order[b.kind])
    .slice(0, max);
}

export function SearchBox(p: { status: AppStatus; onClose: () => void; nav: (r: Route) => void; firstTab: (kit: string) => GroupTab }) {
  const [query, setQuery] = useState('');
  const [datas, setDatas] = useState<GroupData[]>([]);
  const [at, setAt] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    input.current?.focus();
    void (async () => setDatas(await Promise.all(p.status.groups.map((g) => api.invoke('group', g.id)))))();
  }, [p.status.groups]);
  const items = useMemo(() => searchItems(p.status, datas, p.firstTab), [p.status, datas, p.firstTab]);
  const hits = useMemo(() => searchFind(items, query), [items, query]);
  useEffect(() => setAt(0), [query]);
  const open = (h: Hit | undefined) => {
    if (!h) return;
    p.onClose();
    p.nav(h.route);
  };
  return (
    <div className="search-veil" data-testid="search" onMouseDown={(e) => e.target === e.currentTarget && p.onClose()}>
      <div className="search-box" role="dialog" aria-label={words.shell.side.search}>
        <div className="search-field">
          <Icon icon={SearchIcon} size={16} />
          <input
            ref={input}
            data-testid="search.input"
            value={query}
            placeholder={W.placeholder}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') p.onClose();
              else if (e.key === 'ArrowDown') { e.preventDefault(); setAt((x) => Math.min(x + 1, hits.length - 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setAt((x) => Math.max(x - 1, 0)); }
              else if (e.key === 'Enter') { e.preventDefault(); open(hits[at]); }
            }}
          />
        </div>
        <div className="search-list" data-testid="search.results">
          {hits.length === 0 && datas.length > 0 && <div className="search-none">{W.none}</div>}
          {hits.map((h, i) => (
            <button
              key={h.kind + h.group + h.label + i}
              className={'search-hit' + (i === at ? ' on' : '')}
              data-testid="search.hit"
              data-kind={h.kind}
              onMouseEnter={() => setAt(i)}
              onClick={() => open(h)}
            >
              <GroupMark code={h.group} example={p.status.groups.find((g) => g.id === h.group)?.example} size={20} />
              <span className="search-label">{h.label}</span>
              <span className="search-kind">{h.kind === 'group' ? W.kinds.group : `${W.kinds[h.kind]}, ${h.groupName}`}</span>
            </button>
          ))}
        </div>
        <div className="search-hint">{W.hint}</div>
      </div>
    </div>
  );
}
