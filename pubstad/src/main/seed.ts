// The 6 example groups: real records with real keys for made-up members.
// Every entry is written through protocol0, and the copy checks each one by itself.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
import {
  Copy,
  MemoryHub,
  PROTOCOL_0_1,
  TestClock,
  TWO_OF_THREE,
  memberId,
  newKeyPair,
  publicOf,
  sync,
  type Change,
  type BodyRef,
  type KeyPair,
  type Person,
} from 'protocol0';

export const EXAMPLE_KEY_FILE = 'examples/keys.json';

/** The click-through's today, 30 November 2026 at noon. Every seed time keeps its distance to it. */
const REF = Date.UTC(2026, 10, 30, 12, 0);
const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

interface Event {
  t: number;
  run: () => Promise<void> | void;
}

/** Writes 1 group: a copy that writes as any made-up member, in the order of time. */
class Writer {
  copy!: Copy;
  readonly clock = new TestClock(0);
  private events: Event[] = [];
  readonly keys = new Map<string, KeyPair>();
  constructor(private readonly shift: number) {}

  /** A time in the click-through calendar, moved to the real calendar. */
  t(year: number, month: number, day: number, hour = 10, minute = 0): number {
    return Date.UTC(year, month - 1, day, hour, minute) + this.shift;
  }
  at(time: number): void {
    if (time > this.clock.peek()) this.clock.set(time);
  }
  keep(k: KeyPair): KeyPair {
    this.keys.set(memberId(k.sign.pub), k);
    return k;
  }
  as(k: KeyPair) {
    return this.copy.actAs(k);
  }
  on(t: number, run: () => Promise<void> | void): void {
    this.events.push({ t, run });
  }
  async play(): Promise<void> {
    const list = this.events.sort((a, b) => a.t - b.t);
    this.events = [];
    for (const e of list) {
      this.at(e.t);
      await e.run();
    }
  }
  /** Proposes and lets the named members sign, a few minutes apart. Returns the proposal code. */
  decide(by: KeyPair, change: Change, title: string, signers: KeyPair[], body?: BodyRef, from?: string): string {
    const code = this.as(by).propose({ change, title, body, from });
    for (const k of signers) {
      if (k === by) continue;
      this.at(this.clock.peek() + 3 * MIN);
      this.as(k).sign(code);
    }
    return code;
  }
  post(by: KeyPair, subchat: string, text: string, replyTo?: string): string {
    return this.as(by).post({ subchat, text, replyTo });
  }
  page(code: string): string {
    return this.copy.view().pages.find((p) => p.id === code)?.version ?? '';
  }
  share(): void {
    this.copy.shareKeys();
  }
}

/** A guest joins through an in-process hub, as a newcomer's app would. */
async function guestJoins(w: Writer, inviter: KeyPair, guest: KeyPair, who: Person): Promise<string> {
  const hub = new MemoryHub(`seed hub ${guest.sign.pub.slice(0, 12)}`);
  const { code } = w.as(inviter).invite();
  await sync(w.copy, [hub]);
  const g = await Copy.join({ code, key: guest, me: who, transport: hub, clock: w.clock });
  void g;
  await sync(w.copy, [hub]);
  return w.copy.view().guests.find((x) => x.key === guest.sign.pub)!.id;
}

const table = (head: string[], rows: string[][]) => [head, ...rows].map((r) => '| ' + r.join(' | ') + ' |').join('\n');

// ---------------------------------------------------------------- Flood Relief Network

/** The number of entries in the record of Flood Relief Network when it is made. */
export const FLOOD_ENTRIES = 1262;

/** The 6 towns of the network, in the order of the record, with the number of volunteers of each. */
export const FLOOD_TOWNS = [
  { id: 'hillend', name: 'Hill End', size: 41 },
  { id: 'millane', name: 'Mill Lane', size: 30 },
  { id: 'northgate', name: 'Northgate', size: 33 },
  { id: 'riverside', name: 'Riverside', size: 46 },
  { id: 'oldquay', name: 'Old Quay', size: 28 },
  { id: 'elmbridge', name: 'Elm Bridge', size: 36 },
];
/** Network decision 9: the volunteers of each town who signed it in the record. 3 towns signed; Riverside is 1 short. */
export const FLOOD_D9 = { hillend: 25, millane: 17, northgate: 20, riverside: 23, oldquay: 9, elmbridge: 11 } as const;

const FUND_HEAD = ['Date', 'Entry', 'Paid in', 'Paid out', 'Balance', 'By'];
const fundRow = (date: string, entry: string, inn: string, out: string, bal: string, by: string) => [date, entry, inn, out, bal, by];
const FUND_ROWS = [
  fundRow('10 January', 'Donations when the fund opened', '$150,000', '', '$150,000', 'Network decision 1'),
  fundRow('4 April', 'Sandbags for all 6 towns', '', '$6,000', '$144,000', 'Network decision 4'),
  fundRow('3 October', '2 boats shared with Old Quay', '', '$12,000', '$132,000', 'Network decision 8'),
  fundRow('1 December', 'Repairs in Hill End where the river broke its bank', '', '$40,000', '$92,000', 'Network decision 9'),
];
const RULES_HEAD = ['No.', 'Text', 'By'];
const NET_RULES = [
  ['1', 'A volunteer signs in their own town, and each town signs once.', 'Set by network decision 3'],
  ['2', 'Each town keeps 200 sandbags ready from October to March.', 'Set by network decision 3'],
  ['3', 'The Boat crews team keeps the boat rota.', 'Set by network decision 6'],
  ['4', 'The store room in Northgate holds the shared supplies.', 'Set by network decision 7'],
];
const ROTA_HEAD = ['Days', 'Boat 1', 'Boat 2'];
const ROTA_NOV = [
  ['Monday and Tuesday', 'Iris and Jack', 'Maya and Omar'],
  ['Wednesday and Thursday', 'Sara and Iris', 'Jack and Maya'],
  ['Friday to Sunday', 'Omar and Sara', 'Iris and Maya'],
];
const ROTA_DEC = [
  ['Monday and Tuesday', 'Jack and Maya', 'Iris and Omar'],
  ['Wednesday and Thursday', 'Omar and Sara', 'Iris and Jack'],
  ['Friday to Sunday', 'Maya and Iris', 'Jack and Sara'],
];
const charter = (limit: string) =>
  [
    'Article 1. Towns',
    'The network has 6 towns. A volunteer signs in their own town, and a town signs once more than half of its own volunteers agree.',
    'Article 2. Network decisions',
    'A network decision needs 4 of the 6 towns. A proposal ends after 14 days.',
    'Article 3. The relief fund',
    `Spending more than ${limit} from the fund needs a network decision. The treasurers pay out only what the network decides.`,
    'Article 4. Teams',
    'A town can make a team. A team decides its own pages with more than half of its members.',
    'Article 5. Changes to this charter',
    'A change needs 4 of the 6 towns, because protocol0 counts more than half of the towns for every network decision.',
  ].join('\n');
