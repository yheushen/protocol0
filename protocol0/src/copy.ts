// A Copy is 1 computer's copy of 1 record, holding 1 key of that computer or app.
// It checks every entry by itself (P1) and works out the state of the group from the record.
import {
  boxKeyFromSecret,
  canonical,
  dec,
  enc,
  fromB64,
  hashBytes,
  hashText,
  openSealed,
  openWithKey,
  publicOf,
  randomCodeWords,
  randomId,
  randomKey,
  sealTo,
  sealWithKey,
  signKeyFromSeed,
  signText,
  toB64,
  type KeyPair,
} from './crypto.js';
import { EntryStore, signEntry, type Entry, type Share, type UnsignedEntry } from './record.js';
import { apply, currentVersion, defaultSettings, emptyState, groupsSigned, proposalNumbers, rules02, LINK_MINUTES, type Ctx, type Member, type S } from './state.js';
import { systemClock } from './clock.js';
import { memberId } from './ids.js';
import { VERSIONS } from './version.js';
import { isAllowedThreshold } from './threshold.js';
import type {
  BodyRef,
  Change,
  Clock,
  ForceOptions,
  GroupView,
  LoadOptions,
  Person,
  ProtocolVersion,
  ReceiveReport,
  Refusal,
  StartOptions,
  Transport,
  WireItem,
} from './types.js';

export class ProtocolError extends Error {}

interface Note {
  record: string;
  name: string;
  door: string;
  doorKey: string;
  relays: string[];
}

/** The mailbox on a relay where a code finds its sealed note. */
export function mailboxOf(code: string): string {
  return 'mbx-' + hashText('box ' + code).slice(0, 32);
}

function noteKey(code: string): string {
  return hashText('note ' + code);
}

function noteItem(code: string, note: Note): WireItem {
  const sealed = sealWithKey(JSON.stringify(note), noteKey(code));
  return { code: hashText(sealed), entry: { v: 1, rec: '', prev: [], by: '', t: 0, seal: 'note', body: sealed, sig: '' } };
}

function readNotes(code: string, items: WireItem[]): Note[] {
  const out: Note[] = [];
  for (const i of items) {
    if (i?.entry?.seal !== 'note') continue;
    const text = openWithKey(i.entry.body, noteKey(code));
    if (text) {
      try {
        out.push(JSON.parse(text) as Note);
      } catch {
        // not a note for this code
      }
    }
  }
  return out;
}

function asList(t: Transport | Transport[]): Transport[] {
  return Array.isArray(t) ? t : [t];
}

/** The versions a copy runs, as a list. With none named, every version this protocol0 runs. */
function versionList(r: ProtocolVersion | readonly ProtocolVersion[] | undefined): readonly ProtocolVersion[] {
  if (!r) return VERSIONS;
  const list = (Array.isArray(r) ? r : [r]) as readonly ProtocolVersion[];
  return list.length ? list : VERSIONS;
}

/** In words: the versions a copy runs, such as "0.1 and 0.2". */
function versionWords(r: readonly ProtocolVersion[]): string {
  return r.map((v) => v.version).join(' and ');
}

function slug(name: string): string {
  return (name.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 12) || 'group');
}

/** How many groups of 4 letters follow the short name in an invite code: 7 x 4 x 5 bits = 140 bits of chance. */
export const INVITE_CODE_GROUPS = 7;

/**
 * A new invite code: the short group name, then 7 groups of 4 letters from an alphabet of 32, joined by '-'.
 * Each letter comes from the cryptographic random source with no bias, so the code holds 140 bits of chance
 * and a relay cannot guess it from the mailbox name.
 */
export function newInviteCode(groupName: string): string {
  const groups: string[] = [];
  for (let i = 0; i < INVITE_CODE_GROUPS; i++) groups.push(randomCodeWords(4));
  return [slug(groupName), ...groups].join('-');
}

export class Copy {
  /** The record id: the code of the first entry. */
  id = '';
  private store = new EntryStore(() => this.clock.now());
  private keyring = new Map<string, string[]>();
  private scanned = new Set<string>();
  private haveShares = new Set<string>();
  private bodyCache = new Map<string, Record<string, unknown> | null>();
  private doors = new Map<string, { pub: string; sec: string }>();
  private s: S = emptyState();
  private sOrder: string[] = [];
  private dirty = true;
  private forceFull = false;
  private structural: Refusal[] = [];
  private mail: { box: string; item: WireItem }[] = [];
  private note: Note | null = null;
  private sharing = false;
  private signer: KeyPair | null = null;
  /** For sync: what was pushed to each transport, and where each pull stopped. */
  readonly pushed = new Map<string, Set<string>>();
  readonly cursors = new Map<string, number>();

  private constructor(
    private readonly key: KeyPair,
    private readonly clock: Clock,
    private readonly runs: readonly ProtocolVersion[],
  ) {
    this.ctx.runs = runs;
  }

  // ----- making copies

