// No entry of the record holds an email.
// A member is a name and a list of keys. The test builds a whole life of a community (several
// groups, members added, a guest who joins with an invite code and is let in, a group added to the
// network), then reads every entry of every kind of copy, the plain fields and the sealed words
// that a copy can open, and fails on a field named "email" or on any value with an "@".
// It then writes by hand an entry that carries an email field, for a founder, a member.add person,
// a group.add person and a join, and checks that every copy refuses it.
//
// Surface used: only what protocol0 exports. `Copy.items()` gives every entry with its attachment.
// `Copy.read(code)` opens the sealed body (and the words that go with it) with the keys that this
// copy holds. `Copy.readPage(id)` opens a page. `Copy.view()` is what a screen shows.
import { it, expect, describe } from 'vitest';
import {
  Copy,
  MemoryHub,
  newKeyPair,
  publicOf,
  sync,
  syncDirect,
  ready,
  TestClock,
  type KeyPair,
} from 'protocol0';
import { makeGroup, copyOf } from '../src/fixture.js';

const GROUPS = [
  { id: 'north', name: 'North' },
  { id: 'south', name: 'South' },
  { id: 'central', name: 'Central' },
];

/** Every problem in a value: a field named email, or a string with an at sign. */
function problems(value: unknown, where: string, out: string[] = []): string[] {
  if (typeof value === 'string') {
    if (value.includes('@')) out.push(`${where} holds an at sign`);
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => problems(v, `${where}[${i}]`, out));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if (k.toLowerCase().includes('email')) out.push(`${where}.${k} is a field named email`);
      problems(v, `${where}.${k}`, out);
    }
  }
  return out;
}

async function pump(hub: MemoryHub, copies: Copy[], rounds = 3): Promise<void> {
  for (let r = 0; r < rounds; r++) for (const c of copies) await sync(c, [hub]);
}