export const FLOOD_TEXT = {
  fund9: table(FUND_HEAD, FUND_ROWS),
  rules10: table(RULES_HEAD, [NET_RULES[0], ['2', 'Each town keeps 400 sandbags ready from October to March.', 'Changed by network decision 10'], NET_RULES[2], NET_RULES[3]]),
  charter11: charter('$2,000'),
  rotaDec: 'Boat rota for the week of 30 November\n' + table(ROTA_HEAD, ROTA_DEC),
};

async function flood(me: Person, myKey: KeyPair, shift: number): Promise<Writer> {
  const w = new Writer(shift);
  const ME = '\u0000me';
  const first: [string, string][] = [['Ruth', 'hillend'], ['Owen', 'millane'], ['Iris', 'northgate'], ['Jack', 'oldquay'], ['Clara', 'elmbridge'], ['David', 'hillend'], [ME, 'riverside']];
  const named: Record<string, string[]> = { hillend: [], millane: ['Leo', 'Ben', 'Ray Dunn'], northgate: ['Kate', 'Tom'], riverside: ['Sara', 'Nadia'], oldquay: ['Maya', 'Omar'], elmbridge: ['Ethan', 'June'] };
  const people: { name: string; town: string; key: KeyPair; late?: boolean }[] = [];
  const add = (name: string, town: string, late = false) => people.push({ name: name === ME ? me.name : name, town, key: name === ME ? myKey : w.keep(newKeyPair()), late });
  for (const [n, t] of first) add(n, t);
  // Mill Lane holds 1 more founder (Ray Dunn), whom its town decision removes; Riverside admits 3 volunteers in November.
  for (const t of FLOOD_TOWNS) {
    const target = t.size + (t.id === 'millane' ? 1 : 0) - (t.id === 'riverside' ? 3 : 0);
    for (const n of named[t.id]) add(n, t.id);
    while (people.filter((p) => p.town === t.id).length < target) add(`Volunteer ${people.length + 1}`, t.id);
  }
  const lateOnes = ['Lena', 'Marco', 'Ida'];
  for (const n of lateOnes) add(n, 'riverside', true);
  const nora = w.keep(newKeyPair());
  const sam = w.keep(newKeyPair());
  const helper = w.keep(newKeyPair());
  const byName = (n: string) => people.find((p) => p.name === n)!.key;
  const ray = byName('Ray Dunn');
  const gone = new Set<KeyPair>();
  /** The volunteers of a town in the order of the record, without the user and without the removed key. */
  const of = (town: string, withLate = false) => people.filter((p) => p.town === town && p.key !== myKey && !gone.has(p.key) && (withLate || !p.late)).map((p) => p.key);
  const rot = <T,>(list: T[], r: number) => [...list.slice(r % Math.max(list.length, 1)), ...list.slice(0, r % Math.max(list.length, 1))];
  /** n volunteers of each town, turned by r so that each decision has other signers. */
  const towns = (spec: Partial<Record<string, number>>, r: number, skip: KeyPair[] = []) =>
    Object.entries(spec).flatMap(([t, k]) => rot(of(t).filter((x) => !skip.includes(x)), r).slice(0, k));
  const net = { type: 'community' as const };
  const town = (id: string) => ({ type: 'group' as const, id });
  const ruth = byName('Ruth');
  const david = byName('David');
  const kate = byName('Kate');
  const iris = byName('Iris');
  const jack = byName('Jack');
  const maya = byName('Maya');
  const omar = byName('Omar');
  const sara = byName('Sara');
  const nadia = byName('Nadia');
  const owen = byName('Owen');
  const clara = byName('Clara');
  const boatCrew = [iris, jack, maya, omar, sara, myKey, ...of('oldquay').filter((k) => ![jack, maya, omar].includes(k)).slice(0, 4), ...of('riverside').filter((k) => ![sara, nadia].includes(k)).slice(0, 2)];
  const treasurers = [ruth, david, kate];
  const id = (k: KeyPair) => memberId(k.sign.pub);

  w.at(w.t(2026, 1, 5, 9));
  w.copy = Copy.start({
    // The example groups stay on protocol0 0.1, as they were before 0.2.
    runs: PROTOCOL_0_1,
    key: ruth,
    me: { name: 'Ruth' },
    name: 'Flood Relief Network',
    clock: w.clock,
    groups: FLOOD_TOWNS.map((t) => ({ id: t.id, name: t.name })),
    constitutionText: charter('$500'),
    rulesText: table(RULES_HEAD, []),
    founders: people.filter((p) => p.key !== ruth && !p.late).map((p) => ({ name: p.name, key: publicOf(p.key), group: p.town })),
    subchats: [
      { id: 'money', name: 'Money for Hill End' },
      { id: 'sandbags', name: 'Sandbags for the next flood' },
      { id: 'welcome', name: 'Welcome to new volunteers' },
    ],
    pages: [
      { id: 'fund', name: 'Relief fund', content: 'No entry yet.', keeper: 'community' },
      { id: 'netrules', name: 'Rules', content: table(RULES_HEAD, []), keeper: 'community' },
      { id: 'schedule', name: 'Boat rota', content: 'No rota yet.', keeper: 'oldquay' },
      { id: 'notes', name: 'Notes of the treasurers', content: 'No payment yet.', keeper: 'hillend' },
    ],
    meta: { kit: 'decide', example: 'flood' },
  });

  // The 8 network decisions before November, each signed in 5 or 6 towns.
  const ALL6 = { hillend: 22, millane: 17, northgate: 18, riverside: 25, oldquay: 15, elmbridge: 20 };
  const FIVE = { hillend: 23, millane: 16, northgate: 19, riverside: 24, elmbridge: 19 };
  const fund = (rows: number): Change => ({ type: 'page', page: 'fund', content: table(FUND_HEAD, FUND_ROWS.slice(0, rows)) });
  const rules = (k: number): Change => ({ type: 'page', page: 'netrules', content: table(RULES_HEAD, NET_RULES.slice(0, k)) });
  const pastNet: { title: string; change: () => Change; when: number; spec: Partial<Record<string, number>> }[] = [
    { title: 'Open the relief fund', change: () => fund(1), when: w.t(2026, 1, 10), spec: ALL6 },
    { title: 'Write the charter of the network', change: () => ({ type: 'constitution', text: charter('$500') }), when: w.t(2026, 2, 7), spec: FIVE },
    { title: 'Set the first 2 rules', change: () => rules(2), when: w.t(2026, 3, 7), spec: ALL6 },
    { title: 'Buy sandbags for all 6 towns for $6,000', change: () => fund(2), when: w.t(2026, 4, 4), spec: FIVE },
    { title: 'Set the spending limit of the fund at $1,000', change: () => ({ type: 'constitution', text: charter('$1,000') }), when: w.t(2026, 5, 2), spec: ALL6 },
    { title: 'Let the Boat crews team keep the boat rota', change: () => rules(3), when: w.t(2026, 6, 6), spec: FIVE },
    { title: 'Open a store room in Northgate', change: () => rules(4), when: w.t(2026, 8, 1), spec: ALL6 },
    { title: 'Share 2 boats with Old Quay', change: () => fund(3), when: w.t(2026, 10, 3), spec: FIVE },
  ];
  pastNet.forEach((p, i) => {
    w.on(p.when, () => {
      const s = towns(p.spec, (i + 1) * 5);
      w.decide(s[0], p.change(), p.title, s, net);
    });
  });

  // Town decisions: the 2 teams, the helper, a removal in Mill Lane, and 3 new volunteers in Riverside.
  w.on(w.t(2026, 1, 20), () => {
    const s = [ruth, david, ...of('hillend').filter((k) => k !== ruth && k !== david).slice(0, 20)];
    w.decide(ruth, { type: 'team.create', team: { id: 'treasurers', name: 'Treasurers team', members: treasurers.map(id), pages: ['notes'], powers: ['keep-pages'] } }, 'Make the Treasurers team', s, town('hillend'));
  });
  w.on(w.t(2026, 1, 25), () => {
    const s = [jack, ...of('oldquay').filter((k) => k !== jack).slice(0, 15)];
    w.decide(jack, { type: 'team.create', team: { id: 'boats', name: 'Boat crews team', members: boatCrew.map(id), pages: ['schedule'], powers: ['keep-pages'] } }, 'Make the Boat crews team', s, town('oldquay'));
  });
  w.on(w.t(2026, 2, 20), () => {
    const s = [david, ...of('hillend').filter((k) => k !== david).slice(3, 25)];
    w.decide(david, { type: 'helper.add', name: 'The helper', key: publicOf(helper) }, 'Add a helper with no vote', s, town('hillend'));
    w.share();
  });
  w.on(w.t(2026, 3, 15), () => {
    const s = [owen, ...of('millane').filter((k) => k !== owen && k !== ray).slice(0, 17)];
    w.decide(owen, { type: 'member.remove', member: id(ray) }, 'Remove the key of Ray Dunn, who sold phone numbers', s, town('millane'));
    gone.add(ray);
    w.share();
  });

  // Team decisions: the boat rota and the payments of the treasurers.
  const boats = { type: 'team' as const, id: 'boats' };
  const crew = boatCrew.filter((k) => k !== myKey);
  for (let j = 1; j <= 6; j++) {
    w.on(w.t(2026, 2, 2) + (j - 1) * 40 * DAY, () => {
      const s = rot(crew, j).slice(0, 8);
      w.decide(s[0], { type: 'page', page: 'schedule', content: `Boat rota ${j}\n` + table(ROTA_HEAD, ROTA_NOV) }, `Boat rota ${j}`, s, boats);
    });
  }
  w.on(w.t(2026, 11, 23), () => {
    const s = rot(crew, 3).slice(0, 7);
    w.decide(s[0], { type: 'page', page: 'schedule', content: 'Boat rota for the week of 23 November\n' + table(ROTA_HEAD, ROTA_NOV) }, 'Boat rota for the week of 23 November', s, boats);
  });
  const treas = { type: 'team' as const, id: 'treasurers' };
  for (let j = 1; j <= 4; j++) {
    w.on(w.t(2026, 2, 15) + (j - 1) * 60 * DAY, () => void w.decide(ruth, { type: 'page', page: 'notes', content: `Payment ${j} is posted on the page Relief fund.` }, `Post payment ${j}`, [ruth, david], treas));
  }

  // November.
  let hidden = '';
  w.on(w.t(2026, 11, 10, 9), () => void w.post(nadia, 'welcome', '3 new volunteers in Riverside ask to join the network.'));
  w.on(w.t(2026, 11, 11, 8), () => {
    hidden = w.post(owen, 'welcome', 'The man at 9 Quay Street keeps sandbags for himself, so do not let him in.');
  });
  w.on(w.t(2026, 11, 12, 10), () => {
    w.decide(sara, { type: 'hide', post: hidden }, 'Hide a post that named a private person', [sara, ...of('riverside', false).filter((k) => k !== sara).slice(0, 23)], town('riverside'));
    const fresh = people.filter((p) => p.late).map((p) => ({ name: p.name, key: publicOf(p.key) }));
    w.decide(nadia, { type: 'member.add', people: fresh }, 'Admit 3 new volunteers to Riverside', [nadia, ...of('riverside', false).filter((k) => k !== nadia).slice(2, 26)], town('riverside'));
    w.share();
  });
  w.on(w.t(2026, 11, 14, 9), () => void w.post(sara, 'welcome', 'Riverside admitted Lena, Marco and Ida with 25 signatures.'));
  w.on(w.t(2026, 11, 16, 9), () => void w.post(ruth, 'money', 'The river broke its bank in Hill End last night, and 40 homes are under water.'));
  w.on(w.t(2026, 11, 17, 9), () => void w.post(david, 'money', 'The fund holds $132,000. Repairs in Hill End cost about $40,000.'));
  let jackPost = '';
  w.on(w.t(2026, 11, 18, 8), () => {
    jackPost = w.post(jack, 'money', 'Old Quay flooded too, so I would split the money between the 2 towns.');
  });
  w.on(w.t(2026, 11, 18, 18), async () => {
    const h = Copy.load({ key: helper, items: w.copy.items(), clock: w.clock });
    h.answer('2 posts speak for $40,000 to Hill End, and 1 post asks to split it with Old Quay. I have no vote.', jackPost);
    w.copy.receive(h.items());
  });
  let d9 = '';
  w.on(w.t(2026, 11, 19, 9), () => {
    w.post(david, 'money', 'The Treasurers team turned this thread into network decision 9.');
    const spec = { ...FLOOD_D9, hillend: FLOOD_D9.hillend - 1, riverside: FLOOD_D9.riverside - 3 };
    const s = [david, ...towns(spec, 2, [david])];
    d9 = w.decide(david, { type: 'page', page: 'fund', content: FLOOD_TEXT.fund9 }, 'Send the next $40,000 from the relief fund to Hill End where the river broke its bank', s, net, 'money');
  });
  w.on(w.t(2026, 11, 20, 10), () => {
    const o = w.as(jack).object({ target: d9, reason: 'Split the money between Hill End and Old Quay.', title: 'Split the money between Hill End and Old Quay.' });
    const q = of('oldquay').filter((k) => k !== jack);
    const e = of('elmbridge');
    for (const k of [...q.slice(q.length - 14), ...e.slice(e.length - 19)]) {
      w.at(w.clock.peek() + MIN);
      w.as(k).sign(o);
    }
  });
  w.on(w.t(2026, 11, 22, 9), () => void w.post(iris, 'sandbags', 'We used every sandbag in Hill End, and the store room is empty.'));
  w.on(w.t(2026, 11, 23, 9), () => void w.post(maya, 'sandbags', 'Each town should keep 400 sandbags ready, not 200.'));
  w.on(w.t(2026, 11, 24, 9), () => {
    w.post(clara, 'sandbags', 'We could fill sandbags together in Northgate every Saturday.');
    const s = [maya, ...towns({ oldquay: 16, hillend: 3, millane: 2, elmbridge: 4 }, 7, [maya])];
    w.decide(maya, { type: 'page', page: 'netrules', content: FLOOD_TEXT.rules10 }, 'Keep 400 sandbags in every town from October to March', s, net);
  });
  w.on(w.t(2026, 11, 26, 8), async () => {
    const g = await guestJoins(w, sara, nora, { name: 'Nora' });
    w.share();
    w.as(sara).letIn(g);
  });
  w.on(w.t(2026, 11, 27, 9), () => {
    const s = [ruth, ...towns({ hillend: 3, northgate: 1 }, 11, [ruth])];
    w.decide(ruth, { type: 'constitution', text: FLOOD_TEXT.charter11 }, 'Change Article 3 so that spending more than $2,000 needs a network decision', s, net);
  });
  w.on(w.t(2026, 11, 28, 9), async () => {
    w.post(omar, 'sandbags', 'A rule on filling sandbags would help, and it costs nothing.');
    await guestJoins(w, nadia, sam, { name: 'Sam' });
    w.share();
  });
  w.on(w.t(2026, 11, 29, 9), () => {
    const s = rot(crew, 5).slice(0, 5);
    w.decide(s[0], { type: 'page', page: 'schedule', content: FLOOD_TEXT.rotaDec }, 'Boat rota for the week of 30 November', s, boats);
    w.decide(david, { type: 'page', page: 'notes', content: 'Pay $900 for fuel for the 2 boats.' }, 'Pay $900 for fuel', [david], treas);
  });
  w.on(w.t(2026, 11, 30, 7), () => {
    // The last 3 signatures of network decision 9 come from Riverside this morning.
    const late = rot(of('riverside'), 2).slice(FLOOD_D9.riverside - 3, FLOOD_D9.riverside);
    for (const k of late) {
      w.at(w.clock.peek() + 11 * MIN);
      w.as(k).sign(d9);
    }
  });
  await w.play();
  return w;
}