  /** Starts a new group. The first entry is signed with the founder's key. */
  static start(o: StartOptions): Copy {
    const runs = versionList(o.runs);
    // A new group starts on the newest version this copy runs.
    const startOn = runs[runs.length - 1]!;
    const clock = o.clock ?? systemClock();
    const base = defaultSettings(startOn);
    const settings = { ...base, ...(o.settings ?? {}), protocol: { ...startOn }, guests: { ...base.guests, ...(o.settings?.guests ?? {}) } };
    for (const k of ['rulePage', 'constitution', 'memberList', 'hidePost'] as const) {
      if (!isAllowedThreshold(settings[k])) throw new ProtocolError('protocol0 refuses a number at or below half');
    }
    const c = new Copy(o.key, clock, runs);
    const g0 = 'g' + randomId(4);
    const q = 'q' + randomId(4);
    const gv = randomKey();
    const qv = randomKey();
    const wv = randomKey();
    c.addKey(g0, gv);
    c.addKey(q, qv);
    c.addKey(wordsKeyOf(g0), wv);
    const groups = o.groups?.length ? o.groups : [{ id: 'main', name: o.name }];
    const founders = [
      { name: o.me.name, key: publicOf(o.key), group: groups[0].id },
      ...(o.founders ?? []).map((f) => ({ name: f.name, key: f.key, group: f.group ?? groups[0].id })),
    ];
    const seeds = [
      { id: 'constitution', name: 'Constitution', content: o.constitutionText ?? '', keeper: 'group' },
      { id: 'rules', name: 'Rule book', content: o.rulesText ?? '', keeper: 'group' },
      ...(o.pages ?? []).map((p) => ({ id: p.id ?? 'p' + randomId(4), name: p.name, content: p.content, keeper: p.keeper ?? 'group' })),
    ];
    const pageMap: Record<string, { key: string; sealed: string }> = {};
    const pages = seeds.map((p) => {
      const keyId = 'p' + randomId(4);
      const v = randomKey();
      c.addKey(keyId, v);
      pageMap[p.id] = { key: keyId, sealed: sealWithKey(p.content, v) };
      return { id: p.id, name: p.name, keeper: p.keeper, keyId, value: v };
    });
    const teams = (o.teams ?? []).map((r) => ({ ...r, keyId: 'r' + randomId(4), value: randomKey() }));
    const shares: Share[] = [];
    for (const f of founders) {
      for (const [id, v] of [[g0, gv], [q, qv], [wordsKeyOf(g0), wv], ...pages.map((p) => [p.keyId, p.value])]) shares.push({ to: f.key.box, key: id, sealed: sealTo(v, f.key.box) });
    }
    for (const r of teams) {
      c.addKey(r.keyId, r.value);
      for (const f of founders) if (r.members.includes(memberId(f.key.sign))) shares.push({ to: f.key.box, key: r.keyId, sealed: sealTo(r.value, f.key.box) });
    }
    const body = {
      kind: 'start',
      name: o.name,
      meta: o.meta ?? {},
      settings,
      constitutionText: o.constitutionText ?? '',
      rulesText: o.rulesText ?? '',
      groups,
      founders,
      subchats: (o.subchats ?? []).map((sc) => ({ id: sc.id ?? 's' + randomId(4), name: sc.name, parent: sc.parent, guests: !!sc.guests })),
      pages: pages.map((p) => ({ id: p.id, name: p.name, keeper: p.keeper, keyId: p.keyId })),
      teams: teams.map((r) => ({ id: r.id, name: r.name, parent: r.parent, members: r.members, pages: r.pages, powers: r.powers, keyId: r.keyId })),
      keys: { group: g0, guest: q },
    };
    const att = { seal: 'pages', data: toB64(enc.encode(JSON.stringify(pageMap))) };
    c.write(body, { seal: 'k:' + g0, prev: [], att, shares, check: false });
    if (!c.s.started) throw new ProtocolError('the first entry was refused');
    return c;
  }

  /** Loads a copy from entries, for example from disk or from another copy. */
  static load(o: LoadOptions): Copy {
    const c = new Copy(o.key, o.clock ?? systemClock(), versionList(o.runs));
    c.receive(o.items);
    return c;
  }

  /** Joins a group as a guest with a one-time code from an invite (P13). */
  static async join(o: { code: string; key: KeyPair; me: Person; transport: Transport | Transport[]; clock?: Clock }): Promise<Copy> {
    const ts = asList(o.transport);
    const note = await findNote(o.code, ts);
    if (!note) throw new ProtocolError('no group answers to this code');
    const c = await Copy.fetch(o.key, o.clock, note, ts);
    const inv = signKeyFromSeed(o.code);
    const proof = signText(`join ${note.record} ${o.key.sign.pub}`, inv.sec);
    c.write({ kind: 'join', invite: inv.pub, name: o.me.name, key: publicOf(o.key), proof }, { seal: 'door:' + note.doorKey, check: false });
    const { sync } = await import('./transport.js');
    await sync(c, ts);
    return c;
  }

  /** A new computer or app takes a link code and gets its own key on the member list (P2, P18). */
  static async acceptLink(o: { code: string; key: KeyPair; label: string; transport: Transport | Transport[]; clock?: Clock }): Promise<Copy[]> {
    const ts = asList(o.transport);
    const box = mailboxOf(o.code);
    const notes: Note[] = [];
    for (const t of ts) {
      try {
        for (const n of readNotes(o.code, (await t.pull(box, 0)).items)) if (!notes.some((x) => x.record === n.record)) notes.push(n);
      } catch {
        // a silent transport
      }
    }
    if (notes.length === 0) throw new ProtocolError('no group answers to this code');
    const offer = signKeyFromSeed(o.code);
    const { sync } = await import('./transport.js');
    const out: Copy[] = [];
    for (const note of notes) {
      const c = await Copy.fetch(o.key, o.clock, note, ts);
      const proof = signText(`link ${note.record} ${o.key.sign.pub}`, offer.sec);
      c.write({ kind: 'linkjoin', offer: offer.pub, key: publicOf(o.key), label: o.label, proof }, { seal: 'door:' + note.doorKey, check: false });
      await sync(c, ts);
      out.push(c);
    }
    return out;
  }

  private static async fetch(key: KeyPair, clock: Clock | undefined, note: Note, ts: Transport[]): Promise<Copy> {
    const c = new Copy(key, clock ?? systemClock(), VERSIONS);
    c.note = note;
    c.id = note.record;
    for (const t of ts) {
      try {
        const { items, next } = await t.pull(note.record, 0);
        c.receive(items);
        c.cursors.set(`${t.name}|${note.record}`, next);
      } catch {
        // a silent transport
      }
    }
    if (!c.store.root) throw new ProtocolError('the group could not be reached');
    return c;
  }

  /** Makes a link code that works once, for 10 minutes, for all the given copies of 1 member. */
  static offerLink(copies: Copy[], label: string): { code: string } {
    const code = `${randomCodeWords(4)}-${randomCodeWords(4)}-${randomCodeWords(4)}`;
    const pub = signKeyFromSeed(code).pub;
    for (const c of copies) {
      c.ensureState();
      c.write({ kind: 'linkoffer', pub, expires: c.clock.now() + LINK_MINUTES * 60_000, label }, { check: true });
      c.mail.push({ box: mailboxOf(code), item: noteItem(code, c.noteFor()) });
    }
    return { code };
  }

