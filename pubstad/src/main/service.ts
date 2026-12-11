// The service behind the bridge. It holds the user's key and the copies of the groups,
// stores records as plain files in the shared protocol0 folder, and runs every action through protocol0.
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ready,
  Copy,
  FolderStore,
  FileKeyStore,
  HttpRelay,
  ProtocolError,
  PROTOCOL,
  VERSIONS,
  keyPairFromSeed,
  randomKey,
  shortCode,
  sync,
  MORE_THAN_HALF,
  TWO_OF_THREE,
  EVERYONE,
  type KeyPair,
  type KeyStore,
  type Transport,
  type Threshold,
  type GroupView,
  type Settings,
} from 'protocol0';
import { entropyToMnemonic, mnemonicToEntropy, validateMnemonic } from '@scure/bip39';
import { wordlist } from '@scure/bip39/wordlists/english.js';
import type { Action, ActResult, Api, ApiName, AppSettings, AppStatus, GroupCard, GroupData, Kit, NoticeLine, RemovedGroup, StartGroupInput, UpdateCheck } from '../shared/api';
import { exportStudyCounts } from './study';
import { checkUpdates } from './updates';
import { SafeKeyStore } from './keystore';
import { seedExamples, exampleReact, EXAMPLE_KEY_FILE, EXAMPLE_ORDER } from './seed';
import { runAttack, helperTrySign } from './attacks';
import { answer } from './brain';
import { startSetup } from './kits';
import { inviteText, normalizeRelay, normalizeRelays, parseInvite } from '../screens/a-outside/invite-text';
import { words } from '../words/en';
import { Notifier, loadSettings, saveSettings } from './notify';

/** The user on this computer: a name and the computers of the key. No email is kept. */
interface MeFile {
  name: string;
  madeAt: number;
  computers: { label: string; kind: string; linkedAt: number; thisOne: boolean }[];
  apps: { name: string; approvedAt: number }[];
}

const clock = { now: () => Date.now() };

export class Service {
  private copies = new Map<string, Copy>();
  private listeners: (() => void)[] = [];
  private folder: FolderStore;
  /** The example groups live in their own folder, so removing them touches nothing else. */
  private exampleFolder: FolderStore;
  private keys: KeyStore;
  private me: MeFile | null = null;
  private key: KeyPair | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  /** D3: the settings of this app, and the rules for system notifications (notify.ts). */
  private appSettings: AppSettings;
  private noticeListeners: ((n: NoticeLine) => void)[] = [];
  private notify = new Notifier({
    settings: () => this.appSettings,
    show: (n) => {
      for (const cb of this.noticeListeners) cb(n);
    },
  });

  private constructor(
    private readonly dataDir: string,
    private readonly home: string,
    testKeyFile?: string,
  ) {
    mkdirSync(dataDir, { recursive: true });
    mkdirSync(join(home, 'records'), { recursive: true });
    this.folder = new FolderStore(join(home, 'records'));
    this.exampleFolder = new FolderStore(join(dataDir, 'examples', 'records'));
    this.keys = testKeyFile ? new FileKeyStore(testKeyFile) : new SafeKeyStore(join(dataDir, 'key.bin'));
    this.appSettings = loadSettings(this.settingsFile());
  }

  static async create(o: { dataDir: string; home: string; testKeyFile?: string }): Promise<Service> {
    await ready();
    const s = new Service(o.dataDir, o.home, o.testKeyFile);
    await s.load();
    s.timer = setInterval(() => void s.syncAll(), 1500);
    return s;
  }

  onChange(cb: () => void): void {
    this.listeners.push(cb);
  }

  /** The main process shows a system notification for each line. */
  onNotice(cb: (n: NoticeLine) => void): void {
    this.noticeListeners.push(cb);
  }

  private changed(): void {
    for (const cb of this.listeners) cb();
  }

  async call(name: ApiName, args: unknown[]): Promise<unknown> {
    const fn = (this as unknown as Record<string, (...a: unknown[]) => unknown>)[name];
    if (typeof fn !== 'function') throw new Error('no such call');
    return await fn.apply(this, args);
  }

  // ----- storage

  private meFile(): string {
    return join(this.dataDir, 'me.json');
  }