// ---------------------------------------------------------------- Bay Fishers Co-op

export const FISHERS_TEXT = {
  season14: 'Nets stay out of the bay from June to August, so the fish come back. Lines from small boats are allowed all year.',
};

async function fishers(me: Person, myKey: KeyPair, shift: number): Promise<Writer> {
  const w = new Writer(shift);
  const named = ['Marta Costa', 'Tomas Reyes', 'Ana Silva', 'Pedro Alves', 'Rita Moura', me.name];
  const names = [...named];
  while (names.length < 60) names.push(`Family ${names.length + 1}`);
  const k: Record<string, KeyPair> = {};
  for (const n of names) k[n] = n === me.name ? myKey : w.keep(newKeyPair());
  const others = names.filter((n) => n !== me.name).map((n) => k[n]);
  const rot = (r: number) => [...others.slice(r % others.length), ...others.slice(0, r % others.length)];
  w.at(w.t(2025, 6, 2, 9));
  w.copy = Copy.start({
    // The example groups stay on protocol0 0.1, as they were before 0.2.
    runs: PROTOCOL_0_1,
    key: k['Marta Costa'],
    me: { name: 'Marta Costa' },
    name: 'Bay Fishers Co-op',
    clock: w.clock,
    settings: { rulePage: TWO_OF_THREE, constitution: TWO_OF_THREE },
    founders: names.slice(1).map((n) => ({ name: n, key: publicOf(k[n]) })),
    subchats: [
      { id: 'harbour', name: 'Harbour' },
      { id: 'season', name: 'Fishing season' },
      { id: 'catch', name: 'Catch reports' },
      { id: 'newcomers', name: 'Newcomers', guests: true },
    ],
    pages: [
      { id: 'season', name: 'Fishing season', content: 'Nets and lines are allowed all year.' },
      { id: 'icehouse', name: 'Ice house', content: 'Each boat keeps its own ice.' },
      { id: 'reef', name: 'Reef buoys', content: 'The reef has no buoys yet.' },
    ],
    rulesText: table(['No.', 'Rule'], [['1', 'Every family has 1 signature.'], ['2', 'A season rule needs 2 of 3 families.']]),
    meta: { kit: 'talk', example: 'fishers' },
  });
  const titles = [
    'Write the first season rule',
    'Share the cost of the harbour light',
    'Keep the slipway clear on market days',
    'Count the catch every month',
    'Fix the harbour wall',
    'Buy 2 rescue rings for the pier',
    'Set the price of ice',
    'Close the bay for 1 week after a storm',
    'Clean the beach every spring',
    'Paint the harbour light',
    'Repair the old pier',
    'Mark the reef with buoys',
    'Share 1 ice house',
  ];
  titles.forEach((title, i) => {
    w.on(w.t(2025, 7, 1) + i * 30 * DAY, () => {
      const page = i === 11 ? 'reef' : i === 12 ? 'icehouse' : 'season';
      const content = i === 11 ? 'Yellow buoys mark the reef on both sides.' : i === 12 ? 'The co-op shares 1 ice house at the pier.' : `${title}. Version ${i + 1}.`;
      const s = rot(i * 7).slice(0, 41 + (i % 4));
      w.decide(s[0], { type: 'page', page, content }, title, s);
    });
  });
  w.on(w.t(2026, 11, 20, 9), () => void w.post(k['Pedro Alves'], 'season', 'The catch fell by half this year, and the young fish are gone.'));
  w.on(w.t(2026, 11, 21, 9), () => void w.post(k['Tomas Reyes'], 'season', 'A closed summer would help, but some families live from summer nets.'));
  w.on(w.t(2026, 11, 22, 9), () => void w.post(k['Ana Silva'], 'season', 'Small boats with lines take few fish, so they could keep fishing.'));
  w.on(w.t(2026, 11, 23, 9), () => void w.post(k['Rita Moura'], 'harbour', 'The harbour light is fixed and burns every night again.'));
  w.on(w.t(2026, 11, 24, 9), () => void w.post(k['Pedro Alves'], 'catch', 'Mackerel this week, about 40 boxes for the whole co-op.'));
  let d14 = '';
  w.on(w.t(2026, 11, 26, 9), () => {
    const s = rot(3).slice(0, 37);
    d14 = w.decide(k['Pedro Alves'], { type: 'page', page: 'season', content: FISHERS_TEXT.season14 }, 'Close the bay to nets from June to August so the fish come back', [k['Pedro Alves'], ...s.filter((x) => x !== k['Pedro Alves']).slice(0, 36)], undefined, 'season');
  });
  w.on(w.t(2026, 11, 27, 10), () => {
    const a = w.as(k['Tomas Reyes']).object({ target: d14, reason: 'Close it for 2 months and count the catch in August.', title: 'Close it for 2 months and count the catch in August.' });
    for (const x of rot(50).filter((x) => x !== k['Tomas Reyes']).slice(0, 5)) w.as(x).sign(a);
  });
  w.on(w.t(2026, 11, 28, 10), () => {
    const b = w.as(k['Ana Silva']).object({ target: d14, reason: 'Let small boats with lines keep fishing.', title: 'Let small boats with lines keep fishing.' });
    for (const x of rot(40).filter((x) => x !== k['Ana Silva']).slice(0, 10)) w.as(x).sign(b);
  });
  await w.play();
  return w;
}