  // ----- reading

  /** The public signing key of this copy, or of the key it acts as right now. */
  get myKey(): string {
    return (this.signer ?? this.key).sign.pub;
  }

  /**
   * Writes with another key that this computer holds, such as a second app or a made-up example member.
   * Every entry is still checked by this copy with the same rules, as every other copy will check it.
   */
  actAs(key: KeyPair): Pick<Copy, 'post' | 'propose' | 'sign' | 'object' | 'openSubchat' | 'letIn' | 'invite' | 'leave'> {
    const run = <T>(f: () => T): T => {
      const before = this.signer;
      this.signer = key;
      this.sharing = true;
      try {
        return f();
      } finally {
        this.signer = before;
        this.sharing = false;
      }
    };
    return {
      post: (o) => run(() => this.post(o)),
      propose: (o) => run(() => this.propose(o)),
      sign: (p) => run(() => this.sign(p)),
      object: (o) => run(() => this.object(o)),
      openSubchat: (o) => run(() => this.openSubchat(o)),
      letIn: (g) => run(() => this.letIn(g)),
      invite: () => run(() => this.invite()),
      leave: () => run(() => this.leave()),
    };
  }

  /** The state of the group as this copy sees it now. */
  view(): GroupView {
    this.ensureState();
    return buildView(this.s, this.clock.now(), this.myKey, this.runs, this.note?.name);
  }

  /** Every entry of this copy with its words, ready to pass to another copy. */
  items(): WireItem[] {
    return this.store.order().map((code) => {
      const att = this.store.attachments.get(code);
      return att === undefined ? { code, entry: this.store.entries.get(code)! } : { code, entry: this.store.entries.get(code)!, att };
    });
  }

  /** Mailbox items (invite and link notes) waiting to be sent by sync. */
  outbox(): { box: string; item: WireItem }[] {
    return [...this.mail];
  }

  /** Every entry this copy refused, with the reason. */
  refusals(): Refusal[] {
    this.ensureState();
    const seen = new Set<string>();
    const out: Refusal[] = [];
    for (const r of [...this.structural, ...this.s.refused]) {
      const k = r.code + '|' + r.reason;
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(r);
    }
    return out;
  }

  /** Opens the content of 1 entry, or gives null when this copy holds no key for it. */
  read(code: string): string | null {
    const e = this.store.entries.get(code);
    if (!e) return null;
    const body = this.ctx.open(code, e);
    if (!body) return null;
    const text = this.ctx.openAtt(code, e);
    return canonical(text !== null ? { ...body, text } : body);
  }

  /** The current version of a page: its words if this copy holds the page key, else only sealed bytes. */
  readPage(page: string): { opened: boolean; content: string | null; sealed: string | null } {
    this.ensureState();
    const order = this.store.order();
    let wanted: string | undefined;
    const pg = this.s.pages.get(page);
    if (pg) wanted = pg.versions[pg.versions.length - 1]?.decision;
    let found: { key: string; sealed: string } | null = null;
    const look = (code: string) => {
      const e = this.store.entries.get(code);
      if (!e?.att || e.att.seal !== 'pages') return null;
      const a = this.store.attachments.get(code);
      if (!a) return null;
      try {
        return (JSON.parse(dec.decode(fromB64(a))) as Record<string, { key: string; sealed: string }>)[page] ?? null;
      } catch {
        return null;
      }
    };
    if (wanted) found = look(wanted);
    if (!found) {
      for (let i = order.length - 1; i >= 0 && !found; i--) found = look(order[i]);
    }
    if (pg && pg.versions.length > 0 && wanted && !look(wanted)) {
      // the current version came from an undo; the members hold its words in the state
      const content = pg.versions[pg.versions.length - 1].content;
      return { opened: content !== null, content, sealed: found?.sealed ?? null };
    }
    if (!found) return { opened: false, content: null, sealed: null };
    const content = this.openText('k:' + found.key, found.sealed);
    return { opened: content !== null, content, sealed: found.sealed };
  }

  /** The codes no entry builds on yet. */
  heads(): string[] {
    return this.store.heads();
  }

  // ----- receiving

  /** Takes entries from another copy. Each entry is checked before it is held. */
  receive(items: WireItem[]): ReceiveReport {
    this.store.releaseFuture();
    const before = new Set(this.store.entries.keys());
    const attBefore = this.store.attachments.size;
    const refused: Refusal[] = [];
    items.forEach((it, i) => {
      if (!it || !it.entry || it.entry.seal === 'note') return;
      const existing = this.store.entries.get(it.code);
      if (existing === it.entry) {
        if (it.att !== undefined && !this.store.attachments.has(it.code)) this.store.add(it.entry, it.att, it.code);
        return;
      }
      const r = this.store.add(it.entry, it.att, it.code);
      if (!r.ok && !r.waiting) {
        const ref: Refusal = { number: i + 1, code: r.code, by: typeof it.entry.by === 'string' ? it.entry.by.slice(0, 6) : undefined, reason: r.reason ?? 'refused' };
        refused.push(ref);
        this.structural.push(ref);
      }
    });
    const added = [...this.store.entries.keys()].filter((c) => !before.has(c));
    if (added.length > 0 || this.store.attachments.size !== attBefore) {
      this.dirty = true;
      if (this.store.attachments.size !== attBefore) this.forceFull = true;
    }
    this.ensureState();
    const addedSet = new Set(added);
    for (const r of this.s.refused) if (addedSet.has(r.code)) refused.push(r);
    if (added.length > 0) this.shareKeys();
    return { added, refused, waiting: this.store.waitingCount() };
  }

  // ----- writing. Each call checks the rules first and refuses what every copy would refuse.

