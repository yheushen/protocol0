// The story line of the example groups. It shows only while the example groups are open.
// Its steps follow what the user did in the window and what the record holds.
import type { AppStatus, GroupData } from '../shared/api';
import type { Route } from './types';

export interface StoryFlags {
  opened: boolean;
  seenTalk: boolean;
  seenFund: boolean;
  seenRecord: boolean;
  tested: boolean;
}

export const NO_FLAGS: StoryFlags = { opened: false, seenTalk: false, seenFund: false, seenRecord: false, tested: false };

export interface StoryFacts {
  flood?: GroupData;
  riders?: GroupData;
  renters?: GroupData;
}

export interface StoryLine {
  text: string;
  go: Route | null;
}

export function storyLine(status: AppStatus, flags: StoryFlags, facts: StoryFacts, w: StoryWords): StoryLine | null {
  if (!status.examplesOpen) return null;
  const mb = facts.flood;
  const mbId = status.groups.find((g) => g.example === 'flood')?.id;
  const ridersId = status.groups.find((g) => g.example === 'riders')?.id;
  const rentersId = status.groups.find((g) => g.example === 'renters')?.id;
  if (!mbId) return null;
  // Network decision 9 of Flood Relief Network: the user's signature can bring Riverside in as the 4th town.
  const d31 = mb?.view.proposals.find((p) => p.no === 9 && p.body.type === 'community');
  const signed = !!d31 && !!mb?.myId && d31.signers.includes(mb.myId);
  const decided = d31?.status === 'decided';
  if (!flags.opened) return { text: w.step2, go: { screen: 'groups' } };
  if (!flags.seenTalk) return { text: w.step3, go: { screen: 'group', id: mbId, tab: 'talk' } };
  if (d31 && !signed && !decided) return { text: w.step4, go: { screen: 'group', id: mbId, tab: 'decide', select: d31.code } };
  if (d31 && !decided) return { text: w.step5(Math.max(0, d31.needed - (d31.groupsSigned ?? 0))), go: { screen: 'group', id: mbId, tab: 'decide', select: d31.code } };
  if (!flags.seenFund) return { text: w.step6, go: { screen: 'group', id: mbId, tab: 'keep', select: 'fund' } };
  if (!flags.seenRecord) return { text: w.step7, go: { screen: 'group', id: mbId, tab: 'record' } };
  if (!flags.tested) return { text: w.step8, go: { screen: 'group', id: mbId, tab: 'record', select: 'tests' } };
  const rv = facts.riders?.view;
  const pause = rv?.proposals.find((p) => p.change.type === 'pause');
  const appeal = rv?.proposals.find((p) => p.change.type === 'object' && pause && p.change.target === pause.code);
  if (!pause || pause.status === 'open') return { text: w.done1, go: ridersId ? { screen: 'group', id: ridersId, tab: 'talk' } : null };
  if (!appeal || appeal.status !== 'decided') return { text: w.done2, go: ridersId ? { screen: 'group', id: ridersId, tab: 'talk' } : null };
  return { text: w.done3, go: rentersId ? { screen: 'group', id: rentersId, tab: 'talk' } : null };
}

export interface StoryWords {
  step2: string;
  step3: string;
  step4: string;
  step5: (n: number) => string;
  step6: string;
  step7: string;
  step8: string;
  done1: string;
  done2: string;
  done3: string;
}