  private async load(): Promise<void> {
    if (existsSync(this.removedFile())) this.removed = JSON.parse(readFileSync(this.removedFile(), 'utf8')) as RemovedGroup[];
    if (existsSync(this.hintFile())) this.hints = JSON.parse(readFileSync(this.hintFile(), 'utf8')) as Record<string, string[]>;
    if (existsSync(this.meFile())) {
      const read = JSON.parse(readFileSync(this.meFile(), 'utf8')) as MeFile & { email?: string };
      // An older version kept the user's email here for showing it. It is removed, and the file is written again without it.
      if ('email' in read) {
        delete read.email;
        writeFileSync(this.meFile(), JSON.stringify(read, null, 2));
      }
      this.me = read;
      this.key = this.keys.get('me');
    }
    if (!this.key) return;
    await this.loadAll();
  }

  /** The records of both folders: the shared protocol0 folder and the folder of the example groups. */
  private async loadAll(): Promise<void> {
    for (const id of this.folder.records()) await this.loadRecord(id);
    for (const id of this.exampleFolder.records()) await this.loadRecord(id, true);
  }

  private async loadRecord(id: string, example = false): Promise<Copy | null> {
    if (!this.key) return null;
    const { items } = await (example ? this.exampleFolder : this.folder).pull(id, 0);
    const copy = Copy.load({ key: this.key, items, clock });
    if (copy.view().me.role === 'none' && !this.hints[copy.id]) return null;
    if (example) this.exampleIds.add(copy.id);
    this.addCopy(copy);
    return copy;
  }

  /** Holds a copy. What it already contains never notifies the user (D3). */
  private addCopy(c: Copy): void {
    this.copies.set(c.id, c);
    this.notify.learn(c.view());
  }

  private settingsFile(): string {
    return join(this.dataDir, 'settings.json');
  }

  private saveMe(): void {
    writeFileSync(this.meFile(), JSON.stringify(this.me, null, 2));
  }

  private save(copy: Copy): void {
    (this.isExample(copy) ? this.exampleFolder : this.folder).save(copy);
  }

  /** Relay addresses that came with a code, for copies that cannot read the constitution yet. */
  private hints: Record<string, string[]> = {};
  /** The record ids that were loaded from the example folder. Only these count as example groups. */
  private exampleIds = new Set<string>();

  /** The data folder of the example groups: their records and the keys of their made-up members. */
  private examplesDir(): string {
    return join(this.dataDir, 'examples');
  }

  private isExample(c: Copy): boolean {
    return this.exampleIds.has(c.id);
  }

  private hintFile(): string {
    return join(this.dataDir, 'relay-hints.json');
  }

  // ----- groups removed from this computer: their record folders wait in the Pubstad data folder

  private removed: RemovedGroup[] = [];
  /** Syncs of 1 copy that have not finished yet. A removal waits for them, so no sync writes the folder back. */
  private inflight = 0;

  private removedDir(): string {
    return join(this.dataDir, 'removed');
  }

  private removedFile(): string {
    return join(this.dataDir, 'removed.json');
  }

  private saveRemoved(): void {
    writeFileSync(this.removedFile(), JSON.stringify(this.removed, null, 2));
  }

  /** Moves a folder, and copies it when the 2 places are on different disks. */
  private moveDir(from: string, to: string): void {
    rmSync(to, { recursive: true, force: true });
    try {
      renameSync(from, to);
    } catch {
      cpSync(from, to, { recursive: true });
      rmSync(from, { recursive: true, force: true });
    }
  }

  private async quiet(): Promise<void> {
    while (this.syncing || this.inflight > 0) await new Promise((r) => setTimeout(r, 50));
  }

  /**
   * Takes the copy of a real group off this computer: its record folder moves out of the shared protocol0 folder
   * into the Pubstad data folder, it stops syncing and leaves the list. It writes no entry, so the other members
   * keep their copies and the user stays on the member list.
   */
  async removeFromComputer(id: string): Promise<AppStatus> {
    const c = this.copy(id);
    if (this.isExample(c)) throw new ProtocolError(words.outside.groups.remove.example);
    await this.quiet();
    this.syncing = true;
    try {
      this.folder.save(c);
      const name = c.view().name;
      this.copies.delete(id);
      mkdirSync(this.removedDir(), { recursive: true });
      this.moveDir(join(this.home, 'records', id), join(this.removedDir(), id));
      this.removed = [...this.removed.filter((r) => r.id !== id), { id, name, removedAt: Date.now() }];
      this.saveRemoved();
    } finally {
      this.syncing = false;
    }
    this.changed();
    return this.status();
  }

