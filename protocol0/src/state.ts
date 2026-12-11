// The state of a group, worked out by reading the record in its fixed order.
// apply() is the one place where every rule decides what an entry does.
// The same function checks an entry before this copy writes it, and checks entries from others.
import { DAY } from './clock.js';
import { hashText, verifyText } from './crypto.js';
import { memberId } from './ids.js';
import { merge3 } from './merge.js';
import type { Entry } from './record.js';
import { isAllowedThreshold, needed, MORE_THAN_HALF } from './threshold.js';
import type { BodyRef, Change, Proof, ProposalStatus, ProtocolVersion, Refusal, TeamPower, Settings, Threshold } from './types.js';
import { PROTOCOL_0_2 } from './version.js';

export const LINK_MINUTES = 10;

export interface Member {
  id: string;
  name: string;
  keys: string[];
  boxes: Record<string, string>;
  helper: boolean;
  powers: string[];
  status: 'member' | 'left' | 'removed';
  group: string;
  invitedBy?: string;
  since: number;
  /** The entry where this member left the group. */
  leftAt?: string;
  /** The entry where this member's removal took effect. */
  removedAt?: string;
}

export interface Guest {
  id: string;
  name: string;
  key: string;
  box: string;
  invitedBy: string;
  since: number;
  letIn: boolean;
  letInBy?: string;
  postTimes: number[];
}

export interface Team {
  id: string;
  name: string;
  parent?: string;
  group: string;
  members: string[];
  pages: string[];
  powers: TeamPower[];
  madeBy: string;
  keyIds: string[];
  /** The member list version: the code of the decision that last changed who is in the team. */
  version: string;
}

export interface Page {
  id: string;
  name: string;
  keeper: string;
  keyId: string;
  versions: { content: string | null; decision: string; at: number }[];
  version: string;
}

export interface Sub {
  id: string;
  name: string;
  parent?: string;
  team?: string;
  guests: boolean;
  openedBy: string;
}

export interface Post {
  code: string;
  number: number;
  author: string;
  subchat: string;
  replyTo?: string;
  time: number;
  text: string | null;
  hidden: boolean;
  hiddenBy?: string;
}

export interface GroupCount {
  id: string;
  name: string;
  members: string[];
  needed: number;
}

export interface Prop {
  code: string;
  no: number;
  number: number;
  title: string;
  author: string;
  change: Change;
  body: BodyRef;
  size: number;
  needed: number;
  electorate: string[] | null;
  groups: GroupCount[] | null;
  signers: Map<string, string>;
  status: ProposalStatus;
  time: number;
  endsAt: number;
  decidedAt?: number;
  decidedBy?: string;
  objections: string[];
  base?: string;
  slot?: string;
  newKeys?: { group?: string; team?: string; page?: string };
  /** What the proposal came from, such as a sub chat. */
  from?: string;
  /** For a page change: the text of the version it builds on. */
  baseContent?: string | null;
  /** For a page change decided after the page moved on: the merged text. */
  merged?: string;
  /** For a removal: its new group key reaches every remaining member and not the removed one. */
  keyOk?: boolean;
  undo?: (by: string, t: number) => void;
}

export interface EntryInfo {
  number: number;
  code: string;
  kind: string;
  by: string;
  prev: string[];
  time: number;
  accepted: boolean;
  reason?: string;
  readable: boolean;
  /** What the entry is about: the proposal of a signature or proposal, the sub chat of a post. */
  about?: string;
}

export interface S {
  id: string;
  started: boolean;
  name: string;
  meta: Record<string, unknown>;
  settings: Settings;
  constitutionText: string;
  constitutionVersion: string;
  groups: { id: string; name: string }[];
  members: Map<string, Member>;
  keyIndex: Map<string, { who: string; role: 'member' | 'guest' | 'helper' }>;
  guests: Map<string, Guest>;
  teams: Map<string, Team>;
  pages: Map<string, Page>;
  subchats: Map<string, Sub>;
  posts: Map<string, Post>;
  everHidden: Set<string>;
  proposals: Map<string, Prop>;
  propOrder: string[];
  slots: Map<string, Map<string, { proposal: string; entry: string }[]>>;
  /** A removal took effect without a new group key that reached every remaining member (P14, P16). */
  needNewKey: boolean;
  /** Every attempt to use a link code: the offer, the link entry and the new key. */
  linkUses: { offer: string; code: string; key: string }[];
  bodyCounts: Map<string, number>;
  pauses: Map<string, { until: number; decision: string }>;
  proofs: Proof[];
  invites: Map<string, { by: string; used: boolean }>;
  offers: Map<string, { member: string; expires: number; used: boolean }>;
  groupKeys: string[];
  currentGroupKey: string;
  guestKey: string;
  entries: EntryInfo[];
  refused: Refusal[];
  /** Version 0.2: the decision that closed the group, while it holds. */
  closedBy?: string;
}

/** What apply() needs from the copy: ways to open sealed parts. */
export interface Ctx {
  open(code: string, e: Entry): Record<string, unknown> | null;
  openAtt(code: string, e: Entry): string | null;
  openPage(code: string, page: string): string | null;
  /** True when entry `a` is an earlier entry that entry `b` builds on, directly or not. */
  isAncestor?(a: string, b: string): boolean;
  /**
   * From the last reading of the whole record: for each removed member, the entry where the removal took effect.
   * An entry of that member counts only if the removal builds on it (P14), whatever time it claims.
   */
  cuts?: Map<string, string>;
  /** From the last reading: for a link code that 2 keys used, the link entry that counts (or '' for neither). */
  linkWinners?: Map<string, string>;
  /** The versions this copy runs. With none named, the copy runs every version. */
  runs?: readonly ProtocolVersion[];
}

/** True when the group runs version 0.2 and this copy runs it too: then the rules of 0.2 apply (P18). */
export function rules02(s: S, ctx: Ctx): boolean {
  const p = s.settings.protocol;
  const is02 = (v: ProtocolVersion) => v.version === PROTOCOL_0_2.version && v.code === PROTOCOL_0_2.code;
  return is02(p) && (!ctx.runs || ctx.runs.some(is02));
}

export function emptyState(): S {
  return {
    id: '',
    started: false,
    name: '',
    meta: {},
    settings: defaultSettings({ version: '', code: '' }),
    constitutionText: '',
    constitutionVersion: '',
    groups: [],
    members: new Map(),
    keyIndex: new Map(),
    guests: new Map(),
    teams: new Map(),
    pages: new Map(),
    subchats: new Map(),
    posts: new Map(),
    everHidden: new Set(),
    proposals: new Map(),
    propOrder: [],
    slots: new Map(),
    needNewKey: false,
    linkUses: [],
    bodyCounts: new Map(),
    pauses: new Map(),
    proofs: [],
    invites: new Map(),
    offers: new Map(),
    groupKeys: [],
    currentGroupKey: '',
    guestKey: '',
    entries: [],
    refused: [],
  };
}

