// The public types of protocol0. Every app sees the record through these.
import type { Entry } from './record.js';
import type { KeyPair, PublicKey } from './crypto.js';

/** An entry with its code and its deletable words, as copies and relays pass it. */
export interface WireItem {
  code: string;
  entry: Entry;
  att?: string;
}

export interface Clock {
  now(): number;
}

/**
 * How many members of a body must sign.
 * "more-than": more than num/den of the members. "at-least": at least num/den of them.
 */
export interface Threshold {
  kind: 'more-than' | 'at-least';
  num: number;
  den: number;
}

export interface ProtocolVersion {
  version: string;
  code: string;
}

/** The numbers and choices of a constitution (rule P12). */
export interface Settings {
  /** For a change to a rule or a page. */
  rulePage: Threshold;
  /** For a change to the constitution, a version move, relays and helper pages. */
  constitution: Threshold;
  /** For a change to the member list. */
  memberList: Threshold;
  /** For hiding a post or pausing a member by the whole group. */
  hidePost: Threshold;
  /** Who may open a sub chat. */
  subchats: 'any-member' | 'decision';
  /** The lifetime of a proposal in days. */
  proposalDays: number;
  /** The rules for guests: posts a day, and whether guests read the whole group or only sub chats open to guests. */
  guests: { postsPerDay: number; read?: 'all' | 'open' };
  /** The relay addresses. */
  relays: string[];
  /** The version of protocol0 and its code. */
  protocol: ProtocolVersion;
  /** The pages opened to the helper. */
  helperPages: string[];
}

/** A person is a name. A member is a name and a list of keys; no entry of the record holds an email. */
export interface Person {
  name: string;
}

export interface Founder extends Person {
  key: PublicKey;
  /** For a community: the group this founder belongs to. */
  group?: string;
}

/** Where a decision is taken. */
export type BodyRef = { type: 'group'; id?: string } | { type: 'team'; id: string } | { type: 'community' };

export type TeamPower = 'keep-pages' | 'hide-post' | 'pause-member';

export interface TeamSeed {
  id: string;
  name: string;
  parent?: string;
  members: string[];
  pages: string[];
  powers: TeamPower[];
}

/** What a proposal changes (rule P5). */
export type Change =
  | { type: 'member.add'; people: { name: string; key: PublicKey; guest?: string; group?: string }[] }
  | { type: 'member.remove'; member: string }
  | { type: 'member.key'; member: string; key: PublicKey }
  | { type: 'helper.add'; name: string; key: PublicKey; powers?: string[] }
  | { type: 'page'; page: string; name?: string; content: string; keeper?: string }
  | { type: 'constitution'; settings?: Partial<Settings>; text?: string }
  | { type: 'team.create'; team: TeamSeed }
  | { type: 'team.members'; team: string; members: string[] }
  | { type: 'subchat'; name: string; parent?: string; team?: string; guests?: boolean }
  | { type: 'hide'; post: string }
  | { type: 'pause'; member: string; days: number }
  | { type: 'object'; target: string; reason: string; forGuest?: string }
  | { type: 'group.add'; group: { id: string; name: string } ; people: { name: string; key: PublicKey }[] }
  /** Version 0.2 only: a new name for the group, trimmed, 1 to 60 characters. */
  | { type: 'group.rename'; name: string }
  /** Version 0.2 only: the group takes no new entry except an objection to this decision and its signatures. */
  | { type: 'group.close' };

export type ProposalStatus = 'open' | 'decided' | 'closed' | 'stopped' | 'undone' | 'out-of-date' | 'replaced';

export interface MemberView {
  id: string;
  name: string;
  /** Public signing keys of this member's computers and apps. */
  keys: string[];
  helper: boolean;
  status: 'member' | 'left' | 'removed';
  group: string;
  /** Who brought this member in, if it came from a guest. */
  invitedBy?: string;
}

export interface GuestView {
  id: string;
  name: string;
  /** The guest's public signing key and box key. */
  key: string;
  box: string;
  invitedBy: string;
  since: number;
  letIn: boolean;
  letInBy?: string;
}

export interface TeamView extends TeamSeed {
  /** The decision that made this team. */
  madeBy: string;
  /** The member list version: the code of the decision that last changed who is in the team. */
  version: string;
}

export interface PageVersion {
  content: string | null;
  decision: string;
  at: number;
}

export interface PageView {
  id: string;
  name: string;
  /** "group", "community" or a team id. */
  keeper: string;
  versions: PageVersion[];
  /** The current content, or null when this copy holds no key for it. */
  content: string | null;
  /** The code of the current version, used to know if a proposal is out of date. */
  version: string;
  openToHelper: boolean;
}

export interface SubchatView {
  id: string;
  name: string;
  parent?: string;
  team?: string;
  guests: boolean;
  openedBy: string;
}