  /** Moves a removed copy back into the shared protocol0 folder and opens it again. */
  async bringBack(id: string): Promise<AppStatus> {
    const r = this.removed.find((x) => x.id === id);
    if (!r) throw new Error('no such removed group');
    await this.quiet();
    this.syncing = true;
    try {
      const from = join(this.removedDir(), id);
      const to = join(this.home, 'records', id);
      if (existsSync(to)) {
        // another app put the record back meanwhile: the entries of the removed copy join it
        const back = new FolderStore(this.removedDir());
        await this.folder.push(id, (await back.pull(id, 0)).items);
        rmSync(from, { recursive: true, force: true });
      } else if (existsSync(from)) this.moveDir(from, to);
      this.removed = this.removed.filter((x) => x.id !== id);
      this.saveRemoved();
      await this.loadRecord(id);
    } finally {
      this.syncing = false;
    }
    this.changed();
    return this.status();
  }

  private addHint(id: string, relay: string): void {
    this.hints[id] = [...new Set([...(this.hints[id] ?? []), relay])];
    writeFileSync(this.hintFile(), JSON.stringify(this.hints));
  }

  private transports(copy: Copy): Transport[] {
    // An example group never leaves its own folder.
    if (this.isExample(copy)) return [this.exampleFolder];
    const v = copy.view();
    // A hint from a code is used only until this copy can read the relays of the constitution.
    // Every address is checked the same way, wherever it came from: only http or https, and only the scheme,
    // the host and the port, so a constitution cannot aim the app at a path or a query of any address.
    const urls = new Set((v.id ? v.settings.relays : this.hints[copy.id] ?? []).map((u) => normalizeRelay(u)).filter((u): u is string => !!u));
    return [this.folder, ...[...urls].map((u) => new HttpRelay(u, 1500))];
  }

  private syncing = false;
  private async syncAll(): Promise<void> {
    if (this.syncing || !this.key) return;
    this.syncing = true;
    let any = false;
    try {
      for (const id of this.folder.records()) if (!this.copies.has(id)) if (await this.loadRecord(id)) any = true;
      for (const copy of this.copies.values()) {
        const r = await sync(copy, this.transports(copy));
        if (r.received > 0 && this.copies.has(copy.id)) {
          this.save(copy);
          this.notify.check(copy.view());
          any = true;
        }
      }
    } catch {
      // the next round tries again
    } finally {
      this.syncing = false;
    }
    if (any) this.changed();
  }

  // ----- calls of the bridge

  status(): AppStatus {
    const rank = (g: GroupCard) => (g.example && EXAMPLE_ORDER.includes(g.example) ? EXAMPLE_ORDER.indexOf(g.example) : EXAMPLE_ORDER.length);
    // The example groups come first, in the order of the plan, whatever order their files are read in.
    const groups: GroupCard[] = [...this.copies.values()]
      .map((c) => this.card(c))
      .filter((g): g is GroupCard => g !== null)
      .map((g, i) => ({ g, i }))
      .sort((a, b) => rank(a.g) - rank(b.g) || a.i - b.i)
      .map((x) => x.g);
    return {
      hasKey: !!this.key,
      me: this.me && this.key ? { name: this.me.name, keyCode: shortCode(this.key.sign.pub), madeAt: this.me.madeAt, computers: this.me.computers } : null,
      groups,
      examplesOpen: groups.some((g) => g.example),
      dataFolder: this.home,
      protocol: { ...PROTOCOL },
      protocols: VERSIONS.map((x) => ({ ...x })),
      apps: this.me?.apps ?? [],
      removed: [...this.removed],
    };
  }