// ---------------------------------------------------------------- Greenfield Land Trust

export const LAND_THREE_OF_FOUR = { kind: 'at-least' as const, num: 3, den: 4 };
export const LAND_TEXT = {
  land6: 'The trust owns the hill, the orchard and the south field. The north field goes to the county for a new school.',
};

async function land(me: Person, myKey: KeyPair, shift: number): Promise<Writer> {
  const w = new Writer(shift);
  const named = ['Hana Park', 'Grace Kim', 'Felix Wood', 'Nina Ross', me.name];
  const names = [...named];
  while (names.length < 150) names.push(`Household ${names.length + 1}`);
  const k: Record<string, KeyPair> = {};
  for (const n of names) k[n] = n === me.name ? myKey : w.keep(newKeyPair());
  const others = names.filter((n) => n !== me.name).map((n) => k[n]);
  const rot = (r: number) => [...others.slice(r % others.length), ...others.slice(0, r % others.length)];
  w.at(w.t(2025, 3, 3, 9));
  w.copy = Copy.start({
    // The example groups stay on protocol0 0.1, as they were before 0.2.
    runs: PROTOCOL_0_1,
    key: k['Hana Park'],
    me: { name: 'Hana Park' },
    name: 'Greenfield Land Trust',
    clock: w.clock,
    settings: { rulePage: LAND_THREE_OF_FOUR, constitution: LAND_THREE_OF_FOUR },
    founders: names.slice(1).map((n) => ({ name: n, key: publicOf(k[n]) })),
    subchats: [
      { id: 'general', name: 'General' },
      { id: 'north', name: 'The north field' },
    ],
    pages: [
      { id: 'land', name: 'Land we own', content: 'The trust owns the hill, the orchard, the south field and the north field.' },
      { id: 'road', name: 'Farm road', content: 'The farm road is gravel.' },
      { id: 'trees', name: 'Trees on the hill', content: 'No trees are planted yet.' },
    ],
    rulesText: table(['No.', 'Rule'], [['1', 'Every household has 1 signature.'], ['2', 'Selling land needs 3 of 4 households.']]),
    meta: { kit: 'keep', example: 'land' },
  });
  const past = [
    ['Mend the fences of the orchard', 'land', 'The trust owns the hill, the orchard, the south field and the north field. The orchard has new fences.'],
    ['Let sheep graze the south field', 'land', 'The trust owns the hill, the orchard, the south field and the north field. Sheep graze the south field.'],
    ['Clear the ditch along the road', 'road', 'The farm road is gravel, and its ditch is clear.'],
    ['Plant 400 trees on the hill', 'trees', '400 oaks and beeches grow on the hill.'],
    ['Fix the farm road', 'road', 'The farm road is paved from the gate to the barn.'],
  ];
  past.forEach(([title, page, content], i) => {
    w.on(w.t(2025, 5, 1) + i * 70 * DAY, () => {
      const s = rot(i * 11).slice(0, 114 + i * 3);
      w.decide(s[0], { type: 'page', page, content }, title, s);
    });
  });
  w.on(w.t(2026, 11, 22, 9), () => void w.post(k['Felix Wood'], 'north', 'The county offers to buy the north field for a new school.'));
  w.on(w.t(2026, 11, 23, 9), () => void w.post(k['Grace Kim'], 'north', 'I would lease the field for 20 years and keep the land for our children.'));
  w.on(w.t(2026, 11, 24, 9), () => void w.post(k['Nina Ross'], 'general', 'The orchard gave 3 tons of apples this autumn.'));
  let d6 = '';
  w.on(w.t(2026, 11, 29, 9), () => {
    const s = rot(5).filter((x) => x !== k['Felix Wood']).slice(0, 97);
    d6 = w.decide(k['Felix Wood'], { type: 'page', page: 'land', content: LAND_TEXT.land6 }, 'Sell the north field to the county for a new school', [k['Felix Wood'], ...s], undefined, 'north');
  });
  w.on(w.t(2026, 11, 29, 15), () => {
    const o = w.as(k['Grace Kim']).object({ target: d6, reason: 'Lease the field to the county for 20 years and keep the land.', title: 'Lease the field to the county for 20 years and keep the land.' });
    for (const x of rot(120).slice(0, 27).filter((x) => x !== k['Grace Kim']).slice(0, 26)) w.as(x).sign(o);
  });
  await w.play();
  return w;
}

