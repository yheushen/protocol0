// Moving between copies (P17). A transport passes opaque entries and can do nothing else.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, appendFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import type { Copy } from './copy.js';
import type { SyncReport, Transport, WireItem } from './types.js';

const BOX = /^[A-Za-z0-9-]{1,100}$/;

/** A relay inside the test process. */
export class MemoryHub implements Transport {
  readonly name: string;
  private boxes = new Map<string, { items: WireItem[]; seen: Set<string> }>();
  constructor(name = 'memory hub') {
    this.name = name;
  }
  async push(box: string, items: WireItem[]): Promise<void> {
    const b = this.boxes.get(box) ?? { items: [], seen: new Set<string>() };
    for (const i of items) {
      const text = JSON.stringify(i);
      if (b.seen.has(text)) continue;
      b.seen.add(text);
      b.items.push(JSON.parse(text) as WireItem);
    }
    this.boxes.set(box, b);
  }
  async pull(box: string, since: number): Promise<{ items: WireItem[]; next: number }> {
    const b = this.boxes.get(box);
    if (!b) return { items: [], next: 0 };
    return { items: b.items.slice(since).map((i) => JSON.parse(JSON.stringify(i)) as WireItem), next: b.items.length };
  }
}

/** A relay program reached over HTTP, such as the one in the relay folder. */
export class HttpRelay implements Transport {
  readonly name: string;
  constructor(readonly url: string, readonly timeoutMs = 2000) {
    this.name = url;
  }
  private async call(path: string, init?: RequestInit): Promise<unknown> {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), this.timeoutMs);
    try {
      const r = await fetch(this.url.replace(/\/$/, '') + path, { ...init, signal: ctl.signal, headers: { 'content-type': 'application/json' } });
      if (!r.ok) throw new Error(`relay answered ${r.status}`);
      return await r.json();
    } finally {
      clearTimeout(timer);
    }
  }
  async push(box: string, items: WireItem[]): Promise<void> {
    if (!BOX.test(box)) throw new Error('bad box');
    for (let i = 0; i < items.length; i += 500) {
      await this.call(`/box/${box}`, { method: 'POST', body: JSON.stringify({ items: items.slice(i, i + 500) }) });
    }
  }
  async pull(box: string, since: number): Promise<{ items: WireItem[]; next: number }> {
    if (!BOX.test(box)) throw new Error('bad box');
    const r = (await this.call(`/box/${box}?since=${since}`)) as { items?: WireItem[]; next?: number };
    return { items: Array.isArray(r.items) ? r.items : [], next: typeof r.next === 'number' ? r.next : since };
  }
}