describe('no email in the record', () => {
  it('the scan itself sees an email field and an at sign', () => {
    expect(problems({ a: { email: 'x' } }, 'v')).toEqual(['v.a.email is a field named email']);
    expect(problems({ a: ['x', 'ann@example.org'] }, 'v')).toEqual(['v.a[1] holds an at sign']);
    expect(problems({ name: 'Ann', key: { sign: 'abc', box: 'def' } }, 'v')).toEqual([]);
  });

  it('every entry of a community that grew in every way holds no email and no at sign', async () => {
    const names = Array.from({ length: 9 }, (_, i) => `${GROUPS[Math.floor(i / 3)].name} ${i % 3 + 1}`);
    const pages = [{ id: 'fund', name: 'Relief fund', content: 'The fund holds $40,000.', keeper: 'north' }];
    const f = await makeGroup(9, { names, groups: GROUPS, groupOf: (i) => GROUPS[Math.floor(i / 3)].id, pages });
    const hub = new MemoryHub();
    const first = f.copies[0];

    // 1. A guest joins with an invite code and is let in.
    const { code } = first.invite();
    await pump(hub, [first], 1);
    const guestKey = newKeyPair();
    const guest = await Copy.join({ code, key: guestKey, me: { name: 'Nora' }, transport: hub, clock: f.clock });
    await pump(hub, [...f.copies, guest]);
    const guestId = first.view().guests.find((g) => g.name === 'Nora')!.id;
    first.letIn(guestId);
    await pump(hub, [...f.copies, guest]);
    guest.post({ subchat: 'newcomers', text: 'Hello from Nora' });
    await pump(hub, [...f.copies, guest]);

    // 2. The group North admits the guest and 1 new person with member.add.
    const ruthKey = newKeyPair();
    const addCode = first.propose({
      title: 'Admit Nora and Ruth',
      change: { type: 'member.add', people: [{ name: 'Nora', key: publicOf(guestKey), guest: guestId }, { name: 'Ruth', key: publicOf(ruthKey) }] },
    });
    syncDirect(...f.copies);
    copyOf(f, 'North 2').sign(addCode);
    syncDirect(...f.copies);
    await pump(hub, [...f.copies, guest]);
    expect(first.view().members.some((m) => m.name === 'Nora' && m.status === 'member')).toBe(true);
    expect(first.view().members.some((m) => m.name === 'Ruth' && m.status === 'member')).toBe(true);

    // 3. A member writes a post, a decision changes a page.
    copyOf(f, 'South 1').post({ subchat: 'general', text: 'The river is at 4 metres.' });
    const pageCode = first.propose({ title: 'Update the fund', change: { type: 'page', page: 'fund', content: 'The fund holds $52,000.' } });
    syncDirect(...f.copies);
    for (const n of ['North 2', 'North 3']) copyOf(f, n).sign(pageCode);
    syncDirect(...f.copies);

    // 4. The community adds a group to the network with group.add.
    const newPeople = ['East 1', 'East 2', 'East 3'].map((name) => ({ name, key: publicOf(newKeyPair()) }));
    const groupCode = first.propose({
      title: 'Add the group East',
      change: { type: 'group.add', group: { id: 'east', name: 'East' }, people: newPeople },
      body: { type: 'community' },
    });
    syncDirect(...f.copies);
    for (const c of f.copies) if (c !== first) c.sign(groupCode);
    syncDirect(...f.copies);
    await pump(hub, [...f.copies, guest]);
    const view = first.view();
    expect(view.proposals.find((p) => p.code === groupCode)?.status).toBe('decided');
    expect(view.groups.map((g) => g.id)).toContain('east');
    expect(view.members.filter((m) => m.group === 'east').map((m) => m.name).sort()).toEqual(['East 1', 'East 2', 'East 3']);
    // Nothing in this life was refused, and a copy loaded again from the entries reads the same
    // groups (the group list of a copy must not change the words of the first entry it was read from).
    for (const c of [...f.copies, guest]) expect(c.refusals()).toEqual([]);
    const again = Copy.load({ key: f.keys[0], items: first.items(), clock: f.clock });
    expect(again.view().groups.map((g) => g.id)).toEqual(['north', 'south', 'central', 'east']);
    expect(again.view().members.filter((m) => m.group === 'east')).toHaveLength(3);

    // Read everything. 3 kinds of copy: the founder, a member of another group, and the guest copy
    // (which became a member). Each opens what its own keys open.
    const readers: [string, Copy][] = [
      ['North 1', first],
      ['South 3', copyOf(f, 'South 3')],
      ['Nora', guest],
    ];
    let opened = 0;
    let total = 0;
    let wordsRead = 0;
    const found: string[] = [];
    for (const [who, c] of readers) {
      for (const item of c.items()) {
        total++;
        const at = `${who}:${item.code.slice(0, 8)}`;
        // The plain fields of the entry, as they travel: author, time, seal, sealed body, shares.
        problems(item.entry, `${at}.entry`, found);
        // The words attached to the entry (a sealed string, or a record of sealed pages).
        if (item.att !== undefined) problems(item.att, `${at}.att`, found);
        // The sealed body and its words, opened with the keys of this copy.
        const text = c.read(item.code);
        if (text !== null) {
          opened++;
          const body = JSON.parse(text) as Record<string, unknown>;
          if (typeof body.text === 'string') wordsRead++;
          problems(body, `${at}.opened`, found);
        }
      }
      for (const it2 of c.outbox()) problems(it2, `${who}:outbox`, found);
      // The pages, opened with the page keys of this copy.
      for (const p of c.view().pages) problems(c.readPage(p.id), `${who}:page ${p.id}`, found);
      // And everything that a screen of this copy can show.
      problems(c.view(), `${who}:view`, found);
    }
    expect(found).toEqual([]);

    // The scan must have read something real: most entries opened, and some words of posts.
    expect(total).toBeGreaterThan(30);
    expect(opened).toBeGreaterThan(total * 0.8);
    expect(wordsRead).toBeGreaterThanOrEqual(3);

    // Each name is in the record with a key and no email.
    for (const m of first.view().members) {
      expect(Object.keys(m).sort()).not.toContain('email');
      expect(m.keys.length).toBeGreaterThan(0);
    }
  });
});