export interface PostView {
  code: string;
  number: number;
  /** A member id or a guest id. */
  author: string;
  subchat: string;
  replyTo?: string;
  time: number;
  /** The words, or null when hidden or when this copy holds no key. */
  text: string | null;
  hidden: boolean;
  hiddenBy?: string;
}

export interface ProposalView {
  code: string;
  /** The number of this proposal inside its body, such as decision 31. */
  no: number;
  number: number;
  title: string;
  author: string;
  change: Change;
  body: BodyRef;
  /** The size of the body when the proposal was written. */
  size: number;
  needed: number;
  /** Member ids whose signatures count. */
  signers: string[];
  count: number;
  /** For a community decision: signatures and status per group. */
  groups?: { id: string; name: string; size: number; needed: number; count: number; signed: boolean }[];
  groupsSigned?: number;
  status: ProposalStatus;
  time: number;
  endsAt: number;
  decidedAt?: number;
  /** The entry at which the change took effect. */
  decidedBy?: string;
  objections: string[];
  /** What the proposal came from, such as a sub chat. */
  from?: string;
}

export interface Proof {
  member: string;
  entries: string[];
  what: string;
}

export interface Refusal {
  /** The number of the entry in the order of the copy that refused it, if known. */
  number?: number;
  code: string;
  by?: string;
  reason: string;
}

export interface EntryView {
  number: number;
  code: string;
  /** What the entry is, in plain words, or "sealed" when this copy cannot open it. */
  kind: string;
  by: string;
  prev: string[];
  time: number;
  accepted: boolean;
  reason?: string;
  /** What the entry is about: the proposal of a signature or proposal, the sub chat of a post. */
  about?: string;
}

export interface PauseView {
  member: string;
  until: number;
  decision: string;
}

export interface GroupInfo {
  id: string;
  name: string;
  members: string[];
}

export interface GroupView {
  id: string;
  name: string;
  /** App data from the first entry, which protocol0 does not read. */
  meta: Record<string, unknown>;
  settings: Settings;
  constitutionText: string;
  constitutionVersion: string;
  members: MemberView[];
  guests: GuestView[];
  teams: TeamView[];
  pages: PageView[];
  subchats: SubchatView[];
  posts: PostView[];
  proposals: ProposalView[];
  pauses: PauseView[];
  proofs: Proof[];
  refused: Refusal[];
  entries: EntryView[];
  groups: GroupInfo[];
  community: boolean;
  me: { id: string | null; role: 'member' | 'guest' | 'helper' | 'removed' | 'left' | 'none'; key: string };
  /** False when the group moved to a protocol0 version that this copy does not run. */
  canWrite: boolean;
  /** True when a decision closed the group (version 0.2). */
  closed: boolean;
  /** The code of the decision that closed the group. */
  closedBy?: string;
  why?: string;
}

export interface ReceiveReport {
  added: string[];
  refused: Refusal[];
  waiting: number;
}

/** Passes entries between copies. A relay, a shared folder and a test hub all do this. */
export interface Transport {
  readonly name: string;
  push(box: string, items: WireItem[]): Promise<void>;
  pull(box: string, since: number): Promise<{ items: WireItem[]; next: number }>;
}

export interface SyncReport {
  reached: string[];
  silent: string[];
  received: number;
  refused: Refusal[];
}

export interface StartOptions {
  key: KeyPair;
  me: Person;
  name: string;
  clock?: Clock;
  settings?: Partial<Settings>;
  constitutionText?: string;
  rulesText?: string;
  /** Other founding members, named with their public keys. */
  founders?: Founder[];
  /** For a community: the groups. The founder's group is the first. */
  groups?: { id: string; name: string }[];
  subchats?: { id?: string; name: string; parent?: string; guests?: boolean }[];
  pages?: { id?: string; name: string; content: string; keeper?: string }[];
  teams?: TeamSeed[];
  /** App data that protocol0 keeps and does not read. */
  meta?: Record<string, unknown>;
  /** The versions this copy runs. The group starts on the last one. */
  runs?: ProtocolVersion | readonly ProtocolVersion[];
}

export interface LoadOptions {
  key: KeyPair;
  items: WireItem[];
  clock?: Clock;
  /** The versions this copy runs. */
  runs?: ProtocolVersion | readonly ProtocolVersion[];
}

export interface ForceOptions {
  /** Write on an older branch by naming these earlier entries. */
  prev?: string[];
  /** Claim this time. */
  t?: number;
  /** Seal with the group key (default), or leave open. */
  seal?: 'group' | 'none';
  /** Sign with another key than the copy's own. */
  key?: KeyPair;
  /** Words to carry with a forced post. */
  text?: string;
}