  post(o: { subchat: string; text: string; replyTo?: string }): string {
    this.needWrite();
    const s = this.s;
    const sub = s.subchats.get(o.subchat);
    let bodySeal: string | undefined;
    if (sub?.guests && s.guestKey && this.hasKey(s.guestKey)) bodySeal = 'k:' + s.guestKey;
    let attSeal: string;
    if (sub?.team) {
      const team = s.teams.get(sub.team);
      const rk = team?.keyIds[team.keyIds.length - 1];
      if (!rk || !this.hasKey(rk)) throw new ProtocolError('only members of the team post in its talk');
      attSeal = 'k:' + rk;
    } else if (bodySeal) attSeal = bodySeal;
    else {
      // The words of a post are sealed with the words key, which a guest gets only after a member lets the guest in.
      const g = s.currentGroupKey;
      attSeal = g && this.hasKey(wordsKeyOf(g)) && this.defaultSeal() === 'k:' + g ? 'k:' + wordsKeyOf(g) : this.defaultSeal();
    }
    return this.write({ kind: 'post', subchat: o.subchat, replyTo: o.replyTo }, { seal: bodySeal, att: { seal: attSeal, data: this.sealText(attSeal, o.text) }, check: true });
  }

  /** Opens a sub chat directly, when the constitution lets any member do so. Returns its id. */
  openSubchat(o: { name: string; parent?: string; team?: string; guests?: boolean }): string {
    this.needWrite();
    const id = 's' + randomId(6);
    this.write({ kind: 'subchat', id, name: o.name, parent: o.parent, team: o.team, guests: !!o.guests }, { check: true });
    return id;
  }

  /** Writes a proposal. The proposal counts as the proposer's signature. Returns its code. */
  propose(o: { change: Change; title: string; body?: BodyRef; from?: string }): string {
    this.needWrite();
    const s = this.s;
    const me = this.member();
    const body = o.body ?? { type: 'group' };
    const nums = proposalNumbers(s, o.change, body, me.id);
    if (typeof nums === 'string') throw new ProtocolError(nums);
    const c = o.change;
    const shares: Share[] = [];
    const newKeys: Record<string, string> = {};
    let att: { seal: string; data: string } | undefined;
    if (c.type === 'member.remove') {
      const id = 'g' + randomId(4);
      const v = randomKey();
      newKeys.group = id;
      this.addKey(id, v);
      for (const box of this.recipients((m) => m.id !== c.member, 'all')) shares.push({ to: box, key: id, sealed: sealTo(v, box) });
      const wv = randomKey();
      this.addKey(wordsKeyOf(id), wv);
      for (const box of this.recipients((m) => m.id !== c.member)) shares.push({ to: box, key: wordsKeyOf(id), sealed: sealTo(wv, box) });
    }
    if (c.type === 'team.create' || c.type === 'team.members') {
      const id = 'r' + randomId(4);
      const v = randomKey();
      newKeys.team = id;
      this.addKey(id, v);
      const members = c.type === 'team.create' ? c.team.members : c.members;
      for (const box of this.recipients((m) => members.includes(m.id), false)) shares.push({ to: box, key: id, sealed: sealTo(v, box) });
    }
    if (c.type === 'page') {
      const pg = s.pages.get(c.page);
      let keyId = pg?.keyId;
      let v = keyId ? this.keyValue(keyId) : null;
      if (!pg) {
        keyId = 'p' + randomId(4);
        v = randomKey();
        newKeys.page = keyId;
        this.addKey(keyId, v);
        for (const box of this.recipients(() => true)) shares.push({ to: box, key: keyId, sealed: sealTo(v, box) });
      }
      if (!keyId || !v) throw new ProtocolError('this copy holds no key for that page');
      att = { seal: 'pages', data: toB64(enc.encode(JSON.stringify({ [c.page]: { key: keyId, sealed: sealWithKey(c.content, v) } }))) };
    }
    const proposal = {
      kind: 'propose',
      title: o.title,
      change: c,
      body: nums.body,
      size: nums.size,
      needed: nums.needed,
      base: currentVersion(s, c),
      newKeys: Object.keys(newKeys).length ? newKeys : undefined,
      from: o.from,
    };
    return this.write(proposal, { att, shares, check: true });
  }

  sign(proposal: string): string {
    this.needWrite();
    return this.write({ kind: 'sign', proposal }, { check: true });
  }

  /** Writes an objection: a proposal to stop or undo a proposal or decision (P7). */
  object(o: { target: string; reason: string; forGuest?: string; title?: string }): string {
    this.needWrite();
    const t = this.s.proposals.get(o.target);
    if (!t) throw new ProtocolError('it objects to a proposal that does not exist');
    const body: BodyRef = t.body.type === 'community' ? { type: 'community' } : { type: 'group', id: t.body.type === 'group' ? t.body.id : this.s.teams.get(t.body.id)?.group };
    return this.propose({ change: { type: 'object', target: o.target, reason: o.reason, forGuest: o.forGuest }, title: o.title ?? `Objection to: ${t.title}`, body });
  }

  /** Proposes a new name for the group (version 0.2). It needs the number for the constitution. Returns its code. */
  rename(o: { name: string; title?: string }): string {
    this.needWrite();
    this.need02();
    const name = typeof o.name === 'string' ? o.name.trim() : '';
    const n = [...name].length;
    if (n < 1 || n > 60) throw new ProtocolError('a name has 1 to 60 characters');
    return this.propose({ change: { type: 'group.rename', name }, title: o.title ?? `Rename the group to ${name}`, body: this.groupBody() });
  }

  /**
   * Proposes to close the group (version 0.2). It needs the number for the constitution. Once it takes effect,
   * every copy refuses every new entry except an objection to it and its signatures. Returns its code.
   */
  close(o: { title?: string } = {}): string {
    this.needWrite();
    this.need02();
    if (this.s.closedBy) throw new ProtocolError('the group is closed already');
    return this.propose({ change: { type: 'group.close' }, title: o.title ?? 'Close the group', body: this.groupBody() });
  }

  /** The body that decides about the whole record: the community in a community, else the group. */
  private groupBody(): BodyRef {
    return this.s.groups.length > 1 ? { type: 'community' } : { type: 'group' };
  }