export function defaultSettings(protocol: { version: string; code: string }): Settings {
  return {
    rulePage: { ...MORE_THAN_HALF },
    constitution: { ...MORE_THAN_HALF },
    memberList: { ...MORE_THAN_HALF },
    hidePost: { ...MORE_THAN_HALF },
    subchats: 'any-member',
    proposalDays: 14,
    guests: { postsPerDay: 20, read: 'all' },
    relays: [],
    protocol: { ...protocol },
    helperPages: [],
  };
}

export const KIND_WORDS: Record<string, string> = {
  start: 'first entry',
  rekey: 'new group key',
  post: 'post',
  subchat: 'sub chat',
  propose: 'proposal',
  sign: 'signature',
  invite: 'invite',
  join: 'join as guest',
  letin: 'let a guest in',
  keys: 'keys for members',
  leave: 'leave',
  linkoffer: 'link offer',
  linkjoin: 'new key linked',
  answer: 'helper answer',
  draft: 'helper draft',
};

const FIELDS: Record<string, string[]> = {
  rekey: ['key'],
  start: ['name', 'meta', 'settings', 'constitutionText', 'rulesText', 'groups', 'founders', 'subchats', 'pages', 'teams', 'keys'],
  post: ['subchat', 'replyTo'],
  subchat: ['id', 'name', 'parent', 'team', 'guests'],
  propose: ['title', 'change', 'body', 'size', 'needed', 'base', 'newKeys', 'from'],
  sign: ['proposal'],
  invite: ['pub'],
  join: ['invite', 'name', 'key', 'proof'],
  letin: ['guest'],
  keys: [],
  leave: [],
  linkoffer: ['pub', 'expires', 'label'],
  linkjoin: ['offer', 'key', 'label', 'proof'],
  answer: ['replyTo'],
  draft: [],
};

const isStr = (x: unknown): x is string => typeof x === 'string';
const isKey = (x: unknown): x is { sign: string; box: string } =>
  !!x && typeof x === 'object' && isStr((x as { sign: unknown }).sign) && isStr((x as { box: unknown }).box);

export function guestId(signPub: string): string {
  return 'g' + hashText('guest ' + signPub).slice(0, 16);
}

/** The group a body belongs to; "group" with no id is the first group. */
function groupOf(s: S, id?: string): string {
  return id && s.groups.some((g) => g.id === id) ? id : s.groups[0]?.id ?? 'main';
}

function keeperGroup(s: S, keeper: string): string | null {
  if (keeper === 'group') return s.groups[0]?.id ?? null;
  if (s.groups.some((g) => g.id === keeper)) return keeper;
  return null;
}

export function activeMembers(s: S, group?: string): Member[] {
  return [...s.members.values()].filter((m) => m.status === 'member' && !m.helper && (group === undefined || m.group === group));
}

/** The number a kind of change needs in a group (P4, P12). */
export function kindThreshold(s: S, change: Change): Threshold {
  switch (change.type) {
    case 'member.add':
    case 'member.remove':
    case 'member.key':
    case 'helper.add':
      return s.settings.memberList;
    case 'constitution':
    case 'group.rename':
    case 'group.close':
      return s.settings.constitution;
    case 'hide':
    case 'pause':
      return s.settings.hidePost;
    case 'object': {
      const t = s.proposals.get(change.target);
      return t ? kindThreshold(s, t.change) : s.settings.rulePage;
    }
    default:
      return s.settings.rulePage;
  }
}

export interface Numbers {
  body: BodyRef;
  size: number;
  needed: number;
  electorate: string[] | null;
  groups: GroupCount[] | null;
}

/** The body, its size and the number needed, fixed at the moment of the proposal (P5). */
export function proposalNumbers(s: S, change: Change, body: BodyRef, author: string): Numbers | string {
  const authorMember = s.members.get(author);
  if (body.type === 'community') {
    if (s.groups.length < 2) return 'this record holds no community';
    const groups = s.groups.map((g) => {
      const members = activeMembers(s, g.id).map((m) => m.id);
      return { id: g.id, name: g.name, members, needed: needed(MORE_THAN_HALF, members.length) };
    });
    return { body: { type: 'community' }, size: groups.length, needed: needed(MORE_THAN_HALF, groups.length), electorate: null, groups };
  }
  if (body.type === 'team') {
    const team = s.teams.get(body.id);
    if (!team) return 'the team does not exist';
    if (!team.members.includes(author)) return 'only members of the team propose in the team';
    const electorate = team.members.filter((id) => s.members.get(id)?.status === 'member');
    return { body: { type: 'team', id: team.id }, size: electorate.length, needed: needed(MORE_THAN_HALF, electorate.length), electorate, groups: null };
  }
  const gid = groupOf(s, body.id ?? authorMember?.group);
  const electorate = activeMembers(s, gid).map((m) => m.id);
  return { body: { type: 'group', id: gid }, size: electorate.length, needed: needed(kindThreshold(s, change), electorate.length), electorate, groups: null };
}

/** The version a page or constitution change builds on. */
export function currentVersion(s: S, change: Change): string | undefined {
  if (change.type === 'page') return s.pages.get(change.page)?.version ?? 'new';
  if (change.type === 'constitution') return s.constitutionVersion;
  if (change.type === 'team.members') return s.teams.get(change.team)?.version ?? 'gone';
  return undefined;
}

/**
 * A decision changed who is in a team (or the team is gone): every open proposal on the members of that team
 * that names an older member list version closes as replaced, and never takes effect.
 */
function replaceRivals(s: S, team: string): void {
  const now = s.teams.get(team)?.version;
  for (const p of s.proposals.values()) {
    if (p.status === 'open' && p.change.type === 'team.members' && p.change.team === team && p.base !== now) p.status = 'replaced';
  }
}

/** The status of a proposal whose version moved on: a rival team list is replaced, a page change is out of date. */
function staleStatus(p: Prop): ProposalStatus {
  return p.change.type === 'team.members' ? 'replaced' : 'out-of-date';
}

function slotOf(change: Change, base: string | undefined): string | undefined {
  if (change.type === 'page') return `page:${change.page}@${base}`;
  if (change.type === 'constitution') return `constitution@${base}`;
  return undefined;
}

function checkSettings(x: unknown): string | null {
  if (!x || typeof x !== 'object') return 'the settings cannot be read';
  const st = x as Partial<Settings>;
  for (const k of ['rulePage', 'constitution', 'memberList', 'hidePost'] as const) {
    if (st[k] !== undefined && !isAllowedThreshold(st[k])) return 'it sets a number at or below half, which protocol0 refuses';
  }
  if (st.subchats !== undefined && st.subchats !== 'any-member' && st.subchats !== 'decision') return 'it names a rule for sub chats that does not exist';
  if (st.proposalDays !== undefined && !(typeof st.proposalDays === 'number' && st.proposalDays > 0 && st.proposalDays <= 365)) return 'it sets a lifetime that does not work';
  if (st.guests !== undefined && !(st.guests && typeof st.guests.postsPerDay === 'number' && st.guests.postsPerDay >= 0)) return 'it sets guest rules that do not work';
  if (st.relays !== undefined && !(Array.isArray(st.relays) && st.relays.every(isStr))) return 'it sets relays that do not work';
  if (st.helperPages !== undefined && !(Array.isArray(st.helperPages) && st.helperPages.every(isStr))) return 'it opens pages that do not work';
  if (st.protocol !== undefined && !(st.protocol && isStr(st.protocol.version) && isStr(st.protocol.code))) return 'it names a version that does not work';
  return null;
}