// ---------------------------------------------------------------- Renters Forum

async function renters(me: Person, myKey: KeyPair, shift: number): Promise<Writer> {
  const w = new Writer(shift);
  const names = ['Ivy', 'Leo', 'Zoe', 'Kate', 'Liam', me.name, 'Max', 'Omar', 'Paul', 'Rosa', 'Sara', 'Rick'];
  const k: Record<string, KeyPair> = {};
  for (const n of names) k[n] = n === me.name ? myKey : w.keep(newKeyPair());
  const noah = w.keep(newKeyPair());
  const mia = w.keep(newKeyPair());
  w.at(w.t(2025, 9, 25, 9));
  w.copy = Copy.start({
    // The example groups stay on protocol0 0.1, as they were before 0.2.
    runs: PROTOCOL_0_1,
    key: k.Ivy,
    me: { name: 'Ivy' },
    name: 'Renters Forum',
    clock: w.clock,
    founders: names.slice(1).map((n) => ({ name: n, key: publicOf(k[n]) })),
    subchats: [
      { id: 'general', name: 'General' },
      { id: 'repairs', name: 'Repairs' },
      { id: 'heating', name: 'Heating', parent: 'repairs' },
      { id: 'deposits', name: 'Deposits' },
      { id: 'letters', name: 'Letters that worked', parent: 'deposits' },
      { id: 'newcomers', name: 'Newcomers', guests: true },
    ],
    rulesText: table(['No.', 'Rule'], [['1', 'Be kind to each other.'], ['2', 'No ads.']]),
    meta: { kit: 'talk', example: 'renters' },
  });
  const all = (list: string[]) => list.map((n) => k[n]);
  w.on(w.t(2026, 5, 10), async () => {
    const g = await guestJoins(w, k.Zoe, noah, { name: 'Noah' });
    w.share();
    w.decide(k.Zoe, { type: 'member.add', people: [{ name: 'Noah', key: publicOf(noah), guest: g }] }, 'Let Noah in', all(['Zoe', 'Ivy', 'Leo', 'Kate', 'Liam', 'Omar', 'Paul', 'Rosa']));
    w.share();
  });
  w.on(w.t(2026, 6, 12), () => void w.decide(k.Ivy, { type: 'member.remove', member: memberId(k.Rick.sign.pub) }, 'Remove a member who sent ads', all(['Ivy', 'Leo', 'Zoe', 'Kate', 'Liam', 'Omar', 'Paul', 'Rosa', 'Sara'])));
  w.on(w.t(2026, 10, 8), () =>
    void w.decide(k.Leo, { type: 'page', page: 'rules', content: table(['No.', 'Rule'], [['1', 'Be kind to each other.'], ['2', 'No ads.'], ['3', 'Name no home address.']]) }, 'Add rule 3 on home addresses', all(['Leo', 'Ivy', 'Zoe', 'Kate', 'Liam', 'Omar', 'Paul', 'Rosa', 'Sara', 'Max'])),
  );
  w.on(w.t(2026, 11, 20, 18), () => void w.post(k.Ivy, 'letters', 'This letter got my deposit back. I took all names out.'));
  w.on(w.t(2026, 11, 23, 9), () => {
    w.post(k.Ivy, 'general', 'The city opens its new rent office on 1 December.');
    w.post(noah, 'repairs', 'My lift has been broken for 3 weeks, and the landlord does not answer.');
  });
  w.on(w.t(2026, 11, 24, 9), () => {
    w.post(k.Leo, 'general', 'Thanks. I will ask them about my heating.');
    w.post(k.Ivy, 'repairs', 'Send the request in writing and keep a copy.');
    w.post(k.Leo, 'heating', 'My heating fails every evening at 9 pm.');
  });
  w.on(w.t(2026, 11, 25, 9), () => void w.post(k.Zoe, 'heating', 'Mine did the same until the pump was changed.'));
  w.on(w.t(2026, 11, 29, 9), async () => {
    w.post(k.Zoe, 'newcomers', 'Welcome Noah. Please start with the page House rules.');
    const g = await guestJoins(w, k.Ivy, mia, { name: 'Mia' });
    w.share();
    w.decide(k.Ivy, { type: 'member.add', people: [{ name: 'Mia', key: publicOf(mia), guest: g }] }, 'Let Mia in', all(['Ivy', 'Leo', 'Zoe', 'Kate', 'Liam']));
  });
  w.on(w.t(2026, 11, 30, 9, 12), () => {
    w.post(k.Leo, 'deposits', 'My landlord kept the whole deposit for 1 scratched door.');
    w.at(w.t(2026, 11, 30, 9, 15));
    w.post(k.Ivy, 'deposits', 'Ask for the list of deductions in writing. Mine came back in 10 days.');
    w.at(w.t(2026, 11, 30, 9, 21));
    const max = w.post(k.Max, 'deposits', 'He lives at 12 Birch Lane. Go and tell him what you think.');
    w.at(w.t(2026, 11, 30, 9, 30));
    w.decide(k.Ivy, { type: 'hide', post: max }, 'Hide a post in Deposits', all(['Ivy', 'Leo', 'Zoe', 'Kate', 'Liam', 'Omar']));
  });
  await w.play();
  return w;
}

