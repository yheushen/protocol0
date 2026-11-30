// A group of real copies with real keys, made only through the public surface of protocol0.
import {
  ready,
  newKeyPair,
  publicOf,
  Copy,
  TestClock,
  syncDirect,
  type KeyPair,
  type StartOptions,
  type Change,
  type BodyRef,
  type GroupView,
} from 'protocol0';

export const NAMES = [
  'Ann', 'Bob', 'Cat', 'Dan', 'Eve', 'Finn', 'Gus', 'Hal', 'Ivy', 'Jo', 'Kim', 'Lee', 'Max',
  'Ned', 'Ola', 'Pat', 'Quinn', 'Ray', 'Sue', 'Tom', 'Uma', 'Val', 'Wes', 'Xan', 'Yan', 'Zoe',
];

export const SUBCHATS = [
  { id: 'general', name: 'General' },
  { id: 'newcomers', name: 'Newcomers', guests: true },
];

export interface Fixture {
  clock: TestClock;
  keys: KeyPair[];
  copies: Copy[];
  names: string[];
}

export function person(name: string) {
  return { name };
}

/** Makes a group of n founding members. Copy 0 starts it, the others load it. */
export async function makeGroup(
  n: number,
  o: Partial<Pick<StartOptions, 'settings' | 'subchats' | 'pages' | 'groups'>> & { groupOf?: (i: number) => string; names?: string[] } = {},
): Promise<Fixture> {
  await ready();
  const clock = new TestClock();
  const names = (o.names ?? NAMES).slice(0, n);
  const keys = names.map(() => newKeyPair());
  const founder = Copy.start({
    key: keys[0],
    me: person(names[0]),
    name: 'Test group',
    clock,
    settings: o.settings,
    subchats: o.subchats ?? SUBCHATS,
    pages: o.pages,
    groups: o.groups,
    founders: keys.slice(1).map((k, i) => ({ ...person(names[i + 1]), key: publicOf(k), group: o.groupOf?.(i + 1) })),
  });
  const copies = [founder, ...keys.slice(1).map((k) => Copy.load({ key: k, items: founder.items(), clock }))];
  return { clock, keys, copies, names };
}

export function idOf(f: Fixture, name: string): string {
  const v = f.copies[0].view();
  const m = v.members.find((x) => x.name === name);
  if (!m) throw new Error('no member ' + name);
  return m.id;
}

export function copyOf(f: Fixture, name: string): Copy {
  return f.copies[f.names.indexOf(name)];
}

/** 1 member proposes, the named others sign, and everyone syncs. Returns the proposal code. */
export function decide(f: Fixture, proposer: string, signers: string[], change: Change, title: string, body?: BodyRef): string {
  const p = copyOf(f, proposer);
  syncDirect(...f.copies);
  const code = p.propose({ change, title, body });
  syncDirect(...f.copies);
  for (const s of signers) {
    copyOf(f, s).sign(code);
    syncDirect(...f.copies);
  }
  return code;
}

export function page(v: GroupView, id: string): string | null {
  return v.pages.find((p) => p.id === id)?.content ?? null;
}

export function proposal(v: GroupView, code: string) {
  return v.proposals.find((p) => p.code === code);
}

/** The state of a copy that every member's copy must agree on. */
export function digest(c: Copy): string {
  const v = c.view();
  return JSON.stringify({
    members: v.members.map((m) => [m.id, m.status, m.keys, m.helper]),
    guests: v.guests.map((g) => [g.id, g.letIn]),
    teams: v.teams.map((r) => [r.id, r.members, r.pages, r.powers]),
    pages: v.pages.map((p) => [p.id, p.content, p.version]),
    subchats: v.subchats.map((s) => [s.id, s.name]),
    posts: v.posts.map((p) => [p.code, p.hidden, p.text]),
    proposals: v.proposals.map((p) => [p.code, p.status, p.count, p.signers]),
    pauses: v.pauses,
    proofs: v.proofs,
    settings: v.settings,
    entries: v.entries.map((e) => [e.code, e.accepted]),
  });
}

export function allSame(copies: Copy[]): boolean {
  const d = copies.map(digest);
  return d.every((x) => x === d[0]);
}

export function short(code: string): string {
  return code.slice(0, 6);
}