/** Checks the shape of a change and that the body may decide it. Returns the reason when not. */
export function checkChange(s: S, change: unknown, body: BodyRef, author: string, teamOnlyPower?: boolean, v02 = false): string | null {
  void teamOnlyPower;
  if (!change || typeof change !== 'object') return 'it names no change';
  const c = change as Change;
  const inTeam = body.type === 'team' ? s.teams.get(body.id) : undefined;
  const isCommunity = body.type === 'community';
  const teamNo = 'a team cannot decide this; only the group can';
  const communityNo = 'the community does not decide this';
  switch (c.type) {
    case 'member.add': {
      if (inTeam) return teamNo;
      if (isCommunity) return communityNo;
      if (!Array.isArray(c.people) || c.people.length === 0) return 'it names nobody to admit';
      const admitting = groupOf(s, (body as { id?: string }).id ?? s.members.get(author)?.group);
      for (const p of c.people) {
        if (!p || !isStr(p.name) || !isKey(p.key)) return 'a person to admit is not named well';
        if ('email' in p) return 'no entry holds an email; a member is a name and a list of keys';
        if (p.group !== undefined && p.group !== admitting) return 'a group admits members only to itself; a new group joins by a community decision';
        if (p.guest !== undefined) {
          const g = s.guests.get(p.guest);
          if (!g) return 'it names a guest who does not exist';
          if (g.key !== p.key.sign) return 'the key does not belong to that guest';
        } else if (s.keyIndex.has(p.key.sign)) return 'that key is already in the group';
      }
      return null;
    }
    case 'member.remove': {
      if (inTeam) return teamNo;
      if (isCommunity) return communityNo;
      const m = s.members.get(c.member);
      if (!m || m.status !== 'member') return 'it names no current member';
      if (m.group !== groupOf(s, (body as { id?: string }).id ?? s.members.get(author)?.group)) return 'a group removes only its own members';
      return null;
    }
    case 'member.key': {
      if (inTeam) return teamNo;
      if (isCommunity) return communityNo;
      const m = s.members.get(c.member);
      if (!m || m.status !== 'member') return 'it names no current member';
      if (m.group !== groupOf(s, (body as { id?: string }).id ?? s.members.get(author)?.group)) return 'a group gives keys only to its own members';
      if (!isKey(c.key) || s.keyIndex.has(c.key.sign)) return 'the new key is not usable';
      return null;
    }
    case 'helper.add': {
      if (inTeam) return teamNo;
      if (isCommunity) return communityNo;
      if (!isStr(c.name) || !isKey(c.key) || s.keyIndex.has(c.key.sign)) return 'the helper is not named well';
      if (c.powers !== undefined && !(Array.isArray(c.powers) && c.powers.every((p) => p === 'answer' || p === 'draft'))) return 'a helper can only have the powers answer and draft';
      return null;
    }
    case 'page': {
      if (!isStr(c.page) || !isStr(c.content)) return 'the page change is not named well';
      if (c.page === 'constitution') return 'the constitution changes only by a change of the constitution';
      const page = s.pages.get(c.page);
      if (!page) {
        if (inTeam) return 'a team changes only the pages it keeps';
        if (!isStr(c.name)) return 'a new page needs a name';
        if (isCommunity) return null;
        return null;
      }
      if (page.keeper === 'community') return isCommunity ? null : 'only the community changes this page';
      const kg = keeperGroup(s, page.keeper);
      if (kg) {
        if (isCommunity || inTeam) return 'only the group that keeps this page changes it';
        if (body.type === 'group' && groupOf(s, body.id) !== kg) return 'only the group that keeps this page changes it';
        return null;
      }
      // kept by a team
      if (!inTeam || inTeam.id !== page.keeper) return `only the team that keeps this page changes it`;
      if (!inTeam.powers.includes('keep-pages')) return 'this team has no power to keep pages';
      return null;
    }
    case 'constitution': {
      if (inTeam) return teamNo;
      if (s.groups.length > 1 ? !isCommunity : isCommunity) return s.groups.length > 1 ? 'in a community, the community changes the constitution' : communityNo;
      if (c.settings === undefined && c.text === undefined) return 'it changes nothing';
      if (c.settings !== undefined) {
        const bad = checkSettings(c.settings);
        if (bad) return bad;
      }
      if (c.text !== undefined && !isStr(c.text)) return 'the text is broken';
      return null;
    }
    case 'team.create': {
      if (inTeam) return teamNo;
      if (isCommunity) return communityNo;
      const r = c.team;
      if (!r || !isStr(r.id) || !isStr(r.name) || !Array.isArray(r.members) || !Array.isArray(r.pages) || !Array.isArray(r.powers)) return 'the team is not named well';
      if (s.teams.has(r.id)) return 'a team with that id exists';
      if (r.members.length === 0) return 'a team needs members';
      for (const id of r.members) if (s.members.get(id)?.status !== 'member' || s.members.get(id)?.helper) return 'every member of a team must be a member of the group';
      if (new Set(r.members).size !== r.members.length) return 'a member is named twice';
      for (const p of r.pages) {
        const page = s.pages.get(p);
        if (!page) return 'the team names a page that does not exist';
        if (p === 'constitution' || p === 'rules') return 'the constitution and the rule book stay with the group';
      }
      for (const p of r.powers) if (p !== 'keep-pages' && p !== 'hide-post' && p !== 'pause-member') return 'a team has only 3 powers';
      if (r.parent !== undefined) {
        const parent = s.teams.get(r.parent);
        if (!parent) return 'the parent team does not exist';
        if (parent.parent !== undefined) return 'a team can hold a team only 2 levels deep';
      }
      return null;
    }
    case 'team.members': {
      if (inTeam) return 'only the group changes who is in a team';
      if (isCommunity) return communityNo;
      if (!s.teams.has(c.team)) return 'the team does not exist';
      if (!Array.isArray(c.members) || c.members.length === 0) return 'a team needs members';
      for (const id of c.members) if (s.members.get(id)?.status !== 'member' || s.members.get(id)?.helper) return 'every member of a team must be a member of the group';
      return null;
    }
    case 'subchat': {
      if (inTeam || isCommunity) return teamNo;
      if (!isStr(c.name)) return 'a sub chat needs a name';
      if (c.parent !== undefined && !s.subchats.has(c.parent)) return 'the parent sub chat does not exist';
      if (c.team !== undefined && !s.teams.has(c.team)) return 'the team does not exist';
      return null;
    }
    case 'hide': {
      if (isCommunity) return communityNo;
      if (inTeam && !inTeam.powers.includes('hide-post')) return 'this team has no power to hide a post';
      const p = s.posts.get(c.post);
      if (!p) return 'it names a post that does not exist';
      if (p.hidden) return 'the post is hidden already';
      return null;
    }
    case 'pause': {
      if (isCommunity) return communityNo;
      if (inTeam && !inTeam.powers.includes('pause-member')) return 'this team has no power to pause a member';
      const m = s.members.get(c.member);
      if (!m || m.status !== 'member') return 'it names no current member';
      if (!(typeof c.days === 'number' && Number.isInteger(c.days) && c.days >= 1 && c.days <= 30)) return 'a pause lasts from 1 to 30 days';
      return null;
    }
    case 'object': {
      const t = s.proposals.get(c.target);
      if (!t) return 'it objects to a proposal that does not exist';
      if (t.change.type === 'object') return 'an objection cannot be objected to; write a new proposal';
      if (!isStr(c.reason)) return 'an objection needs a reason';
      if (t.status !== 'open' && t.status !== 'decided') return 'that proposal is no longer open or in effect';
      const hearing = t.body.type === 'community' ? 'community' : 'group';
      if (hearing === 'community' ? !isCommunity : body.type !== 'group') return 'an objection is heard by the group, or by the community for a community decision';
      if (hearing === 'group') {
        // The group that made the decision hears it: the group itself, or the group that the team belongs to.
        const owner = t.body.type === 'team' ? s.teams.get(t.body.id)?.group : groupOf(s, (t.body as { id?: string }).id);
        if (owner !== groupOf(s, (body as { id?: string }).id ?? s.members.get(author)?.group)) return 'an objection is heard by the group that made the decision';
      }
      if (c.forGuest !== undefined && !s.guests.has(c.forGuest)) return 'it names a guest who does not exist';
      return null;
    }
    case 'group.add': {
      if (!isCommunity) return 'only the community admits a group';
      if (!c.group || !isStr(c.group.id) || !isStr(c.group.name) || s.groups.some((g) => g.id === c.group.id)) return 'the new group is not named well';
      if (!Array.isArray(c.people) || c.people.length === 0) return 'a new group needs members';
      for (const p of c.people) if (!p || !isStr(p.name) || 'email' in p || !isKey(p.key) || s.keyIndex.has(p.key.sign)) return 'a person of the new group is not named well';
      return null;
    }
    case 'group.rename':
    case 'group.close': {
      // A group on version 0.1 refuses these 2 kinds, the same as a copy that runs only 0.1.
      if (!v02) return 'it names a change that does not exist';
      if (inTeam) return teamNo;
      if (s.groups.length > 1 ? !isCommunity : isCommunity) return s.groups.length > 1 ? 'in a community, the community decides this' : communityNo;
      if (c.type === 'group.close') return s.closedBy ? 'the group is closed already' : null;
      if (!isStr(c.name)) return 'the new name is not named well';
      const n = [...c.name.trim()].length;
      if (n < 1 || n > 60) return 'a name has 1 to 60 characters';
      return null;
    }
    default:
      return 'it names a change that does not exist';
  }
}