  private card(c: Copy): GroupCard | null {
    const v = c.view();
    if (v.me.role === 'none') return null;
    const members = v.members.filter((m) => m.status === 'member' && !m.helper);
    const mine = v.community && v.me.id ? v.groups.find((g) => g.members.includes(v.me.id!)) : undefined;
    const t = v.settings.rulePage;
    const setting = t.kind === 'more-than' ? 'more than half' : t.num === t.den ? 'everyone' : '2 of every 3';
    return {
      id: v.id,
      name: v.name,
      kit: (v.meta.kit as Kit) ?? 'none',
      example: this.isExample(c) ? ((v.meta.example as string) ?? null) : null,
      role: v.me.role,
      memberCount: members.length,
      community: v.community || !!v.meta.inside,
      setting,
      waiting: waitingFor(v),
      myGroup: mine ? { id: mine.id, name: mine.name, members: members.filter((m) => m.group === mine.id).length } : undefined,
      closed: v.closed,
      openDecisions: v.proposals.filter((p) => p.status === 'open' && p.change.type !== 'object' && (p.body.type !== 'team' || !!v.teams.find((t) => t.id === (p.body as { id: string }).id)?.members.includes(v.me.id ?? ''))).length,
    };
  }

  /** The seed of the key lives in the key store with the key, never in a plain file. */
  private putSeed(seed: string): void {
    this.keys.put('seed', { sign: { pub: 'seed', sec: seed }, box: { pub: '', sec: '' } });
  }

  makeKey(name: string): AppStatus {
    if (this.key) throw new Error('this computer already has a key');
    // no key without a name typed by the person
    if (!name.trim()) throw new ProtocolError(words.outside.start.needName);
    const seed = randomKey();
    const key = keyPairFromSeed(seed);
    this.keys.put('me', key);
    this.putSeed(seed);
    this.key = key;
    this.me = {
      name: name.trim() || 'Me',
      madeAt: Date.now(),
      computers: [{ label: 'This computer', kind: process.platform === 'darwin' ? 'A Mac that holds the key in its key store' : 'This computer', linkedAt: Date.now(), thisOne: true }],
      apps: [],
    };
    this.saveMe();
    return this.status();
  }

  async openExamples(): Promise<AppStatus> {
    if (!this.key || !this.me) throw new Error('make a key first');
    if ([...this.copies.values()].some((c) => this.isExample(c))) return this.status();
    const made = await seedExamples({ me: { name: this.me.name }, key: this.key, keyFile: join(this.dataDir, EXAMPLE_KEY_FILE) });
    for (const c of made) {
      this.addCopy(c);
      this.exampleIds.add(c.id);
      this.save(c);
    }
    this.changed();
    return this.status();
  }

  /** "Start again": the 6 example groups are made again from the start. Your key stays. */
  async resetExamples(): Promise<AppStatus> {
    this.removeExamples();
    return await this.openExamples();
  }

  // ----- the example groups in their own data folder
  /** Removes the folder of the example groups and nothing else. Your key and your own groups stay. */
  removeExamples(): AppStatus {
    for (const id of this.exampleIds) this.copies.delete(id);
    this.exampleIds.clear();
    rmSync(this.examplesDir(), { recursive: true, force: true });
    this.changed();
    return this.status();
  }

  // ----- settings and notifications (see notify.ts)
  settings(): AppSettings {
    return { ...this.appSettings };
  }

  setSettings(patch: Partial<AppSettings>): AppSettings {
    if (typeof patch.notifications === 'boolean') this.appSettings = { ...this.appSettings, notifications: patch.notifications };
    saveSettings(this.settingsFile(), this.appSettings);
    return this.settings();
  }

  notices(): NoticeLine[] {
    return this.notify.notices();
  }

  // ----- the study counts (see study.ts)
  exportStudyCounts(id: string): { path: string; csv: string } {
    return exportStudyCounts(this.copy(id).view(), join(this.dataDir, 'exports'));
  }

  // ----- check for updates by hand (see updates.ts)
  checkUpdates(): Promise<UpdateCheck> {
    return checkUpdates();
  }

  private copy(id: string): Copy {
    const c = this.copies.get(id);
    if (!c) throw new Error('no such group');
    return c;
  }

