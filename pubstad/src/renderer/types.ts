// What every screen gets from the shell.
import type { Action, ActResult, AppStatus, GroupData } from '../shared/api';
import type { StoryFlags } from './story';

export type OutsideScreen = 'start' | 'groups' | 'startGroup' | 'join' | 'you' | 'apps';
export type GroupTab = 'overview' | 'talk' | 'decide' | 'keep' | 'teams' | 'members' | 'record' | 'helper' | 'community';

export type Route =
  | { screen: OutsideScreen }
  | { screen: 'group'; id: string; tab: GroupTab; select?: string };

export interface ScreenProps {
  status: AppStatus;
  nav: (r: Route) => void;
  refresh: () => Promise<void>;
  setStatus: (s: AppStatus) => void;
  /** Tells the story line that the user did something it waits for. */
  mark: (f: keyof StoryFlags) => void;
}

export interface GroupScreenProps extends ScreenProps {
  data: GroupData;
  route: Extract<Route, { screen: 'group' }>;
  act: (a: Action) => Promise<ActResult>;
}