function addMember(s: S, m: Member): void {
  s.members.set(m.id, m);
  for (const k of m.keys) s.keyIndex.set(k, { who: m.id, role: m.helper ? 'helper' : 'member' });
}

/** Applies a decided change. Returns how to undo it, for an objection (P7). */
function applyChange(s: S, p: Prop, e: Entry, code: string, ctx: Ctx): (by: string, t: number) => void {
  const c = p.change;
  const t = e.t;
  switch (c.type) {
    case 'member.add': {
      const added: string[] = [];
      for (const person of c.people) {
        if (person.guest !== undefined) {
          const g = s.guests.get(person.guest);
          if (!g) continue;
          const id = memberId(g.key);
          s.guests.delete(g.id);
          s.keyIndex.delete(g.key);
          addMember(s, { id, name: g.name, keys: [g.key], boxes: { [g.key]: g.box }, helper: false, powers: [], status: 'member', group: groupOf(s, (p.body as { id?: string }).id), invitedBy: g.invitedBy, since: t });
          added.push(id);
        } else {
          const id = memberId(person.key.sign);
          addMember(s, { id, name: person.name, keys: [person.key.sign], boxes: { [person.key.sign]: person.key.box }, helper: false, powers: [], status: 'member', group: groupOf(s, person.group ?? (p.body as { id?: string }).id), since: t });
          added.push(id);
        }
      }
      return () => {
        for (const id of added) {
          const m = s.members.get(id);
          if (m) m.status = 'removed';
        }
      };
    }
    case 'member.remove': {
      const m = s.members.get(c.member)!;
      m.status = 'removed';
      m.removedAt = code;
      s.pauses.delete(m.id);
      if (p.keyOk && p.newKeys?.group && !s.groupKeys.includes(p.newKeys.group)) {
        s.groupKeys.push(p.newKeys.group);
        s.currentGroupKey = p.newKeys.group;
      } else s.needNewKey = true;
      return () => {
        m.status = 'member';
        m.removedAt = undefined;
      };
    }
    case 'member.key': {
      const m = s.members.get(c.member)!;
      m.keys.push(c.key.sign);
      m.boxes[c.key.sign] = c.key.box;
      s.keyIndex.set(c.key.sign, { who: m.id, role: m.helper ? 'helper' : 'member' });
      return () => {
        m.keys = m.keys.filter((k) => k !== c.key.sign);
        s.keyIndex.delete(c.key.sign);
      };
    }
    case 'helper.add': {
      const id = memberId(c.key.sign);
      addMember(s, { id, name: c.name, keys: [c.key.sign], boxes: { [c.key.sign]: c.key.box }, helper: true, powers: c.powers ?? ['answer', 'draft'], status: 'member', group: groupOf(s), since: t });
      return () => {
        const m = s.members.get(id);
        if (m) m.status = 'removed';
      };
    }
    case 'page': {
      const content = p.merged ?? ctx.openPage(p.code, c.page);
      let page = s.pages.get(c.page);
      if (!page) {
        const keeper = p.body.type === 'team' ? p.body.id : p.body.type === 'community' ? 'community' : c.keeper ?? 'group';
        page = { id: c.page, name: c.name ?? c.page, keeper, keyId: p.newKeys?.page ?? '', versions: [], version: 'new' };
        s.pages.set(page.id, page);
      }
      const pg = page;
      const before = pg.versions[pg.versions.length - 1]?.content ?? null;
      pg.versions.push({ content, decision: p.code, at: t });
      pg.version = p.code;
      if (c.name && pg.versions.length > 1) pg.name = c.name;
      return (by, at) => {
        pg.versions.push({ content: before, decision: by, at });
        pg.version = by;
      };
    }
    case 'constitution': {
      const prevSettings = structuredClone(s.settings);
      const prevText = s.constitutionText;
      if (c.settings) s.settings = { ...s.settings, ...structuredClone(c.settings), guests: { ...s.settings.guests, ...(c.settings.guests ?? {}) } };
      if (c.text !== undefined) s.constitutionText = c.text;
      s.constitutionVersion = p.code;
      const cp = s.pages.get('constitution');
      if (cp) {
        cp.versions.push({ content: s.constitutionText, decision: p.code, at: t });
        cp.version = p.code;
      }
      return (by, at) => {
        s.settings = prevSettings;
        s.constitutionText = prevText;
        s.constitutionVersion = by;
        if (cp) {
          cp.versions.push({ content: prevText, decision: by, at });
          cp.version = by;
        }
      };
    }
    case 'team.create': {
      const r = c.team;
      const prevKeepers = r.pages.map((id) => [id, s.pages.get(id)!.keeper] as const);
      s.teams.set(r.id, { id: r.id, name: r.name, parent: r.parent, group: groupOf(s, (p.body as { id?: string }).id), members: [...r.members], pages: [...r.pages], powers: [...r.powers], madeBy: p.code, keyIds: p.newKeys?.team ? [p.newKeys.team] : [], version: p.code });
      for (const id of r.pages) s.pages.get(id)!.keeper = r.id;
      return () => {
        s.teams.delete(r.id);
        replaceRivals(s, r.id);
        for (const [id, k] of prevKeepers) {
          const pg = s.pages.get(id);
          if (pg) pg.keeper = k;
        }
      };
    }
    case 'team.members': {
      const team = s.teams.get(c.team)!;
      const prev = team.members;
      team.members = [...c.members];
      team.version = p.code;
      if (p.newKeys?.team) team.keyIds.push(p.newKeys.team);
      replaceRivals(s, team.id);
      return (by) => {
        team.members = prev;
        team.version = by;
        replaceRivals(s, team.id);
      };
    }
    case 'subchat': {
      const id = 's' + p.code.slice(0, 12);
      s.subchats.set(id, { id, name: c.name, parent: c.parent, team: c.team, guests: !!c.guests, openedBy: p.code });
      return () => {
        s.subchats.delete(id);
      };
    }
    case 'hide': {
      const post = s.posts.get(c.post)!;
      post.hidden = true;
      post.hiddenBy = p.code;
      post.text = null;
      s.everHidden.add(post.code);
      return () => {
        post.hidden = false;
        post.hiddenBy = undefined;
      };
    }
    case 'pause': {
      s.pauses.set(c.member, { until: t + c.days * DAY, decision: p.code });
      return () => {
        if (s.pauses.get(c.member)?.decision === p.code) s.pauses.delete(c.member);
      };
    }
    case 'object': {
      const target = s.proposals.get(c.target)!;
      if (target.status === 'open') target.status = 'stopped';
      else if (target.status === 'decided') {
        target.undo?.(p.code, t);
        target.status = 'undone';
      }
      return () => {};
    }
    case 'group.rename': {
      const before = s.name;
      s.name = c.name.trim();
      return () => {
        s.name = before;
      };
    }
    case 'group.close': {
      s.closedBy = p.code;
      return () => {
        if (s.closedBy === p.code) s.closedBy = undefined;
      };
    }
    case 'group.add': {
      s.groups.push({ id: c.group.id, name: c.group.name });
      const added: string[] = [];
      for (const person of c.people) {
        const id = memberId(person.key.sign);
        addMember(s, { id, name: person.name, keys: [person.key.sign], boxes: { [person.key.sign]: person.key.box }, helper: false, powers: [], status: 'member', group: c.group.id, since: t });
        added.push(id);
      }
      return () => {
        for (const id of added) {
          const m = s.members.get(id);
          if (m) m.status = 'removed';
        }
        s.groups = s.groups.filter((g) => g.id !== c.group.id);
      };
    }
  }
  void code;
  return () => {};
}