  private need02(): void {
    if (!rules02(this.s, this.ctx)) throw new ProtocolError(`this group runs protocol0 ${this.s.settings.protocol.version}; renaming and closing need protocol0 0.2`);
  }

  /** Writes an invite with the public half of a one-time code. Returns the code. */
  invite(): { code: string } {
    this.needWrite();
    this.member();
    const code = newInviteCode(this.s.name);
    this.write({ kind: 'invite', pub: signKeyFromSeed(code).pub }, { check: true });
    this.mail.push({ box: mailboxOf(code), item: noteItem(code, this.noteFor()) });
    return { code };
  }

  /** Lets a guest post (P13). */
  letIn(guest: string): string {
    this.needWrite();
    return this.write({ kind: 'letin', guest }, { check: true });
  }

  /** Leaves the group. The copy stays. */
  leave(): string {
    this.needWrite();
    return this.write({ kind: 'leave' }, { check: true });
  }

  /** A helper writes an answer in its own thread (P15). */
  answer(text: string, replyTo?: string): string {
    this.ensureState();
    const seal = this.defaultSeal();
    return this.write({ kind: 'answer', replyTo }, { seal, att: { seal, data: this.sealText(seal, text) }, check: this.s.started });
  }

  /** Shares keys with members who lack them. Runs by itself after receive and after writing. */
  shareKeys(): string | null {
    this.ensureState();
    const s = this.s;
    if (!s.started || this.sharing) return null;
    const me = s.keyIndex.get(this.myKey);
    // A closed group takes no keys entry (P14), so nothing is shared while it is closed.
    if (!me || me.role !== 'member' || s.members.get(me.who)?.status !== 'member' || !this.canWriteNow() || s.closedBy) return null;
    const pageKeys = [...s.pages.values()].map((p) => p.keyId).filter(Boolean);
    const want: { to: string; key: string }[] = [];
    for (const m of s.members.values()) {
      if (m.status !== 'member') continue;
      for (const k of m.keys) {
        const box = m.boxes[k];
        if (!box) continue;
        if (m.helper) {
          for (const pid of s.settings.helperPages) {
            const pg = s.pages.get(pid);
            if (pg?.keyId) want.push({ to: box, key: pg.keyId });
          }
          want.push({ to: box, key: 'doorpub:' + s.currentGroupKey });
          continue;
        }
        for (const id of [...s.groupKeys, ...s.groupKeys.map(wordsKeyOf), s.guestKey, ...pageKeys]) want.push({ to: box, key: id });
        for (const team of s.teams.values()) if (team.members.includes(m.id)) for (const id of team.keyIds) want.push({ to: box, key: id });
      }
    }
    for (const g of s.guests.values()) {
      want.push({ to: g.box, key: s.guestKey });
      // A guest who waits reads the group's structure and the sub chats open to guests. The words of the other
      // sub chats and the pages open only after a member lets the guest in, so a code that someone guessed or found
      // opens no words (P13, P16).
      if (s.settings.guests.read !== 'open') {
        for (const id of s.groupKeys) want.push({ to: g.box, key: id });
        if (g.letIn) for (const id of [...s.groupKeys.map(wordsKeyOf), ...pageKeys]) want.push({ to: g.box, key: id });
      }
    }
    const shares: Share[] = [];
    const seen = new Set<string>();
    for (const w of want) {
      const k = w.to + '|' + w.key;
      if (this.haveShares.has(k) || seen.has(k)) continue;
      seen.add(k);
      const v = w.key.startsWith('doorpub:') ? this.doorPub(w.key.slice(8)) : this.keyValue(w.key);
      if (!v) continue;
      shares.push({ to: w.to, key: w.key, sealed: sealTo(v, w.to) });
    }
    if (shares.length === 0) return null;
    this.sharing = true;
    try {
      return this.write({ kind: 'keys' }, { shares, check: true });
    } finally {
      this.sharing = false;
    }
  }

  /**
   * Writes any entry body without checking it here, as a changed app would.
   * Other copies still check it. Used by the attack tests.
   */
  forceWrite(body: Record<string, unknown>, o: ForceOptions = {}): string {
    this.ensureState();
    const seal = o.seal === 'none' ? 'none' : this.defaultSeal();
    const att = o.text !== undefined && seal !== 'none' ? { seal, data: this.sealText(seal, o.text) } : undefined;
    return this.write(body, { seal, prev: o.prev, t: o.t, key: o.key, att, check: false });
  }

  // ----- inside

  /** Earlier entries of an entry. An entry never changes, so its set never changes either. */
  private ancCache = new Map<string, Set<string>>();
  /** The place of each entry in the order of the last reading, to stop a search early. */
  private pos = new Map<string, number>();

  private ancestorsOf(b: string): Set<string> {
    const hit = this.ancCache.get(b);
    if (hit) return hit;
    const set = new Set<string>();
    const stack = [...(this.store.entries.get(b)?.prev ?? [])];
    while (stack.length) {
      const c = stack.pop()!;
      if (set.has(c)) continue;
      set.add(c);
      for (const q of this.store.entries.get(c)?.prev ?? []) if (!set.has(q)) stack.push(q);
    }
    this.ancCache.set(b, set);
    return set;
  }

  /** True when `a` is an earlier entry that `b` builds on. Entries placed before `a` cannot lead to it. */
  private isAncestor(a: string, b: string): boolean {
    if (a === b) return false;
    const hit = this.ancCache.get(b);
    if (hit) return hit.has(a);
    const floor = this.pos.get(a) ?? -1;
    const seen = new Set<string>();
    const stack = [...(this.store.entries.get(b)?.prev ?? [])];
    while (stack.length) {
      const c = stack.pop()!;
      if (c === a) return true;
      if (seen.has(c) || (this.pos.get(c) ?? Infinity) < floor) continue;
      seen.add(c);
      stack.push(...(this.store.entries.get(c)?.prev ?? []));
    }
    return false;
  }

