// Every icon of the app comes from lucide-react, at 16 px with a stroke of 1.6.
import { Bot, Clock, FileText, Grid2x2Plus, Layers, LayoutGrid, MessageSquare, Network, SquareCheck, Users, type LucideIcon } from 'lucide-react';
import type { GroupTab } from '../renderer/types';

/** The icon colours of the reference README: Talk green, Decide blue, Keep amber, Helper purple, the rest grey. */
export const ICON_COLOUR = { talk: '#16803c', decide: '#1b32d1', keep: '#a16207', helper: '#6d28d9', rest: '#5a5d6a' } as const;

const SECTION: Record<GroupTab, [LucideIcon, string]> = {
  overview: [LayoutGrid, ICON_COLOUR.rest],
  talk: [MessageSquare, ICON_COLOUR.talk],
  decide: [SquareCheck, ICON_COLOUR.decide],
  keep: [FileText, ICON_COLOUR.keep],
  teams: [Layers, ICON_COLOUR.rest],
  members: [Users, ICON_COLOUR.rest],
  record: [Clock, ICON_COLOUR.rest],
  helper: [Bot, ICON_COLOUR.helper],
  community: [Network, ICON_COLOUR.rest],
};

export function Icon(p: { icon: LucideIcon; colour?: string; size?: number }) {
  const I = p.icon;
  return <I size={p.size ?? 16} strokeWidth={1.6} color={p.colour ?? ICON_COLOUR.rest} aria-hidden="true" style={{ flex: '0 0 auto', display: 'block' }} />;
}

export function SectionIcon(p: { tab: GroupTab }) {
  const [icon, colour] = SECTION[p.tab];
  return <Icon icon={icon} colour={colour} />;
}

export const AppsIcon = Grid2x2Plus;