export function groupsSigned(p: Prop): number {
  if (!p.groups) return 0;
  return p.groups.filter((g) => g.members.filter((m) => p.signers.has(m)).length >= g.needed).length;
}

function reached(p: Prop): boolean {
  if (p.groups) return groupsSigned(p) >= p.needed;
  return p.signers.size >= p.needed;
}

/** The text of a page now, for merges. */
function pageText(s: S, id: string): string | null {
  const pg = s.pages.get(id);
  return pg ? pg.versions[pg.versions.length - 1]?.content ?? null : '';
}

/**
 * When a page changed since the proposal was written, the proposal's line changes are applied to the newer
 * version if they touch other lines. Returns false when they touch the same lines (the proposal is out of date).
 */
function rebase(s: S, p: Prop): boolean {
  if (p.base === undefined || currentVersion(s, p.change) === p.base) return true;
  if (p.change.type !== 'page' || p.baseContent == null) return false;
  const now = pageText(s, p.change.page);
  if (now === null) return false;
  const merged = merge3(p.baseContent, now, p.change.content);
  if (merged === null) return false;
  p.merged = merged;
  return true;
}

/** 2 page proposals from the same version clash when their line changes touch the same lines. */
function clash(a: Prop, b: Prop): boolean {
  if (a.change.type !== 'page' || b.change.type !== 'page' || a.baseContent == null) return true;
  return merge3(a.baseContent, a.change.content, b.change.content) === null;
}

function decide(s: S, p: Prop, code: string, e: Entry, ctx: Ctx): void {
  if (!rebase(s, p)) {
    p.status = staleStatus(p);
    return;
  }
  p.status = 'decided';
  p.decidedAt = e.t;
  p.decidedBy = code;
  p.undo = applyChange(s, p, e, code, ctx);
}

/** Counts 1 signature of a member. Returns a reason when the signature is refused. */
function countSignature(s: S, p: Prop, mid: string, code: string, e: Entry, ctx: Ctx): string | null {
  const inBody = p.electorate ? p.electorate.includes(mid) : (p.groups ?? []).some((g) => g.members.includes(mid));
  if (!inBody) return 'the signer is not a member of the body that decides';
  if (e.t > p.endsAt) return 'the proposal ended before this signature';
  if (p.signers.has(mid)) return null;
  if (p.slot) {
    const map = s.slots.get(p.slot) ?? new Map<string, { proposal: string; entry: string }[]>();
    const earlier = map.get(mid) ?? [];
    const other = earlier.find((x) => x.proposal !== p.code && clash(s.proposals.get(x.proposal)!, p));
    if (other) {
      const m = s.members.get(mid);
      s.proofs.push({ member: mid, entries: [other.entry, code], what: `${m?.name ?? mid} signed 2 versions of the same proposal` });
      return null;
    }
    map.set(mid, [...earlier, { proposal: p.code, entry: code }]);
    s.slots.set(p.slot, map);
  }
  p.signers.set(mid, code);
  if (p.status === 'open' && reached(p)) decide(s, p, code, e, ctx);
  return null;
}