  group(id: string): GroupData {
    const c = this.copy(id);
    const read = c.view();
    // A closed group, or one the user left, is read only: every way to write is hidden. Decide still shows the
    // objection to the closing decision and its signatures, the only entries a closed group takes.
    const view = read.closed || read.me.role === 'left' || read.me.role === 'removed' ? { ...read, canWrite: false } : read;
    const example = this.isExample(c) ? ((view.meta.example as string) ?? null) : null;
    return {
      view,
      kit: (view.meta.kit as Kit) ?? 'none',
      example,
      exampleMembers: !!example,
      myId: view.me.id,
      startSettings: this.startSettings(c, view),
      startName: this.startName.get(c.id) ?? null,
    };
  }

  /** The settings written in the first entry of a group, read once. Null when this copy cannot open it. */
  private startCache = new Map<string, Settings>();
  private startName = new Map<string, string>();
  private startSettings(c: Copy, view: GroupView): Settings | null {
    const known = this.startCache.get(c.id);
    if (known) return known;
    const first = view.entries.find((e) => e.prev.length === 0);
    const text = first ? c.read(first.code) : null;
    if (!text) return null;
    try {
      const first = JSON.parse(text) as { settings?: Settings; name?: unknown };
      const s = first.settings;
      if (!s) return null;
      if (typeof first.name === 'string') this.startName.set(c.id, first.name);
      this.startCache.set(c.id, s);
      return s;
    } catch {
      return null;
    }
  }

  act(id: string, action: Action): ActResult {
    const c = this.copy(id);
    // What other members sent before this action is news to the user. Their own action is not.
    this.notify.check(c.view());
    let code: string | undefined;
    try {
      switch (action.type) {
        case 'post':
          code = c.post({ subchat: action.subchat, text: action.text, replyTo: action.replyTo });
          break;
        case 'propose':
          code = c.propose({ change: action.change, title: action.title, body: action.body, from: action.from });
          break;
        case 'sign':
          code = c.sign(action.proposal);
          break;
        case 'object':
          code = c.object({ target: action.target, reason: action.reason });
          break;
        case 'openSubchat':
          code = c.openSubchat({ name: action.name, parent: action.parent, team: action.team, guests: action.guests });
          break;
        case 'letIn':
          code = c.letIn(action.guest);
          break;
        case 'invite': {
          // A short text: a sentence, the one-time code, and the relay addresses of the group.
          const v = c.view();
          code = inviteText(words.outside.invite.sentence(v.name), c.invite().code, v.settings.relays);
          break;
        }
        case 'leave':
          code = c.leave();
          break;
        case 'rename':
          code = c.rename({ name: action.name, title: action.title });
          break;
        case 'close':
          code = c.close({ title: action.title });
          break;
        case 'exampleSign':
          if (!this.isExample(c)) throw new ProtocolError('only example groups have made-up members');
          exampleSign(c, this.dataDir, action.proposal, action.count);
          break;
        case 'exampleObject':
          if (!this.isExample(c)) throw new ProtocolError('only example groups have made-up members');
          exampleObject(c, this.dataDir, action.target, action.count);
          break;
        case 'sync':
          void this.syncAll();
          break;
      }
    } catch (e) {
      return { ok: false, error: e instanceof ProtocolError ? e.message : String((e as Error).message), data: this.group(id) };
    } finally {
      if (this.isExample(c) && exampleReact(c, join(this.dataDir, EXAMPLE_KEY_FILE))) this.changed();
      this.save(c);
      this.notify.learn(c.view());
    }
    void this.syncOne(c);
    return { ok: true, code, data: this.group(id) };
  }

  private async syncOne(c: Copy): Promise<void> {
    this.inflight++;
    try {
      const r = await sync(c, this.transports(c));
      if (r.received > 0 && this.copies.has(c.id)) {
        this.save(c);
        this.notify.check(c.view());
        this.changed();
      }
    } catch {
      // the timer tries again
    } finally {
      this.inflight--;
    }
  }