describe('an entry that carries an email field is refused by every copy', () => {
  const REASON = /email/;

  async function setup() {
    const f = await makeGroup(5, { groups: [{ id: 'main', name: 'Main' }] });
    syncDirect(...f.copies);
    return f;
  }

  it('a person of member.add with an email', async () => {
    const f = await setup();
    const ann = copyOf(f, 'Ann');
    const code = ann.forceWrite({
      kind: 'propose',
      title: 'Add Ruth',
      change: { type: 'member.add', people: [{ name: 'Ruth', key: publicOf(newKeyPair()), email: 'ruth@example.org' }] },
      body: { type: 'group' },
      size: 5,
      needed: 3,
    });
    syncDirect(...f.copies);
    for (const [i, c] of f.copies.entries()) {
      const r = c.refusals().find((x) => x.code === code);
      expect(r, `the copy of ${f.names[i]} refuses it`).toBeDefined();
      expect(r!.reason).toMatch(REASON);
      // A refused entry makes no proposal in any copy.
      expect(c.view().proposals.find((p) => p.code === code)).toBeUndefined();
    }
  });

  it('a person of group.add with an email', async () => {
    const f = await makeGroup(6, { groups: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], groupOf: (i) => (i < 3 ? 'a' : 'b') });
    syncDirect(...f.copies);
    const ann = copyOf(f, 'Ann');
    const propose = (id: string, person: Record<string, unknown>) =>
      ann.forceWrite({
        kind: 'propose',
        title: `Add the group ${id}`,
        change: { type: 'group.add', group: { id, name: id }, people: [person] },
        body: { type: 'community' },
        size: 2,
        needed: 2,
      });
    // Control: the same proposal with a name and a key only is accepted by every copy.
    const fine = propose('d', { name: 'Di', key: publicOf(newKeyPair()) });
    const code = propose('c', { name: 'Cy', key: publicOf(newKeyPair()), email: 'cy@example.org' });
    syncDirect(...f.copies);
    for (const [i, c] of f.copies.entries()) {
      expect(c.refusals().find((x) => x.code === fine), `the copy of ${f.names[i]} accepts the proposal with no email`).toBeUndefined();
      expect(c.view().proposals.some((p) => p.code === fine)).toBe(true);
      const r = c.refusals().find((x) => x.code === code);
      expect(r, `the copy of ${f.names[i]} refuses it`).toBeDefined();
      expect(c.view().proposals.some((p) => p.code === code)).toBe(false);
      expect(c.view().groups.map((g) => g.id)).not.toContain('c');
    }
  });

  it('a join that carries an email', async () => {
    const f = await setup();
    const ann = copyOf(f, 'Ann');
    ann.invite();
    syncDirect(...f.copies);
    const stranger: KeyPair = newKeyPair();
    // A hand-written join. The code and its proof do not matter here: the field is refused first.
    const code = ann.forceWrite(
      { kind: 'join', invite: 'x', name: 'Mia', email: 'mia@example.org', key: publicOf(stranger), proof: 'x' },
      { key: stranger },
    );
    syncDirect(...f.copies);
    for (const [i, c] of f.copies.entries()) {
      const r = c.refusals().find((x) => x.code === code);
      expect(r, `the copy of ${f.names[i]} refuses it`).toBeDefined();
      expect(r!.reason).toMatch(REASON);
      expect(c.view().guests.map((g) => g.name)).not.toContain('Mia');
    }
  });

  it('a founder with an email: the first entry is refused by its own copy and by every other copy', async () => {
    await ready();
    const clock = new TestClock();
    const k0 = newKeyPair();
    const k1 = newKeyPair();
    // Copy.start writes no email of its own. The test stands in for a changed app: it wraps the
    // private `write` (the only use of a private name in this file), adds the field to the founders
    // before the first entry is sealed, and keeps the copy that refused it, so that other copies
    // can be given the hand-written first entry.
    // Control: the same start without the field is accepted.
    const good = Copy.start({ key: k0, me: { name: 'Ann' }, name: 'Good start', clock, founders: [{ name: 'Bob', key: publicOf(k1) }] });
    expect(good.view().members.map((m) => m.name).sort()).toEqual(['Ann', 'Bob']);
    const seen: Copy[] = [];
    const real = (Copy.prototype as unknown as { write: (...a: unknown[]) => unknown }).write;
    (Copy.prototype as unknown as { write: (...a: unknown[]) => unknown }).write = function (this: Copy, ...a: unknown[]) {
      seen.push(this);
      const body = a[0] as { kind?: string; founders?: object[] };
      // A changed app adds the field to the founders before it seals the first entry.
      if (body.kind === 'start') body.founders = (body.founders ?? []).map((f) => ({ ...f, email: 'bob@example.org' }));
      return real.apply(this, a);
    };
    try {
      expect(() => Copy.start({ key: k0, me: { name: 'Ann' }, name: 'Bad start', clock, founders: [{ name: 'Bob', key: publicOf(k1) }] })).toThrow(/first entry was refused/);
      expect(seen).toHaveLength(1);
      const items = seen[0].items();
      expect(items).toHaveLength(1);
      // The copies of the founders that receive the hand-written first entry refuse it and never start the group.
      for (const key of [k0, k1]) {
        const other = Copy.load({ key, items, clock });
        expect(other.refusals().some((r) => /email/.test(r.reason))).toBe(true);
        expect(other.view().members).toHaveLength(0);
      }
    } finally {
      (Copy.prototype as unknown as { write: unknown }).write = real;
    }
  });
});