/** True when a new group key is shared in this entry with every remaining member, and with no box of the removed member. */
function newKeyReaches(s: S, gk: unknown, e: Entry, removedId: string | null): boolean {
  if (!isStr(gk) || s.groupKeys.includes(gk)) return false;
  const sent = new Set((e.shares ?? []).filter((x) => x.key === gk).map((x) => x.to));
  for (const m of s.members.values()) {
    const boxes = m.keys.map((k) => m.boxes[k]).filter(isStr);
    if (m.id === removedId || m.status === 'removed') {
      if (boxes.some((b) => sent.has(b))) return false;
      continue;
    }
    if (m.status !== 'member' || m.helper) continue;
    if (boxes.some((b) => !sent.has(b))) return false;
  }
  return true;
}

function sealAllowed(s: S, seal: string): boolean {
  if (seal.startsWith('k:')) {
    const id = seal.slice(2);
    return s.groupKeys.includes(id) || id === s.guestKey;
  }
  if (seal.startsWith('door:')) return s.groupKeys.includes(seal.slice(5));
  return false;
}

export interface ApplyResult {
  accepted: boolean;
  reason?: string;
  readable: boolean;
}

/** Reads 1 entry into the state. Every copy runs exactly this, in the same order. */
export function apply(s: S, code: string, e: Entry, number: number, ctx: Ctx): ApplyResult {
  const info: EntryInfo = { number, code, kind: 'sealed', by: e.by, prev: e.prev, time: e.t, accepted: true, readable: false };
  s.entries.push(info);
  const refuse = (reason: string): ApplyResult => {
    info.accepted = false;
    info.reason = reason;
    s.refused.push({ number, code, by: nameOfKey(s, e.by), reason });
    return { accepted: false, reason, readable: info.readable };
  };

  if (!s.started) {
    const body = e.prev.length === 0 ? ctx.open(code, e) : null;
    if (!body) return { accepted: true, readable: false };
    info.readable = true;
    info.kind = KIND_WORDS.start;
    const failed = startRecord(s, code, e, body);
    if (failed) return refuse(failed.reason ?? 'the first entry does not start a group');
    startPages(s, code, e, body, ctx);
    return { accepted: true, readable: true };
  }
  if (e.prev.length === 0) return refuse('it claims to be a first entry');

  const rekeySeal = s.needNewKey && e.seal.startsWith('k:') && !s.groupKeys.includes(e.seal.slice(2)) && (e.shares ?? []).some((x) => x.key === e.seal.slice(2));
  if (!rekeySeal && !sealAllowed(s, e.seal)) return refuse('it is not sealed with a key of this group');
  const body = ctx.open(code, e);
  if (body === null) return { accepted: true, readable: false };
  info.readable = true;
  const kind = body.kind;
  if (!isStr(kind) || !(kind in FIELDS) || kind === 'start') return refuse('it is a kind of entry that does not exist');
  info.kind = KIND_WORDS[kind];
  if (kind === 'sign' && isStr(body.proposal)) info.about = body.proposal;
  if (kind === 'propose') info.about = code;
  if (kind === 'post' && isStr(body.subchat)) info.about = body.subchat;
  if (kind === 'answer') info.about = 'helper';
  for (const k of Object.keys(body)) if (k !== 'kind' && !FIELDS[kind].includes(k)) return refuse(`it holds a field "${k}" that this kind of entry does not have`);
  if (rekeySeal && kind !== 'rekey') return refuse('it is not sealed with a key of this group');

  // Version 0.2: a closed group takes no new entry except an objection to the closing and its signatures (P14).
  if (s.closedBy) {
    const closing = s.closedBy;
    const isObjection = (c: unknown) => !!c && typeof c === 'object' && (c as Change).type === 'object' && (c as { target?: unknown }).target === closing;
    const allowed =
      (kind === 'propose' && isObjection(body.change)) ||
      (kind === 'sign' && isStr(body.proposal) && isObjection(s.proposals.get(body.proposal)?.change));
    if (!allowed) return refuse(`the group is closed by decision ${s.proposals.get(closing)?.no ?? ''}; only an objection to that decision and its signatures count`.replace(' ;', ';'));
  }

  const role = s.keyIndex.get(e.by);

  // Entries from keys that are not on the list yet: joining with a code, or linking a new key.
  if (!role) {
    if (kind === 'join') return doJoin(s, code, e, body, refuse);
    if (kind === 'linkjoin') return doLinkJoin(s, code, e, body, refuse, ctx);
    return refuse('it is signed by a key that is not on the member list');
  }
  if (kind === 'join' || kind === 'linkjoin') return refuse('this key is already in the group');

  if (role.role === 'guest') {
    const g = s.guests.get(role.who);
    if (!g) return refuse('it is signed by a key that is not on the member list');
    if (kind === 'sign') return refuse('a guest has no signature');
    if (kind === 'propose') return refuse('a guest cannot propose; a member writes it for the guest');
    if (kind !== 'post') return refuse('a guest may not write this kind of entry');
    if (!g.letIn) return refuse('the guest was not let in yet');
    const sub = s.subchats.get(body.subchat as string);
    if (!sub) return refuse('the sub chat does not exist');
    if (!sub.guests) return refuse('guests post only in sub chats open to guests');
    const recent = g.postTimes.filter((x) => x > e.t - DAY);
    if (recent.length >= s.settings.guests.postsPerDay) return refuse(`the guest already wrote ${s.settings.guests.postsPerDay} posts in 24 hours`);
    g.postTimes.push(e.t);
    addPost(s, code, e, number, body, g.id, ctx);
    return { accepted: true, readable: true };
  }

  const m = s.members.get(role.who)!;
  if (m.status === 'removed') return refuse('it is signed with the key of a removed member');
  // P14: a removed member's entry counts only if the removal builds on it, whatever time it claims.
  const cut = ctx.cuts?.get(m.id);
  if (cut && code !== cut && ctx.isAncestor && !ctx.isAncestor(code, cut)) return refuse('it is signed by a removed member, on a branch that the removal does not build on');
  // P6: leaving takes no signature back. Only an entry that builds on the leave is written after it.
  if (m.status === 'left' && (!m.leftAt || !ctx.isAncestor || ctx.isAncestor(m.leftAt, code))) return refuse('it is signed by a member who left the group');

  if (role.role === 'helper') {
    if (kind !== 'answer' && kind !== 'draft') return refuse(kind === 'sign' ? 'a helper has no signature' : 'a helper may not write this kind of entry');
    if (!m.powers.includes(kind)) return refuse('this helper has no power for this kind of entry');
    if (kind === 'answer') addPost(s, code, e, number, { subchat: 'helper', replyTo: body.replyTo }, m.id, ctx);
    return { accepted: true, readable: true };
  }

  switch (kind) {
    case 'post': {
      const sub = s.subchats.get(body.subchat as string);
      if (!sub) return refuse('the sub chat does not exist');
      if (sub.team !== undefined && !s.teams.get(sub.team)?.members.includes(m.id)) return refuse('only members of the team post in its talk');
      const pause = s.pauses.get(m.id);
      if (pause && e.t < pause.until) return refuse(`a pause holds until ${new Date(pause.until).toISOString().slice(0, 10)}`);
      if (body.replyTo !== undefined && !s.posts.has(body.replyTo as string)) return refuse('it answers a post that does not exist');
      addPost(s, code, e, number, body, m.id, ctx);
      return { accepted: true, readable: true };
    }
    case 'subchat': {
      if (s.settings.subchats !== 'any-member') return refuse('the constitution asks for a decision to open a sub chat');
      if (!isStr(body.id) || !isStr(body.name)) return refuse('the sub chat is not named well');
      if (s.subchats.has(body.id) || body.id === 'helper') return refuse('a sub chat with that id exists');
      if (body.parent !== undefined && !s.subchats.has(body.parent as string)) return refuse('the parent sub chat does not exist');
      if (body.team !== undefined && !s.teams.get(body.team as string)?.members.includes(m.id)) return refuse('only members of the team open a sub chat in it');
      s.subchats.set(body.id, { id: body.id, name: body.name, parent: body.parent as string | undefined, team: body.team as string | undefined, guests: !!body.guests, openedBy: code });
      return { accepted: true, readable: true };
    }
    case 'propose':
      return doPropose(s, code, e, number, body, m, refuse, ctx, rules02(s, ctx));
    case 'sign': {
      const p = s.proposals.get(body.proposal as string);
      if (!p) return refuse('it names a proposal that does not exist');
      const why = countSignature(s, p, m.id, code, e, ctx);
      if (why) return refuse(why);
      return { accepted: true, readable: true };
    }
    case 'invite': {
      if (!isStr(body.pub) || s.invites.has(body.pub)) return refuse('the invite is not usable');
      s.invites.set(body.pub, { by: m.id, used: false });
      return { accepted: true, readable: true };
    }
    case 'letin': {
      const g = s.guests.get(body.guest as string);
      if (!g) return refuse('it names a guest who does not exist');
      if (!g.letIn) {
        g.letIn = true;
        g.letInBy = m.id;
      }
      return { accepted: true, readable: true };
    }
    case 'keys':
      return { accepted: true, readable: true };
    case 'leave':
      m.status = 'left';
      m.leftAt = code;
      return { accepted: true, readable: true };
    case 'rekey': {
      // After a removal whose new key did not reach every remaining member: a remaining member makes it.
      if (!s.needNewKey) return refuse('the group needs no new key now');
      if (!rekeySeal || body.key !== e.seal.slice(2)) return refuse('a new group key must seal its own entry');
      if (!newKeyReaches(s, body.key, e, null)) return refuse('a new group key must reach every remaining member and no removed member');
      s.groupKeys.push(body.key as string);
      s.currentGroupKey = body.key as string;
      s.needNewKey = false;
      return { accepted: true, readable: true };
    }
    case 'linkoffer': {
      if (!isStr(body.pub) || typeof body.expires !== 'number' || s.offers.has(body.pub)) return refuse('the link offer is not usable');
      const expires = Math.min(body.expires, e.t + LINK_MINUTES * 60_000);
      s.offers.set(body.pub, { member: m.id, expires, used: false });
      return { accepted: true, readable: true };
    }
    default:
      return refuse('a member may not write this kind of entry');
  }
}