  /**
   * For a link code that 2 or more keys used: the use that another key built on, and the rival uses did not,
   * counts. When both or none have such an entry, no use counts ('').
   */
  private linkWinners(): Map<string, string> {
    const out = new Map<string, string>();
    const byOffer = new Map<string, { code: string; key: string }[]>();
    for (const u of this.s.linkUses) {
      const list = byOffer.get(u.offer) ?? [];
      if (!list.some((x) => x.code === u.code)) list.push(u);
      byOffer.set(u.offer, list);
    }
    for (const [offer, uses] of byOffer) {
      if (new Set(uses.map((u) => u.key)).size < 2) continue;
      const rivals = new Set(uses.map((u) => u.key));
      const witnessed = uses.filter((u) => {
        for (const [code, e] of this.store.entries) {
          if (rivals.has(e.by) || !this.isAncestor(u.code, code)) continue;
          if (uses.every((o) => o.code === u.code || !this.isAncestor(o.code, code))) return true;
        }
        return false;
      });
      out.set(offer, witnessed.length === 1 ? witnessed[0]!.code : '');
    }
    return out;
  }

  private ctx: Ctx = {
    isAncestor: (a, b) => this.isAncestor(a, b),
    cuts: new Map(),
    linkWinners: new Map(),
    open: (code, e) => {
      if (this.bodyCache.has(code)) return this.bodyCache.get(code)!;
      const text = this.openText(e.seal, e.body);
      let b: Record<string, unknown> | null = null;
      if (text !== null) {
        try {
          const x = JSON.parse(text);
          b = x && typeof x === 'object' && !Array.isArray(x) ? x : { kind: '?' };
        } catch {
          b = { kind: '?' };
        }
      }
      this.bodyCache.set(code, b);
      return b;
    },
    openAtt: (code, e) => {
      if (!e.att || e.att.seal === 'pages') return null;
      const a = this.store.attachments.get(code);
      if (a === undefined) return null;
      return this.openText(e.att.seal, a);
    },
    openPage: (code, page) => {
      const e = this.store.entries.get(code);
      if (!e?.att || e.att.seal !== 'pages') return null;
      const a = this.store.attachments.get(code);
      if (a === undefined) return null;
      try {
        const x = (JSON.parse(dec.decode(fromB64(a))) as Record<string, { key: string; sealed: string }>)[page];
        return x ? this.openText('k:' + x.key, x.sealed) : null;
      } catch {
        return null;
      }
    },
  };

  private addKey(id: string, v: string): boolean {
    const list = this.keyring.get(id) ?? [];
    if (list.includes(v)) return false;
    list.push(v);
    this.keyring.set(id, list);
    return true;
  }

  private hasKey(id: string): boolean {
    return (this.keyring.get(id)?.length ?? 0) > 0;
  }

  private keyValue(id: string): string | null {
    return this.keyring.get(id)?.[0] ?? null;
  }

  private doorOf(v: string): { pub: string; sec: string } {
    let d = this.doors.get(v);
    if (!d) {
      d = boxKeyFromSecret(v);
      this.doors.set(v, d);
    }
    return d;
  }

  private doorPub(groupKeyId: string): string | null {
    const v = this.keyValue(groupKeyId);
    if (v) return this.doorOf(v).pub;
    const known = this.keyValue('doorpub:' + groupKeyId);
    if (known) return known;
    if (this.note?.doorKey === groupKeyId) return this.note.door;
    return null;
  }

  private openText(seal: string, data: string): string | null {
    if (seal === 'none') return data;
    if (seal.startsWith('k:')) {
      for (const k of this.keyring.get(seal.slice(2)) ?? []) {
        const t = openWithKey(data, k);
        if (t !== null) return t;
      }
      return null;
    }
    if (seal.startsWith('door:')) {
      for (const k of this.keyring.get(seal.slice(5)) ?? []) {
        const t = openSealed(data, this.doorOf(k));
        if (t !== null) return t;
      }
      return null;
    }
    return null;
  }

  private sealText(seal: string, text: string): string {
    if (seal === 'none') return text;
    if (seal.startsWith('k:')) {
      const v = this.keyValue(seal.slice(2));
      if (!v) throw new ProtocolError('this copy holds no key to seal with');
      return sealWithKey(text, v);
    }
    if (seal.startsWith('door:')) {
      const pub = this.doorPub(seal.slice(5));
      if (!pub) throw new ProtocolError('this copy holds no door key of the group');
      return sealTo(text, pub);
    }
    throw new ProtocolError('unknown seal');
  }

  private defaultSeal(): string {
    const s = this.s;
    const me = s.keyIndex.get(this.myKey);
    const door = (): string | null => {
      for (const id of [s.currentGroupKey, ...[...s.groupKeys].reverse()]) if (id && this.doorPub(id)) return 'door:' + id;
      for (const k of [...this.keyring.keys()].reverse()) if (k.startsWith('doorpub:')) return 'door:' + k.slice(8);
      if (this.note) return 'door:' + this.note.doorKey;
      return null;
    };
    if (me?.role === 'helper' || (!s.started && !this.note)) {
      const d = door();
      if (d) return d;
    }
    if (s.currentGroupKey && this.hasKey(s.currentGroupKey)) return 'k:' + s.currentGroupKey;
    // A member never seals with an older group key: after a removal the removed member holds it (P14, P16).
    if (s.currentGroupKey && this.activeMember()) throw new ProtocolError('this copy waits for the new group key of the group');
    for (const id of [...s.groupKeys].reverse()) if (this.hasKey(id)) return 'k:' + id;
    if (s.guestKey && this.hasKey(s.guestKey)) return 'k:' + s.guestKey;
    const d = door();
    if (d) return d;
    throw new ProtocolError('this copy holds no key to seal with');
  }

  /** Box keys of every key of the active members that pass the filter, and of guests who read the group. */
  /** withGuests: true gives let-in guests (for words and pages), 'all' gives every guest (for group keys). */
  private recipients(filter: (m: Member) => boolean, withGuests: boolean | 'all' = true): string[] {
    const s = this.s;
    const out: string[] = [];
    for (const m of s.members.values()) {
      if (m.status !== 'member' || m.helper || !filter(m)) continue;
      for (const k of m.keys) if (m.boxes[k]) out.push(m.boxes[k]);
    }
    if (withGuests && s.settings.guests.read !== 'open') for (const g of s.guests.values()) if (g.letIn || withGuests === 'all') out.push(g.box);
    return out;
  }