/** The shared folder on 1 computer that all protocol0 apps of a user read (P18). */
export class FolderStore implements Transport {
  readonly name: string;
  constructor(readonly path: string) {
    this.name = 'folder ' + path;
  }
  private dir(box: string): string {
    if (!BOX.test(box)) throw new Error('bad box');
    return join(this.path, box);
  }
  private writeItem(file: string, item: WireItem): void {
    const tmp = file + '.tmp';
    writeFileSync(tmp, JSON.stringify(item));
    renameSync(tmp, file);
  }
  async push(box: string, items: WireItem[]): Promise<void> {
    const d = this.dir(box);
    mkdirSync(join(d, 'items'), { recursive: true });
    for (const item of items) {
      if (!/^[0-9a-f]{64}$/.test(item.code)) continue;
      const file = join(d, 'items', item.code + '.json');
      if (existsSync(file)) {
        const old = JSON.parse(readFileSync(file, 'utf8')) as WireItem;
        if (old.att === undefined && item.att !== undefined && JSON.stringify(old.entry) === JSON.stringify(item.entry)) this.writeItem(file, item);
        continue;
      }
      this.writeItem(file, item);
      appendFileSync(join(d, 'index.txt'), item.code + '\n');
    }
  }
  async pull(box: string, since: number): Promise<{ items: WireItem[]; next: number }> {
    const d = this.dir(box);
    const index = join(d, 'index.txt');
    if (!existsSync(index)) return { items: [], next: 0 };
    const codes = readFileSync(index, 'utf8').split('\n').filter(Boolean);
    const items: WireItem[] = [];
    for (const code of codes.slice(since)) {
      try {
        items.push(JSON.parse(readFileSync(join(d, 'items', code + '.json'), 'utf8')) as WireItem);
      } catch {
        // a file being written; it comes next time
      }
    }
    return { items, next: codes.length };
  }
  /** The record ids held in this folder. */
  records(): string[] {
    if (!existsSync(this.path)) return [];
    return readdirSync(this.path).filter((n) => !n.startsWith('mbx-') && existsSync(join(this.path, n, 'index.txt')));
  }
  /** Writes the full copy, so deleted words are gone from the folder too. */
  save(copy: Copy): void {
    const d = this.dir(copy.id);
    mkdirSync(join(d, 'items'), { recursive: true });
    const index = join(d, 'index.txt');
    const known = new Set(existsSync(index) ? readFileSync(index, 'utf8').split('\n').filter(Boolean) : []);
    for (const item of copy.items()) {
      const file = join(d, 'items', item.code + '.json');
      if (known.has(item.code) && existsSync(file)) {
        const old = JSON.parse(readFileSync(file, 'utf8')) as WireItem;
        if ((old.att === undefined) === (item.att === undefined)) continue;
      }
      this.writeItem(file, item);
      if (!known.has(item.code)) {
        appendFileSync(index, item.code + '\n');
        known.add(item.code);
      }
    }
    for (const { box, item } of copy.outbox()) void this.push(box, [item]);
  }
}

/**
 * Sends this copy's entries to every transport and takes theirs.
 * A silent transport is skipped and the next one is used.
 */
export async function sync(copy: Copy, transports: Transport[]): Promise<SyncReport> {
  const report: SyncReport = { reached: [], silent: [], received: 0, refused: [] };
  const incoming: WireItem[] = [];
  const pushNew = async (t: Transport) => {
    const done = copy.pushed.get(t.name) ?? new Set<string>();
    copy.pushed.set(t.name, done);
    const mine = copy.items().filter((i) => !done.has(i.code + (i.att !== undefined ? '+' : '')));
    if (mine.length && copy.id) await t.push(copy.id, mine);
    for (const i of mine) done.add(i.code + (i.att !== undefined ? '+' : ''));
    for (const { box, item } of copy.outbox()) {
      if (done.has('mail ' + item.code)) continue;
      await t.push(box, [item]);
      done.add('mail ' + item.code);
    }
  };
  for (const t of transports) {
    try {
      await pushNew(t);
      const key = `${t.name}|${copy.id}`;
      const { items, next } = await t.pull(copy.id, copy.cursors.get(key) ?? 0);
      copy.cursors.set(key, next);
      incoming.push(...items);
      report.reached.push(t.name);
    } catch {
      report.silent.push(t.name);
    }
  }
  const r = copy.receive(incoming);
  report.received = r.added.length;
  report.refused = r.refused;
  for (const t of transports) {
    if (!report.reached.includes(t.name)) continue;
    try {
      await pushNew(t);
    } catch {
      // it went silent since
    }
  }
  return report;
}

/** Passes entries both ways between copies in this process until they hold the same entries. */
export function syncDirect(...copies: Copy[]): void {
  const size = (c: Copy) => c.items().reduce((n, i) => n + 1 + (i.att !== undefined ? 1 : 0), 0);
  for (let round = 0; round < 40; round++) {
    let changed = false;
    for (const a of copies) {
      for (const b of copies) {
        if (a === b) continue;
        const before = size(a);
        a.receive(b.items());
        if (size(a) !== before) changed = true;
      }
    }
    if (!changed) return;
  }
}