  startGroup(input: StartGroupInput): { id: string; status: AppStatus } {
    if (!this.key || !this.me) throw new Error('make a key first');
    const t: Threshold = input.threshold === 'half' ? MORE_THAN_HALF : input.threshold === 'two' ? TWO_OF_THREE : EVERYONE;
    const kit = startSetup(t);
    // The relay addresses go into the constitution of the group.
    const relays = normalizeRelays(input.relays ?? []);
    const copy = Copy.start({
      key: this.key,
      me: { name: this.me.name },
      name: input.name.trim() || 'New group',
      clock,
      settings: { rulePage: t, constitution: t, memberList: t, hidePost: t, relays },
      subchats: kit.subchats,
      pages: kit.pages,
      constitutionText: kit.constitution,
      rulesText: kit.rules,
      // no kit is written: the group shows no kit badge
      meta: { inside: input.inside },
    });
    this.addCopy(copy);
    this.save(copy);
    this.changed();
    return { id: copy.id, status: this.status() };
  }

  /** Joins with the pasted text. The only thing about the user that joining sends is a name, next to the key. */
  async join(text: string, name?: string): Promise<{ id: string; name: string; status: AppStatus }> {
    if (!this.key || !this.me) throw new Error('make a key first');
    // The whole pasted text is read: the code and every http or https address in it.
    const read = parseInvite(text);
    if (!read) throw new ProtocolError('no code was found in this text');
    const { code, relays } = read;
    const ts: Transport[] = [this.folder, ...relays.map((r) => new HttpRelay(r, 2000))];
    try {
      return await this.joinWith(code, relays, ts, name);
    } catch (e) {
      // Only the code was pasted, without the relay line under it, and the shared folder holds no such group.
      if (relays.length === 0 && e instanceof ProtocolError && e.message === 'no group answers to this code') throw new ProtocolError(words.outside.join.noRelay);
      throw e;
    }
  }