  private member(): Member {
    const me = this.s.keyIndex.get(this.myKey);
    if (!me) throw new ProtocolError('this key is not on the member list');
    if (me.role === 'guest') throw new ProtocolError('a guest cannot do this; a member does it for the guest');
    if (me.role === 'helper') throw new ProtocolError('a helper cannot do this');
    const m = this.s.members.get(me.who)!;
    if (m.status !== 'member') throw new ProtocolError(m.status === 'removed' ? 'this member was removed' : 'this member left the group');
    return m;
  }

  private canWriteNow(): boolean {
    const p = this.s.settings.protocol;
    return this.runs.some((r) => p.version === r.version && p.code === r.code);
  }

  private needWrite(): void {
    this.ensureState();
    if (!this.s.started) throw new ProtocolError('this copy cannot read the group yet');
    if (!this.canWriteNow()) throw new ProtocolError(`this group runs protocol0 ${this.s.settings.protocol.version}, and this app runs ${versionWords(this.runs)}`);
  }

  private noteFor(): Note {
    const s = this.s;
    return { record: this.id, name: s.name, door: this.doorPub(s.currentGroupKey) ?? '', doorKey: s.currentGroupKey, relays: s.settings.relays };
  }

  private learnKeys(): boolean {
    let grew = false;
    for (const [code, e] of this.store.entries) {
      if (this.scanned.has(code)) continue;
      this.scanned.add(code);
      for (const sh of e.shares ?? []) {
        this.haveShares.add(sh.to + '|' + sh.key);
        if (sh.to !== this.key.box.pub) continue;
        const v = openSealed(sh.sealed, this.key.box);
        if (v !== null && this.addKey(sh.key, v)) grew = true;
      }
    }
    return grew;
  }

  private ensureState(): void {
    const held = this.store.size;
    this.store.releaseFuture();
    if (this.store.size !== held) this.dirty = true;
    if (!this.dirty) return;
    const grew = this.learnKeys();
    if (grew) for (const [c, b] of this.bodyCache) if (b === null) this.bodyCache.delete(c);
    const order = this.store.order();
    let prefix = !grew && !this.forceFull && this.sOrder.length <= order.length;
    if (prefix) for (let i = 0; i < this.sOrder.length; i++) if (this.sOrder[i] !== order[i]) {
      prefix = false;
      break;
    }
    if (!prefix) {
      this.s = emptyState();
      this.sOrder = [];
    }
    this.pos = new Map(order.map((c, i) => [c, i]));
    for (let i = this.sOrder.length; i < order.length; i++) {
      const code = order[i];
      apply(this.s, code, this.store.entries.get(code)!, i + 1, this.ctx);
      this.sOrder.push(code);
    }
    // A removal, or a link code that 2 keys used, can change how earlier entries in the order count (P6, P14, P2).
    // Read the record again with what the last reading found, until nothing changes. Every copy that holds the
    // same entries reaches the same state.
    for (let round = 0; round < 4; round++) {
      const cuts = new Map<string, string>();
      for (const m of this.s.members.values()) if (m.status === 'removed' && m.removedAt) cuts.set(m.id, m.removedAt);
      const winners = this.linkWinners();
      if (sameMap(cuts, this.ctx.cuts!) && sameMap(winners, this.ctx.linkWinners!)) break;
      this.ctx.cuts = cuts;
      this.ctx.linkWinners = winners;
      this.s = emptyState();
      this.sOrder = [];
      for (let i = 0; i < order.length; i++) {
        apply(this.s, order[i], this.store.entries.get(order[i])!, i + 1, this.ctx);
        this.sOrder.push(order[i]);
      }
    }
    this.forceFull = false;
    this.dirty = false;
    if (this.s.started) this.id = this.s.id;
    else if (!this.id && this.store.root) this.id = this.store.root;
    for (const c of this.s.everHidden) this.store.dropAttachment(c);
  }

  /** True when this copy's key belongs to a member who is still a member (not a guest, helper, removed or left). */
  private activeMember(): boolean {
    const me = this.s.keyIndex.get(this.myKey);
    return me?.role === 'member' && this.s.members.get(me.who)?.status === 'member';
  }

  /** After a removal whose new key did not reach every remaining member: make the new group key and share it (P14, P16). */
  private rekey(): void {
    const id = 'g' + randomId(4);
    const v = randomKey();
    this.addKey(id, v);
    const shares: Share[] = this.recipients(() => true, 'all').map((box) => ({ to: box, key: id, sealed: sealTo(v, box) }));
    const wv = randomKey();
    this.addKey(wordsKeyOf(id), wv);
    for (const box of this.recipients(() => true)) shares.push({ to: box, key: wordsKeyOf(id), sealed: sealTo(wv, box) });
    this.write({ kind: 'rekey', key: id }, { seal: 'k:' + id, shares, check: true });
  }

