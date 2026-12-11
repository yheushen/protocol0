// The typed bridge between the window and the main process.
// The window never runs protocol0 itself; it asks the main process through these calls.
import type { GroupView, Change, BodyRef, Settings } from 'protocol0';

export interface Computer {
  label: string;
  kind: string;
  linkedAt: number;
  thisOne: boolean;
}

/** The user on this computer. The app keeps no email of the user. */
export interface Me {
  name: string;
  keyCode: string;
  madeAt: number;
  computers: Computer[];
}

export interface GroupCard {
  id: string;
  name: string;
  kit: Kit;
  example: string | null;
  role: GroupView['me']['role'];
  memberCount: number;
  community: boolean;
  setting: string;
  /** Open proposals that wait for the user's signature. */
  waiting: number;
  /** Open decisions of the group, objections left out. */
  openDecisions: number;
  /** In a community: the user's own group and its members with a signature. */
  myGroup?: { id: string; name: string; members: number };
  /** True when a decision closed the group (protocol0 0.2). */
  closed: boolean;
}

/** A group whose copy was moved off this computer, into the removed folder of the Pubstad data folder. */
export interface RemovedGroup {
  id: string;
  name: string;
  removedAt: number;
}

/** The kit of a group made before run 10. 'none' is a group that starts with talk and a page, and shows no kit. */
export type Kit = 'talk' | 'decide' | 'keep' | 'empty' | 'none';

export interface AppStatus {
  hasKey: boolean;
  me: Me | null;
  groups: GroupCard[];
  examplesOpen: boolean;
  dataFolder: string;
  protocol: { version: string; code: string };
  /** Every version of protocol0 that this app runs. */
  protocols: { version: string; code: string }[];
  apps: { name: string; approvedAt: number }[];
  /** The groups removed from this computer, which can come back. */
  removed: RemovedGroup[];
}

export interface GroupData {
  view: GroupView;
  kit: Kit;
  example: string | null;
  /** True in example groups only: made-up members can sign. */
  exampleMembers: boolean;
  /** The member id of the user in this group. */
  myId: string | null;
  /** The settings of the first entry, so a constitution change shows its values before and after. Null when not known. */
  startSettings: Settings | null;
  /** The name in the first entry, so a rename shows the name before. Null when not known. */
  startName: string | null;
}

export interface AttackLine {
  copy: string;
  did: string;
}

export interface AttackOutcome {
  which: AttackName;
  ok: boolean;
  tried: string;
  copies: number;
  refusedBy: number;
  lines: AttackLine[];
}

export type AttackName = 'old' | 'one' | 'removed' | 'maker';

export type Action =
  | { type: 'post'; subchat: string; text: string; replyTo?: string }
  | { type: 'propose'; change: Change; title: string; body?: BodyRef; from?: string }
  | { type: 'sign'; proposal: string }
  | { type: 'object'; target: string; reason: string }
  | { type: 'openSubchat'; name: string; parent?: string; team?: string; guests?: boolean }
  | { type: 'letIn'; guest: string }
  | { type: 'invite' }
  | { type: 'leave' }
  | { type: 'rename'; name: string; title: string }
  | { type: 'close'; title: string }
  | { type: 'exampleSign'; proposal: string; count?: number }
  | { type: 'exampleObject'; target: string; count: number }
  | { type: 'sync' };

export interface ActResult {
  ok: boolean;
  error?: string;
  code?: string;
  data: GroupData;
}

export interface StartGroupInput {
  name: string;
  threshold: 'half' | 'two' | 'all';
  inside: boolean;
  /** The relay addresses for the constitution. Only http or https; a bare host name gets https://. */
  relays?: string[];
}

/** The settings of this app on this computer (not of a group). */
export interface AppSettings {
  /** System notifications on or off (D3). On by default. */
  notifications: boolean;
}

/** 1 system notification that the app showed (D3). It names the group and the kind, never the words of a post. */
export interface NoticeLine {
  at: number;
  group: string;
  kind: 'waiting' | 'took-effect' | 'answer';
  title: string;
  body: string;
  /** What a click opens. */
  open: { id: string; tab: string; select?: string };
}

export interface UpdateCheck {
  /** False when no update address is set, or the address could not be read. */
  ok: boolean;
  current: string;
  latest?: string;
  newer?: boolean;
  url?: string;
  message?: string;
}

export interface HelperAnswer {
  question: string;
  answer: string;
}

/** Every call the window can make, with its arguments and its answer. */
export interface Api {
  status(): AppStatus;
  makeKey(name: string): AppStatus;
  openExamples(): AppStatus;
  group(id: string): GroupData;
  act(id: string, action: Action): ActResult;
  startGroup(input: StartGroupInput): { id: string; status: AppStatus };
  join(code: string, name?: string): { id: string; name: string; status: AppStatus };
  linkComputer(): { code: string; minutes: number };
  approveApp(): { code: string };
  recoveryWords(): { words: string[] };
  restoreFromWords(words: string[]): AppStatus;
  attack(id: string, which: AttackName): AttackOutcome;
  ask(id: string, question: string): HelperAnswer;
  helperTrySign(id: string, proposal: string): { refused: boolean; copies: number; refusedBy: number; reason: string };
  copyText(text: string): boolean;
  resetExamples(): AppStatus;
  /** D1: removes the data folder of the example groups and nothing else. */
  removeExamples(): AppStatus;
  /** D3: the settings of this app. */
  settings(): AppSettings;
  setSettings(patch: Partial<AppSettings>): AppSettings;
  /** D3: the notifications this app showed since it started, newest last. */
  notices(): NoticeLine[];
  /** D6: writes the study counts of a group as a CSV file and returns where. */
  exportStudyCounts(id: string): { path: string; csv: string };
  /** E2: reads the latest release from UPDATE_ADDRESS, only when the user clicks. */
  checkUpdates(): UpdateCheck;
  /** Moves the copy of a real group out of the shared protocol0 folder. It writes no entry. */
  removeFromComputer(id: string): AppStatus;
  /** Moves a removed copy back into the shared protocol0 folder. */
  bringBack(id: string): AppStatus;
}

export type ApiName = keyof Api;

export const API_NAMES: ApiName[] = [
  'status', 'makeKey', 'openExamples', 'group', 'act', 'startGroup', 'join', 'linkComputer', 'approveApp',
  'recoveryWords', 'restoreFromWords', 'attack', 'ask', 'helperTrySign', 'copyText', 'resetExamples',
  'removeExamples', 'settings', 'setSettings', 'notices', 'exportStudyCounts', 'checkUpdates',
  'removeFromComputer', 'bringBack',
];

export interface Bridge {
  invoke<K extends ApiName>(name: K, ...args: Parameters<Api[K]>): Promise<ReturnType<Api[K]>>;
  onChanged(cb: () => void): void;
  /** D3: a click on a notification asks the window to open an item. */
  onOpen(cb: (to: { id: string; tab: string; select?: string }) => void): void;
}
