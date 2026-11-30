// Shared helpers for the unit tests. They use only the public surface of protocol0.
import {
  Copy,
  MemoryHub,
  TestClock,
  newKeyPair,
  publicOf,
  sync,
  type KeyPair,
  type ProposalView,
  type StartOptions,
} from '../src/index.js';

export const NAMES = ['Ann', 'Bob', 'Cat', 'Dan', 'Eve', 'Fay', 'Gus', 'Hal', 'Ida', 'Jon'];

export const DEFAULT_SUBCHATS = [
  { id: 'general', name: 'General' },
  { id: 'newcomers', name: 'Newcomers', guests: true },
];

export const DEFAULT_PAGES = [
  { id: 'fund', name: 'Relief fund', content: 'The fund holds 100 coins.' },
  { id: 'notes', name: 'Notes', content: 'Nothing yet.' },
];

export interface TestGroup {
  clock: TestClock;
  keys: KeyPair[];
  copies: Copy[];
  hub: MemoryHub;
}

/**
 * Copy 0 (Ann) starts the group and lists the other n-1 people as founders.
 * Every other copy is loaded from Ann's entries with its own key.
 */
export function group(n: number, opts: Partial<StartOptions> = {}): TestGroup {
  const clock = new TestClock();
  const keys = Array.from({ length: n }, () => newKeyPair());
  const founders = keys.slice(1).map((k, i) => ({
    name: NAMES[i + 1]!,
    key: publicOf(k),
  }));
  const first = Copy.start({
    key: keys[0]!,
    me: { name: NAMES[0]! },
    name: 'Test group',
    clock,
    founders,
    subchats: DEFAULT_SUBCHATS,
    pages: DEFAULT_PAGES,
    ...opts,
  });
  const copies = [first, ...keys.slice(1).map((k) => Copy.load({ key: k, items: first.items(), clock }))];
  return { clock, keys, copies, hub: new MemoryHub() };
}

/** The member id of a person, found by name. */
export function idOf(copy: Copy, name: string): string {
  const m = copy.view().members.find((x) => x.name === name);
  if (!m) throw new Error('no member named ' + name);
  return m.id;
}

export function proposalOf(copy: Copy, code: string): ProposalView {
  const p = copy.view().proposals.find((x) => x.code === code);
  if (!p) throw new Error('no proposal ' + code);
  return p;
}

export function pageOf(copy: Copy, page: string): string | null {
  const p = copy.view().pages.find((x) => x.id === page);
  if (!p) throw new Error('no page ' + page);
  return p.content;
}

/** Moves entries through the hub, in rounds, so that every copy hears from every other. */
export async function pump(hub: MemoryHub, copies: Copy[], rounds = 3): Promise<void> {
  for (let r = 0; r < rounds; r++) {
    for (const c of copies) await sync(c, [hub]);
  }
}

export function refusedCodes(copy: Copy): string[] {
  return copy.view().refused.map((r) => r.code);
}