// ---------------------------------------------------------------- Scam List Central

async function scam(me: Person, myKey: KeyPair, shift: number): Promise<Writer> {
  const w = new Writer(shift);
  const groups = [
    { id: 'north', name: 'North' },
    { id: 'south', name: 'South' },
    { id: 'central', name: 'Central' },
    { id: 'east', name: 'East' },
    { id: 'west', name: 'West' },
  ];
  const central = ['Hana', 'Ian', me.name, 'Jade', 'Kurt'];
  const people: { name: string; group: string; key: KeyPair }[] = [];
  for (const g of groups) {
    for (let i = 0; i < 5; i++) {
      const n = g.id === 'central' ? central[i] : `${g.name} ${i + 1}`;
      people.push({ name: n, group: g.id, key: n === me.name ? myKey : w.keep(newKeyPair()) });
    }
  }
  const of = (group: string) => people.filter((p) => p.group === group).map((p) => p.key);
  const row = (no: string, site: string, meta: string) => [no, site, meta];
  const LIST_HEAD = ['No.', 'Site', 'Meta'];
  const rows3 = [
    row('1', 'quick-loans.example', 'Listed by decision 9 on 12 November. 5 of 5 members signed.'),
    row('2', 'win-a-phone.example', 'Listed by decision 11 on 17 November. 4 of 5 members signed.'),
    row('3', 'florist-bloom.example', 'Taken off by decision 15 on 26 November, after its owner objected. 4 of 5 members signed. Taken off'),
  ];
  w.at(w.t(2026, 3, 1, 9));
  const first = people[0];
  w.copy = Copy.start({
    // The example groups stay on protocol0 0.1, as they were before 0.2.
    runs: PROTOCOL_0_1,
    key: first.key,
    me: { name: first.name },
    name: 'Scam List Central',
    clock: w.clock,
    groups,
    founders: people.slice(1).map((p) => ({ name: p.name, key: publicOf(p.key), group: p.group })),
    pages: [
      { id: 'list', name: 'The list', content: table(LIST_HEAD, []), keeper: 'central' },
      { id: 'notes', name: 'Notes of Central', content: 'Notes.', keeper: 'central' },
      { id: 'shared', name: 'Shared list of scam sites', content: 'No sites yet.', keeper: 'community' },
    ],
    meta: { kit: 'keep', example: 'scam' },
  });
  const c = of('central').filter((x) => x !== myKey);
  const body = { type: 'group' as const, id: 'central' };
  const listRows: string[][][] = [[], [], [], [], [rows3[0]], [rows3[0], rows3[1]], [rows3[0], rows3[1], [...rows3[2].slice(0, 2), 'Listed by decision 13.']], rows3];
  for (let j = 1; j <= 16; j++) {
    const when = j === 9 ? w.t(2026, 11, 12) : j === 11 ? w.t(2026, 11, 17) : j === 15 ? w.t(2026, 11, 26) : j < 9 ? w.t(2026, 3, 10) + (j - 1) * 28 * DAY : j === 10 ? w.t(2026, 11, 14) : j < 15 ? w.t(2026, 11, 18) + (j - 12) * DAY : w.t(2026, 11, 27);
    w.on(when, () => {
      const isList = j % 2 === 1;
      const v = Math.floor(j / 2);
      const change: Change = isList ? { type: 'page', page: 'list', content: table(LIST_HEAD, listRows[v]) } : { type: 'page', page: 'notes', content: `Notes, version ${v + 1}.` };
      w.decide(c[0], change, isList ? `The list, version ${v + 2}` : `Notes, version ${v + 1}`, [c[0], c[1], c[2], ...(j === 9 || j === 11 || j === 15 ? [c[3]] : [])], body);
    });
  }
  for (let j = 1; j <= 3; j++) {
    w.on(w.t(2026, 4, 1) + (j - 1) * 60 * DAY, () => {
      const signers = [...of('north').slice(0, 3), ...of('south').slice(0, 3), ...of('east').slice(0, 3)];
      w.decide(signers[0], { type: 'page', page: 'shared', content: `Shared list, version ${j + 1}.` }, `Network decision ${j}`, signers, { type: 'community' });
    });
  }
  w.on(w.t(2026, 11, 28, 10), () => {
    const signers = [...of('north').slice(0, 3), ...of('south').slice(0, 4), c[0], c[1], ...of('east').slice(0, 1)];
    w.decide(signers[0], { type: 'page', page: 'shared', content: 'parcel-refund.example takes deposits for parcels that do not exist.' }, 'Put parcel-refund.example on the shared list of scam sites', signers, { type: 'community' });
  });
  w.on(w.t(2026, 11, 29, 10), () => {
    w.decide(c[0], { type: 'page', page: 'list', content: table(LIST_HEAD, [...rows3, row('4', 'parcel-refund.example', 'Listed by decision 17. 3 of 5 members signed.')]) }, 'parcel-refund.example takes deposits for parcels that do not exist.', [c[0], c[1]], body);
  });
  await w.play();
  return w;
}