function nameOfKey(s: S, key: string): string {
  const r = s.keyIndex.get(key);
  if (!r) return key.slice(0, 6);
  return (r.role === 'guest' ? s.guests.get(r.who)?.name : s.members.get(r.who)?.name) ?? key.slice(0, 6);
}

function addPost(s: S, code: string, e: Entry, number: number, body: Record<string, unknown>, author: string, ctx: Ctx): void {
  s.posts.set(code, {
    code,
    number,
    author,
    subchat: body.subchat as string,
    replyTo: body.replyTo as string | undefined,
    time: e.t,
    text: s.everHidden.has(code) ? null : ctx.openAtt(code, e) ?? (e.att ? null : ''),
    hidden: false,
  });
}

function startRecord(s: S, code: string, e: Entry, b: Record<string, unknown>): ApplyResult | null {
  const fail = (reason: string): ApplyResult => ({ accepted: false, reason, readable: true });
  if (b.kind !== 'start') return fail('the first entry is not a start');
  const founders = b.founders as { name: string; key: { sign: string; box: string }; group?: string }[];
  if (!Array.isArray(founders) || founders.length === 0 || founders[0].key?.sign !== e.by) return fail('the first entry is not signed by its first founder');
  if (founders.some((f) => !f || typeof f !== 'object' || 'email' in f)) return fail('no entry holds an email; a member is a name and a list of keys');
  const settings = b.settings as Settings;
  const bad = checkSettings(settings);
  if (bad || !settings.protocol) return fail(bad ?? 'the first entry names no version of protocol0');
  const keys = b.keys as { group: string; guest: string };
  if (!keys || e.seal !== 'k:' + keys.group) return fail('the first entry is not sealed with its group key');
  s.started = true;
  s.id = code;
  s.name = String(b.name ?? '');
  s.meta = (b.meta as Record<string, unknown>) ?? {};
  s.settings = { ...defaultSettings(settings.protocol), ...settings, guests: { ...defaultSettings(settings.protocol).guests, ...(settings.guests ?? {}) } };
  s.constitutionText = String(b.constitutionText ?? '');
  s.constitutionVersion = code;
  // A copy of each group: group.add pushes onto this list, and the body of the first entry stays as it was written.
  s.groups = ((b.groups as { id: string; name: string }[]) ?? []).map((g) => ({ id: g.id, name: g.name }));
  s.groupKeys = [keys.group];
  s.currentGroupKey = keys.group;
  s.guestKey = keys.guest;
  for (const f of founders) {
    const id = memberId(f.key.sign);
    addMember(s, { id, name: f.name, keys: [f.key.sign], boxes: { [f.key.sign]: f.key.box }, helper: false, powers: [], status: 'member', group: groupOf(s, f.group), since: e.t });
  }
  for (const sub of (b.subchats as Sub[]) ?? []) s.subchats.set(sub.id, { id: sub.id, name: sub.name, parent: sub.parent, team: sub.team, guests: !!sub.guests, openedBy: code });
  return null;
}

/** The page contents of the first entry need the page keys, so the copy fills them in after start. */
export function startPages(s: S, code: string, e: Entry, b: Record<string, unknown>, ctx: Ctx): void {
  for (const p of (b.pages as { id: string; name: string; keeper: string; keyId: string }[]) ?? []) {
    const content = ctx.openPage(code, p.id);
    const keeper = p.keeper === 'group' ? 'group' : p.keeper;
    s.pages.set(p.id, { id: p.id, name: p.name, keeper, keyId: p.keyId, versions: [{ content, decision: code, at: e.t }], version: code });
  }
  for (const r of (b.teams as (Team & { keyId: string })[]) ?? []) {
    s.teams.set(r.id, { id: r.id, name: r.name, parent: r.parent, group: s.groups[0]?.id ?? 'main', members: [...r.members], pages: [...r.pages], powers: [...r.powers], madeBy: code, keyIds: [r.keyId], version: code });
    for (const id of r.pages) {
      const pg = s.pages.get(id);
      if (pg) pg.keeper = r.id;
    }
  }
}