  private async joinWith(code: string, relays: string[], ts: Transport[], name?: string): Promise<{ id: string; name: string; status: AppStatus }> {
    if (!this.key || !this.me) throw new Error('make a key first');
    const isLink = /^[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(code);
    if (isLink) {
      const copies = await Copy.acceptLink({ code, key: this.key, label: 'This computer', transport: ts, clock });
      for (const c of copies) {
        this.addCopy(c);
        for (const r of relays) this.addHint(c.id, r);
        this.save(c);
      }
      this.changed();
      return { id: copies[0]?.id ?? '', name: copies[0]?.view().name ?? '', status: this.status() };
    }
    const c = await Copy.join({ code, key: this.key, me: { name: name?.trim() || this.me.name }, transport: ts, clock });
    this.addCopy(c);
    for (const r of relays) this.addHint(c.id, r);
    this.save(c);
    this.changed();
    return { id: c.id, name: c.view().name, status: this.status() };
  }

  linkComputer(): { code: string; minutes: number } {
    const copies = [...this.copies.values()].filter((c) => c.view().me.role === 'member');
    const { code } = Copy.offerLink(copies, 'Another computer');
    for (const c of copies) {
      this.save(c);
      void this.syncOne(c);
    }
    const relay = copies.map((c) => c.view().settings.relays[0]).find(Boolean);
    return { code: code + (relay ? '@' + relay : ''), minutes: 10 };
  }

  approveApp(): { code: string } {
    const copies = [...this.copies.values()].filter((c) => c.view().me.role === 'member');
    const { code } = Copy.offerLink(copies, 'Another app');
    for (const c of copies) this.save(c);
    if (this.me) {
      this.me.apps.push({ name: 'Another app', approvedAt: Date.now() });
      this.saveMe();
    }
    return { code };
  }

  recoveryWords(): { words: string[] } {
    const seed = this.keys.get('seed')?.sign.sec;
    if (!this.me || !seed) throw new Error('make a key first');
    return { words: entropyToMnemonic(hexToBytes(seed), wordlist).split(' ') };
  }

  async restoreFromWords(words: string[]): Promise<AppStatus> {
    const phrase = words.join(' ').trim().toLowerCase();
    if (!validateMnemonic(phrase, wordlist)) throw new Error('these words are not a recovery phrase');
    const seed = bytesToHex(mnemonicToEntropy(phrase, wordlist));
    const key = keyPairFromSeed(seed);
    // The key that was here stays in the key store under another name, so a restore never wipes it.
    const before = this.keys.get('me');
    if (before && before.sign.pub !== key.sign.pub) this.keys.put(`me-before-${Date.now()}`, before);
    this.keys.put('me', key);
    this.putSeed(seed);
    this.key = key;
    this.me = { ...(this.me ?? { name: 'Me', madeAt: Date.now(), computers: [], apps: [] }) };
    this.saveMe();
    this.copies.clear();
    this.exampleIds.clear();
    await this.loadAll();
    return this.status();
  }

  attack(id: string, which: Parameters<Api['attack']>[1]) {
    return runAttack(this.copy(id), which, { key: this.key!, keyFile: join(this.dataDir, EXAMPLE_KEY_FILE) });
  }

  helperTrySign(id: string, proposal: string) {
    return helperTrySign(this.copy(id), proposal, { key: this.key!, keyFile: join(this.dataDir, EXAMPLE_KEY_FILE) });
  }

  ask(id: string, question: string) {
    return { question, answer: answer(this.copy(id).view(), question) };
  }

  copyText(text: string): boolean {
    // The clipboard is reached from the main process so the window needs no extra rights.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { clipboard } = require('electron') as typeof import('electron');
    clipboard.writeText(text);
    return true;
  }
}

function hexToBytes(hex: string): Uint8Array {
  return new Uint8Array(hex.match(/../g)!.map((b) => parseInt(b, 16)));
}
function bytesToHex(b: Uint8Array): string {
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
}

/** In example groups only: made-up members sign, from the example key file. */
function exampleSign(c: Copy, dataDir: string, proposal: string, count?: number): void {
  const store = new FileKeyStore(join(dataDir, EXAMPLE_KEY_FILE));
  const v = c.view();
  if (!v.meta.example) throw new ProtocolError('only example groups have made-up members');
  const p = v.proposals.find((x) => x.code === proposal);
  if (!p) throw new ProtocolError('no such proposal');
  const left = () => {
    const q = c.view().proposals.find((x) => x.code === proposal)!;
    if (q.status !== 'open') return 0;
    if (q.groups) return q.groups.filter((g) => !g.signed).length > 0 ? 1 : 0;
    return q.needed - q.count;
  };
  const eligible = p.groups
    ? p.groups.filter((g) => !g.signed).flatMap((g) => v.groups.find((x) => x.id === g.id)?.members ?? [])
    : p.body.type === 'team'
      ? v.teams.find((r) => r.id === (p.body as { id: string }).id)?.members ?? []
      : v.members.filter((m) => m.status === 'member' && !m.helper).map((m) => m.id);
  let done = 0;
  for (const mid of eligible) {
    if (count !== undefined ? done >= count : left() <= 0) break;
    if (mid === v.me.id || p.signers.includes(mid)) continue;
    const key = store.get(mid);
    if (!key) continue;
    try {
      c.actAs(key).sign(proposal);
      done++;
    } catch {
      // that member cannot sign it, the next one tries
    }
  }
}

/** In example groups only: made-up members file objections. */
function exampleObject(c: Copy, dataDir: string, target: string, count: number): void {
  const store = new FileKeyStore(join(dataDir, EXAMPLE_KEY_FILE));
  const v = c.view();
  if (!v.meta.example) throw new ProtocolError('only example groups have made-up members');
  let done = 0;
  for (const m of v.members) {
    if (done >= count) break;
    if (m.id === v.me.id || m.status !== 'member' || m.helper) continue;
    const key = store.get(m.id);
    if (!key) continue;
    try {
      c.actAs(key).object({ target, reason: words.decide.decide.exampleObjection });
      done++;
    } catch {
      // the next one tries
    }
  }
}

/** How many open decisions the user may sign and has not signed yet, from the record. Objections are left out. */
export function waitingFor(v: GroupView): number {
  const me = v.me.id;
  if (!me || v.me.role !== 'member') return 0;
  return v.proposals.filter((p) => {
    if (p.status !== 'open' || p.change.type === 'object' || p.signers.includes(me)) return false;
    if (p.groups) {
      const mine = v.groups.find((g) => g.members.includes(me));
      return !!mine && p.groups.some((g) => g.id === mine.id && !g.signed);
    }
    if (p.body.type === 'team') return !!v.teams.find((t) => t.id === (p.body as { id: string }).id)?.members.includes(me);
    return true;
  }).length;
}