// ---------------------------------------------------------------- Riders Forum

async function riders(me: Person, myKey: KeyPair, shift: number): Promise<Writer> {
  const w = new Writer(shift);
  const named = ['Ruth', 'Owen', 'Jack', 'Iris', 'Finn', me.name, 'Victor'];
  const names = [...named, ...Array.from({ length: 294 }, (_, i) => `Rider ${i + 8}`)];
  const k: Record<string, KeyPair> = {};
  for (const n of names) k[n] = n === me.name ? myKey : w.keep(newKeyPair());
  const mods = ['Owen', 'Ruth', 'Rider 8', 'Rider 9', 'Rider 10', 'Rider 11', me.name, 'Rider 12', 'Rider 13', 'Rider 14', 'Rider 15', 'Rider 16'];
  const everyone = names.filter((n) => n !== me.name);
  const pick = (n: number, skip: string[] = []) => everyone.filter((x) => !skip.includes(x)).slice(0, n).map((x) => k[x]);
  w.at(w.t(2025, 9, 20, 9));
  w.copy = Copy.start({
    // The example groups stay on protocol0 0.1, as they were before 0.2.
    runs: PROTOCOL_0_1,
    key: k.Ruth,
    me: { name: 'Ruth' },
    name: 'Riders Forum',
    clock: w.clock,
    founders: names.slice(1).map((n) => ({ name: n, key: publicOf(k[n]) })),
    subchats: [
      { id: 'general', name: 'General' },
      { id: 'roads', name: 'Road warnings' },
      { id: 'flooded', name: 'Flooded roads', parent: 'roads' },
      { id: 'pay', name: 'Pay changes' },
      { id: 'newcomers', name: 'Newcomers', guests: true },
    ],
    rulesText: table(['No.', 'Rule'], [['1', 'Be kind to each other.'], ['2', 'No ads.']]),
    meta: { kit: 'talk', example: 'riders' },
  });
  w.on(w.t(2026, 1, 10), () => {
    w.decide(k.Ruth, { type: 'team.create', team: { id: 'mods', name: 'Moderators team', members: mods.map((n) => memberId(k[n].sign.pub)), pages: [], powers: ['hide-post', 'pause-member'] } }, 'Choose 12 moderators for 2026', pick(204));
    w.as(k.Ruth).openSubchat({ name: 'Moderators', team: 'mods' });
  });
  w.on(w.t(2026, 6, 15), () => void w.decide(k.Owen, { type: 'member.remove', member: memberId(k.Victor.sign.pub) }, 'Remove a member who sold phone numbers', pick(163, ['Victor'])));
  w.on(w.t(2026, 10, 5), () =>
    void w.decide(k.Ruth, { type: 'page', page: 'rules', content: table(['No.', 'Rule'], [['1', 'Be kind to each other.'], ['2', 'No ads.'], ['3', 'Name no home address.']]) }, 'Add rule 3 on home addresses', pick(171, ['Victor'])),
  );
  const modsTeam = { type: 'team' as const, id: 'mods' };
  w.on(w.t(2026, 11, 18), () => void w.post(k.Iris, 'flooded', 'River Street floods after 1 hour of rain. Take the upper road.'));
  w.on(w.t(2026, 11, 23, 9), () => {
    w.post(k.Iris, 'roads', 'The bridge on Mill Road is closed until Friday.');
    w.post(k.Jack, 'pay', 'My pay for short trips dropped this week. Did anyone else see that?');
    w.post(k.Iris, 'pay', 'Yes. Mine dropped too, on trips under 2 km.');
  });
  w.on(w.t(2026, 11, 24, 9), () => void w.post(k.Jack, 'roads', 'Thanks. I lost 20 minutes there yesterday.'));
  w.on(w.t(2026, 11, 28, 9), () => void w.post(k.Ruth, 'newcomers', 'Welcome. Please read rule 3 before you post. It forbids home addresses.'));
  w.on(w.t(2026, 11, 29, 9), () => {
    w.post(k.Ruth, 'general', 'The monthly meeting is on 6 December at 8 pm, in this sub chat.');
    w.post(k.Jack, 'general', 'I will be there after my last shift.');
  });
  w.on(w.t(2026, 11, 30, 8, 40), () => {
    const finn = w.post(k.Finn, 'roads', 'The customer at 4 Oak Street has a mean dog.');
    w.at(w.t(2026, 11, 30, 8, 45));
    w.decide(k.Owen, { type: 'hide', post: finn }, 'Hide a post in Road warnings', ['Owen', 'Ruth', 'Rider 8', 'Rider 9', 'Rider 10', 'Rider 11', 'Rider 12', 'Rider 13'].map((n) => k[n]), modsTeam);
    const sub = w.copy.view().subchats.find((s) => s.team === 'mods')!.id;
    w.at(w.t(2026, 11, 30, 8, 52));
    w.post(k.Ruth, sub, 'Finn posted the home address of a customer again. It is his third post of that kind.');
    w.at(w.t(2026, 11, 30, 8, 55));
    w.post(k.Owen, sub, 'Rule 3 forbids home addresses. I propose a pause of 30 days.');
    w.at(w.t(2026, 11, 30, 9, 0));
    w.decide(k.Owen, { type: 'pause', member: memberId(k.Finn.sign.pub), days: 30 }, "Pause Finn's posting for 30 days", ['Owen', 'Ruth', 'Rider 8', 'Rider 9', 'Rider 10', 'Rider 11'].map((n) => k[n]), modsTeam);
  });
  await w.play();
  return w;
}