type Refuse = (reason: string) => ApplyResult;

function doJoin(s: S, code: string, e: Entry, b: Record<string, unknown>, refuse: Refuse): ApplyResult {
  const inv = s.invites.get(b.invite as string);
  if (!inv) return refuse('no invite matches this code');
  if (inv.used) return refuse('the invite code was used already');
  if (!isKey(b.key) || b.key.sign !== e.by || !isStr(b.name) || !isStr(b.proof)) return refuse('the join is not filled in well');
  if (!verifyText(`join ${s.id} ${e.by}`, b.proof, b.invite as string)) return refuse('the code was not proved');
  inv.used = true;
  const id = guestId(e.by);
  s.guests.set(id, { id, name: b.name, key: e.by, box: b.key.box, invitedBy: inv.by, since: e.t, letIn: false, postTimes: [] });
  s.keyIndex.set(e.by, { who: id, role: 'guest' });
  void code;
  return { accepted: true, readable: true };
}

function doLinkJoin(s: S, code: string, e: Entry, b: Record<string, unknown>, refuse: Refuse, ctx: Ctx): ApplyResult {
  const offer = s.offers.get(b.offer as string);
  if (!offer) return refuse('no link offer matches this code');
  if (isStr(b.offer) && isKey(b.key) && b.key.sign === e.by) s.linkUses.push({ offer: b.offer, code, key: e.by });
  // A code that 2 keys used counts for the use that another key built on first, or for neither (P2, P6).
  const winner = ctx.linkWinners?.get(b.offer as string);
  if (winner !== undefined && winner !== code) return refuse('2 keys used this link code, and this use is not the one the group built on');
  if (offer.used) return refuse('the link code was used already');
  if (e.t > offer.expires) return refuse('the link code ran out after 10 minutes');
  if (!isKey(b.key) || b.key.sign !== e.by || !isStr(b.proof)) return refuse('the link is not filled in well');
  if (!verifyText(`link ${s.id} ${e.by}`, b.proof, b.offer as string)) return refuse('the code was not proved');
  const m = s.members.get(offer.member);
  if (!m || m.status !== 'member') return refuse('the member who offered the link is no longer a member');
  offer.used = true;
  m.keys.push(e.by);
  m.boxes[e.by] = b.key.box;
  s.keyIndex.set(e.by, { who: m.id, role: m.helper ? 'helper' : 'member' });
  return { accepted: true, readable: true };
}

function doPropose(s: S, code: string, e: Entry, number: number, b: Record<string, unknown>, m: Member, refuse: Refuse, ctx: Ctx, v02: boolean): ApplyResult {
  if (!isStr(b.title)) return refuse('a proposal needs a title');
  if (b.from !== undefined && !isStr(b.from)) return refuse('it names a source that is not usable');
  const body = b.body as BodyRef;
  if (!body || (body.type !== 'group' && body.type !== 'team' && body.type !== 'community')) return refuse('it names no deciding body');
  const change = b.change as Change;
  // A leave that this proposal does not build on has not happened yet for it (P6): that member still counts.
  const unseen = [...s.members.values()].filter((x) => x.status === 'left' && x.leftAt && ctx.isAncestor && !ctx.isAncestor(x.leftAt, code));
  for (const x of unseen) x.status = 'member';
  const why = checkChange(s, change, body, m.id, undefined, v02);
  const nums = proposalNumbers(s, change, body, m.id);
  for (const x of unseen) x.status = 'left';
  if (why) return refuse(why);
  if (typeof nums === 'string') return refuse(nums);
  const size = b.size as number;
  const need = b.needed as number;
  if (typeof size !== 'number' || typeof need !== 'number') return refuse('it names no size or number');
  if (need * 2 <= size) return refuse('it sets a number at or below half, which protocol0 refuses');
  if (size !== nums.size || need !== nums.needed) return refuse(`its numbers do not match the record: the body has ${nums.size} and needs ${nums.needed}`);
  let base: string | undefined;
  if (change.type === 'page' || change.type === 'constitution' || change.type === 'team.members') {
    if (!isStr(b.base)) return refuse('it does not name the version it changes');
    base = b.base;
  }
  const newKeys = b.newKeys as Prop['newKeys'];
  if (change.type === 'page' && !s.pages.has(change.page) && !newKeys?.page) return refuse('a new page needs its own key');
  // P14 and P16: what is written after a removal is sealed with a new group key that the removed member never gets.
  // A removal whose new key does not reach every remaining member still takes effect, and the next member who
  // writes makes a new key first (a "rekey" entry), so a changed app cannot leave the removed member able to read.
  const keyOk = change.type === 'member.remove' ? newKeyReaches(s, newKeys?.group, e, change.member) : undefined;
  // Objections are numbered apart from decisions, so decision 31 stays decision 31.
  const bodyKey = (change.type === 'object' ? 'objection ' : '') + (nums.body.type === 'team' ? `team:${nums.body.id}` : nums.body.type === 'community' ? 'community' : `group:${(nums.body as { id: string }).id}`);
  const no = (s.bodyCounts.get(bodyKey) ?? 0) + 1;
  s.bodyCounts.set(bodyKey, no);
  const p: Prop = {
    code,
    no,
    number,
    title: b.title,
    author: m.id,
    change,
    body: nums.body,
    size: nums.size,
    needed: nums.needed,
    electorate: nums.electorate,
    groups: nums.groups,
    signers: new Map(),
    status: 'open',
    time: e.t,
    endsAt: e.t + s.settings.proposalDays * DAY,
    objections: [],
    base,
    slot: slotOf(change, base),
    newKeys,
    from: b.from as string | undefined,
    keyOk,
  };
  if (change.type === 'page') {
    const pg = s.pages.get(change.page);
    p.baseContent = !pg ? '' : base === pg.version ? pageText(s, change.page) : pg.versions.find((v) => v.decision === base)?.content ?? null;
  }
  s.proposals.set(code, p);
  s.propOrder.push(code);
  if (change.type === 'object') s.proposals.get(change.target)?.objections.push(code);
  if (!rebase(s, p)) {
    p.status = staleStatus(p);
    return { accepted: true, readable: true };
  }
  p.merged = undefined;
  // The proposal counts as the proposer's signature.
  const inBody = p.electorate ? p.electorate.includes(m.id) : (p.groups ?? []).some((g) => g.members.includes(m.id));
  if (inBody) countSignature(s, p, m.id, code, e, ctx);
  return { accepted: true, readable: true };
}