  private write(
    body: Record<string, unknown>,
    o: { seal?: string; att?: { seal: string; data: string }; shares?: Share[]; prev?: string[]; t?: number; key?: KeyPair; check: boolean },
  ): string {
    this.ensureState();
    if (this.s.needNewKey && !this.s.closedBy && body.kind !== 'rekey' && !o.seal && !o.key && !this.signer && this.activeMember()) this.rekey();
    const prev = o.prev ?? this.store.heads();
    const key = o.key ?? this.signer ?? this.key;
    let t = o.t ?? this.clock.now();
    if (o.t === undefined) for (const p of prev) t = Math.max(t, this.store.entries.get(p)?.t ?? 0);
    const seal = o.seal ?? this.defaultSeal();
    const text = canonical(body);
    const unsigned: UnsignedEntry = { v: 1, rec: this.store.root ?? '', prev, by: key.sign.pub, t, seal, body: seal === 'none' ? text : this.sealText(seal, text) };
    if (o.att) unsigned.att = { seal: o.att.seal, hash: hashBytes(fromB64(o.att.data)) };
    if (o.shares?.length) unsigned.shares = o.shares;
    const entry: Entry = signEntry(unsigned, key.sign.sec);
    const r = this.store.add(entry, o.att?.data);
    // A changed app may write an entry dated in the future: its own copy holds it too, until that time.
    if (!r.ok && r.waiting && !o.check) return r.code;
    if (!r.ok) throw new ProtocolError(r.reason ?? 'the entry could not be added');
    const code = r.code;
    this.dirty = true;
    this.ensureState();
    if (o.check && this.s.started) {
      const info = this.s.entries.find((x) => x.code === code);
      if (info && !info.accepted) {
        this.store.removeLast(code);
        this.bodyCache.delete(code);
        this.forceFull = true;
        this.dirty = true;
        this.ensureState();
        throw new ProtocolError(info.reason ?? 'every copy would refuse this entry');
      }
      if (body.kind !== 'keys') this.shareKeys();
    }
    return code;
  }
}

async function findNote(code: string, ts: Transport[]): Promise<Note | null> {
  for (const t of ts) {
    try {
      const n = readNotes(code, (await t.pull(mailboxOf(code), 0)).items)[0];
      if (n) return n;
    } catch {
      // a silent transport
    }
  }
  return null;
}

function buildView(s: S, now: number, myKey: string, runs: readonly ProtocolVersion[], noteName?: string): GroupView {
  const me = s.keyIndex.get(myKey);
  let role: GroupView['me']['role'] = 'none';
  if (me) {
    if (me.role === 'guest') role = 'guest';
    else {
      const m = s.members.get(me.who)!;
      role = m.status === 'removed' ? 'removed' : m.status === 'left' ? 'left' : me.role === 'helper' ? 'helper' : 'member';
    }
  }
  const canWrite = runs.some((r) => s.settings.protocol.version === r.version && s.settings.protocol.code === r.code);
  const nameOf = (key: string) => {
    const r = s.keyIndex.get(key);
    if (!r) return key.slice(0, 6);
    return (r.role === 'guest' ? s.guests.get(r.who)?.name : s.members.get(r.who)?.name) ?? key.slice(0, 6);
  };
  return {
    id: s.id,
    name: s.name || noteName || '',
    meta: s.meta,
    settings: structuredClone(s.settings),
    constitutionText: s.constitutionText,
    constitutionVersion: s.constitutionVersion,
    members: [...s.members.values()].map((m) => ({ id: m.id, name: m.name, keys: [...m.keys], helper: m.helper, status: m.status, group: m.group, invitedBy: m.invitedBy })),
    guests: [...s.guests.values()].map((g) => ({ id: g.id, name: g.name, key: g.key, box: g.box, invitedBy: g.invitedBy, since: g.since, letIn: g.letIn, letInBy: g.letInBy })),
    teams: [...s.teams.values()].map((r) => ({ id: r.id, name: r.name, parent: r.parent, members: [...r.members], pages: [...r.pages], powers: [...r.powers], madeBy: r.madeBy, version: r.version })),
    pages: [...s.pages.values()].map((p) => ({
      id: p.id,
      name: p.name,
      keeper: p.keeper,
      versions: p.versions.map((v) => ({ ...v })),
      content: p.versions[p.versions.length - 1]?.content ?? null,
      version: p.version,
      openToHelper: s.settings.helperPages.includes(p.id),
    })),
    subchats: [...s.subchats.values()].map((x) => ({ ...x })),
    posts: [...s.posts.values()].map((p) => ({ ...p, text: p.hidden || s.everHidden.has(p.code) ? null : p.text })),
    proposals: s.propOrder.map((code) => {
      const p = s.proposals.get(code)!;
      const groups = p.groups?.map((g) => {
        const count = g.members.filter((m) => p.signers.has(m)).length;
        return { id: g.id, name: g.name, size: g.members.length, needed: g.needed, count, signed: count >= g.needed };
      });
      return {
        code,
        no: p.no,
        number: p.number,
        title: p.title,
        author: p.author,
        change: p.change,
        body: p.body,
        size: p.size,
        needed: p.needed,
        signers: [...p.signers.keys()],
        count: p.signers.size,
        groups,
        groupsSigned: p.groups ? groupsSigned(p) : undefined,
        status: p.status === 'open' && now > p.endsAt ? 'closed' : p.status,
        time: p.time,
        endsAt: p.endsAt,
        decidedAt: p.decidedAt,
        decidedBy: p.decidedBy,
        objections: [...p.objections],
        from: p.from,
      };
    }),
    pauses: [...s.pauses.entries()].filter(([, p]) => p.until > now).map(([member, p]) => ({ member, until: p.until, decision: p.decision })),
    proofs: s.proofs.map((p) => ({ ...p, entries: [...p.entries] })),
    refused: [...s.refused],
    entries: s.entries.map((e) => ({ number: e.number, code: e.code, kind: e.kind, by: nameOf(e.by), prev: e.prev, time: e.time, accepted: e.accepted, reason: e.reason, about: e.about })),
    groups: s.groups.map((g) => ({ id: g.id, name: g.name, members: [...s.members.values()].filter((m) => m.group === g.id && m.status === 'member').map((m) => m.id) })),
    community: s.groups.length > 1,
    me: { id: me?.who ?? null, role, key: myKey },
    canWrite,
    why: canWrite ? undefined : `this group runs protocol0 ${s.settings.protocol.version}, and this app runs ${versionWords(runs)}`,
    closed: !!s.closedBy,
    closedBy: s.closedBy,
  };
}

function sameMap(a: Map<string, string>, b: Map<string, string>): boolean {
  if (a.size !== b.size) return false;
  for (const [k, v] of a) if (b.get(k) !== v) return false;
  return true;
}

/** The id of the words key that goes with a group key: it seals the words of posts (P13, P16). */
export function wordsKeyOf(groupKey: string): string {
  return 'w' + groupKey;
}