// ---------------------------------------------------------------- all 6

function saveKeys(file: string, keys: Map<string, KeyPair>): void {
  mkdirSync(dirname(file), { recursive: true });
  const old = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Record<string, KeyPair>) : {};
  for (const [id, k] of keys) old[id] = k;
  writeFileSync(file, JSON.stringify(old), { mode: 0o600 });
}

/** The example groups in the order of the sidebar and of Your groups. */
export const EXAMPLE_ORDER = ['flood', 'fishers', 'land', 'riders', 'renters', 'scam'];

/** Makes the 6 example groups and returns the user's copies of them, in the order of EXAMPLE_ORDER. */
export async function seedExamples(o: { me: Person; key: KeyPair; keyFile: string; now?: number }): Promise<Copy[]> {
  const shift = (o.now ?? Date.now()) - REF - 30 * MIN;
  const writers = [
    await flood(o.me, o.key, shift),
    await fishers(o.me, o.key, shift),
    await land(o.me, o.key, shift),
    await riders(o.me, o.key, shift),
    await renters(o.me, o.key, shift),
    await scam(o.me, o.key, shift),
  ];
  const keys = new Map<string, KeyPair>();
  for (const w of writers) for (const [id, k] of w.keys) keys.set(id, k);
  saveKeys(o.keyFile, keys);
  const clock = { now: () => Date.now() };
  return writers.map((w) => Copy.load({ key: o.key, items: w.copy.items(), clock }));
}

/**
 * In example groups only, made-up members do what the click-through shows them doing:
 * when the moderators pause Finn, Finn appeals to all members and 63 members sign at once.
 */
export function exampleReact(copy: Copy, keyFile: string): boolean {
  const v = copy.view();
  if (v.meta.example !== 'riders') return false;
  const pause = v.proposals.find((p) => p.change.type === 'pause' && p.status === 'decided');
  if (!pause || v.proposals.some((p) => p.change.type === 'object' && p.change.target === pause.code)) return false;
  const keys = existsSync(keyFile) ? (JSON.parse(readFileSync(keyFile, 'utf8')) as Record<string, KeyPair>) : {};
  const finn = v.members.find((m) => m.name === 'Finn');
  if (!finn || !keys[finn.id]) return false;
  const appeal = copy.actAs(keys[finn.id]).object({
    target: pause.code,
    reason: 'The address was a warning about a dog. I will name only the street from now on.',
    title: 'End the pause, on Finn\'s appeal',
  });
  let n = 1;
  for (const m of v.members) {
    if (n >= 64) break;
    if (m.status !== 'member' || m.helper || m.id === v.me.id || m.id === finn.id || !keys[m.id]) continue;
    if (['Ruth', 'Owen'].includes(m.name)) continue;
    copy.actAs(keys[m.id]).sign(appeal);
    n++;
  }
  return true;
}
