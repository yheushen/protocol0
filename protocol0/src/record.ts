// The record: a set of signed entries. Each entry names the entries before it
// by their codes, and a code is a hash of the entry (rule P1).
import { canonical, hashText, hashBytes, fromB64, signText, verifyText } from './crypto.js';

/** A sealed key for 1 recipient, carried next to an entry. */
export interface Share {
  /** The public box key of the recipient. */
  to: string;
  /** Which key is inside, for example "g:3f2a". */
  key: string;
  sealed: string;
}

/** An entry as it travels between copies. A relay sees only this. */
export interface Entry {
  v: 1;
  /** The record this entry belongs to. Empty for the first entry. */
  rec: string;
  /** The codes of the entries this one builds on. */
  prev: string[];
  /** The public signing key that wrote this entry. */
  by: string;
  /** The time the writer's clock gave, in milliseconds. */
  t: number;
  /** Which key sealed the body. */
  seal: string;
  body: string;
  /** Words that can be deleted later, such as the text of a post. Only their hash is signed. */
  att?: { seal: string; hash: string };
  shares?: Share[];
  sig: string;
}

export type UnsignedEntry = Omit<Entry, 'sig'>;

export function entryCode(e: Entry): string {
  return hashText(canonical(e));
}

export function signEntry(u: UnsignedEntry, signSec: string): Entry {
  return { ...u, sig: signText(canonical(u), signSec) };
}

function isStr(x: unknown): x is string {
  return typeof x === 'string';
}

/**
 * Codes whose signature this process has already checked. The same code means the same bytes
 * (SHA-256), so the signature check would give the same answer again.
 */
const VERIFIED = new Set<string>();

/** Checks the shape and the signature. Returns the reason when it fails. */
export function checkEntryShape(e: unknown, signatureKnownGood = false): string | null {
  if (!e || typeof e !== 'object') return 'it is not an entry';
  const x = e as Record<string, unknown>;
  const allowed = new Set(['v', 'rec', 'prev', 'by', 't', 'seal', 'body', 'att', 'shares', 'sig']);
  for (const k of Object.keys(x)) if (!allowed.has(k)) return `it holds a field "${k}" that no entry has`;
  if (x.v !== 1) return 'it names a format that does not exist';
  if (!isStr(x.rec) || !isStr(x.by) || !isStr(x.seal) || !isStr(x.body) || !isStr(x.sig)) return 'a field is missing';
  if (!Array.isArray(x.prev) || !x.prev.every(isStr)) return 'its list of earlier entries is broken';
  if (typeof x.t !== 'number' || !Number.isFinite(x.t)) return 'its time is broken';
  if (x.att !== undefined) {
    const a = x.att as Record<string, unknown>;
    if (!a || !isStr(a.seal) || !isStr(a.hash) || Object.keys(a).length !== 2) return 'its attachment is broken';
  }
  if (x.shares !== undefined) {
    if (!Array.isArray(x.shares)) return 'its key shares are broken';
    for (const s of x.shares as Record<string, unknown>[]) {
      if (!s || !isStr(s.to) || !isStr(s.key) || !isStr(s.sealed) || Object.keys(s).length !== 3) return 'its key shares are broken';
    }
  }
  if (signatureKnownGood) return null;
  const { sig, ...rest } = x as unknown as Entry;
  if (!verifyText(canonical(rest), sig, x.by as string)) return 'it is not signed by the key it names';
  return null;
}

export interface AddResult {
  code: string;
  ok: boolean;
  /** True when the entry waits for earlier entries that this copy does not hold yet. */
  waiting?: boolean;
  reason?: string;
}

/** A copy holds an entry whose time is more than this far ahead of its own clock, until that time comes. */
export const FUTURE_SKEW = 10 * 60_000;

/** The entries of 1 copy, with their attachments, in a fixed order. */
export class EntryStore {
  /** Entries dated in the future, held until their time comes. They are not built on and not passed on. */
  private future = new Map<string, { entry: Entry; att?: string }>();
  constructor(private readonly now?: () => number) {}

  /** Takes in the held entries whose time has come. */
  releaseFuture(): void {
    if (!this.now || this.future.size === 0) return;
    const limit = this.now() + FUTURE_SKEW;
    for (const [code, f] of [...this.future]) {
      if (f.entry.t > limit) continue;
      this.future.delete(code);
      this.add(f.entry, f.att);
    }
  }

  readonly entries = new Map<string, Entry>();
  readonly attachments = new Map<string, string>();
  private dropped = new Set<string>();
  private pending = new Map<string, { entry: Entry; att?: string }>();
  private cachedOrder: string[] | null = null;
  root: string | null = null;

  get size(): number {
    return this.entries.size;
  }

  has(code: string): boolean {
    return this.entries.has(code);
  }

  /**
   * Adds 1 entry after checking its shape, its signature and its code.
   * `claimedCode` is the code the sender gave, if any. A mismatch means the entry was changed.
   */
  add(entry: Entry, att?: string, claimedCode?: string): AddResult {
    let code = '';
    try {
      code = entryCode(entry);
    } catch {
      return { code: claimedCode ?? '', ok: false, reason: 'it cannot be read' };
    }
    const shapeError = checkEntryShape(entry, VERIFIED.has(code));
    if (!shapeError && VERIFIED.size < 500_000) VERIFIED.add(code);
    if (claimedCode !== undefined && claimedCode !== code) {
      return { code: claimedCode, ok: false, reason: 'its content no longer matches its code, so it was changed' };
    }
    if (shapeError) return { code, ok: false, reason: shapeError };
    if (this.entries.has(code)) {
      if (att !== undefined && !this.attachments.has(code) && !this.dropped.has(code) && entry.att && hashBytes(fromB64(att)) === entry.att.hash) {
        this.attachments.set(code, att); // words that arrive later, unless they were deleted on purpose
      }
      return { code, ok: true };
    }
    if (this.now && entry.t > this.now() + FUTURE_SKEW) {
      this.future.set(code, { entry, att });
      return { code, ok: false, waiting: true, reason: 'its time is in the future, so this copy holds it until that time' };
    }
    if (att !== undefined && (!entry.att || hashBytes(fromB64(att)) !== entry.att.hash)) {
      att = undefined; // words that do not match their hash are dropped
    }
    if (entry.prev.length === 0) {
      if (entry.rec !== '') return { code, ok: false, reason: 'it claims to be a first entry of another record' };
      if (this.root && this.root !== code) return { code, ok: false, reason: 'this record already has a first entry' };
    } else {
      if (this.root && entry.rec !== this.root) return { code, ok: false, reason: 'it belongs to another record' };
      if (new Set(entry.prev).size !== entry.prev.length) return { code, ok: false, reason: 'it names an earlier entry twice' };
      const missing = entry.prev.filter((p) => !this.entries.has(p));
      if (missing.length > 0) {
        this.pending.set(code, { entry, att });
        return { code, ok: false, waiting: true, reason: 'it builds on entries this copy does not hold yet' };
      }
      const maxPrev = Math.max(...entry.prev.map((p) => this.entries.get(p)!.t));
      if (entry.t < maxPrev) return { code, ok: false, reason: 'its time is earlier than the entries it builds on' };
    }
    this.entries.set(code, entry);
    if (entry.prev.length === 0) this.root = code;
    if (att !== undefined) this.attachments.set(code, att);
    this.cachedOrder = null;
    this.flushPending();
    return { code, ok: true };
  }

  private flushPending(): void {
    let moved = true;
    while (moved) {
      moved = false;
      for (const [code, p] of this.pending) {
        if (this.entries.has(code)) {
          this.pending.delete(code);
          continue;
        }
        if (p.entry.prev.every((x) => this.entries.has(x))) {
          this.pending.delete(code);
          const r = this.add(p.entry, p.att);
          if (r.ok) moved = true;
        }
      }
    }
  }

  /** Takes back an entry this copy just added itself, when its own check refused it. */
  removeLast(code: string): void {
    const e = this.entries.get(code);
    if (!e) return;
    this.entries.delete(code);
    this.attachments.delete(code);
    if (this.root === code) this.root = null;
    this.cachedOrder = null;
  }

  /** Entries that still wait for earlier entries. */
  waitingCount(): number {
    return this.pending.size + this.future.size;
  }

  /** Deletes the words of an entry for good. Its code and signature stay. */
  dropAttachment(code: string): void {
    this.dropped.add(code);
    this.attachments.delete(code);
  }

  /** The codes that no entry builds on yet. */
  heads(): string[] {
    const referenced = new Set<string>();
    for (const e of this.entries.values()) for (const p of e.prev) referenced.add(p);
    return [...this.entries.keys()].filter((c) => !referenced.has(c)).sort();
  }

  /**
   * The fixed order of the record: every entry comes after the entries it builds on,
   * and among free entries the earlier time, then the smaller code, comes first.
   * Adding an entry never changes the order of the entries already held.
   */
  order(): string[] {
    if (this.cachedOrder) return this.cachedOrder;
    const children = new Map<string, string[]>();
    const need = new Map<string, number>();
    for (const [code, e] of this.entries) {
      need.set(code, e.prev.length);
      for (const p of e.prev) {
        if (!children.has(p)) children.set(p, []);
        children.get(p)!.push(code);
      }
    }
    const heap = new MinHeap((a: string, b: string) => {
      const ta = this.entries.get(a)!.t;
      const tb = this.entries.get(b)!.t;
      return ta !== tb ? ta - tb : a < b ? -1 : a > b ? 1 : 0;
    });
    for (const [code, n] of need) if (n === 0) heap.push(code);
    const out: string[] = [];
    while (heap.size > 0) {
      const c = heap.pop()!;
      out.push(c);
      for (const ch of children.get(c) ?? []) {
        const left = need.get(ch)! - 1;
        need.set(ch, left);
        if (left === 0) heap.push(ch);
      }
    }
    this.cachedOrder = out;
    return out;
  }

  /** True when `a` is an earlier entry that `b` builds on, directly or not. */
  isAncestor(a: string, b: string): boolean {
    if (a === b) return false;
    const seen = new Set<string>();
    const stack = [...(this.entries.get(b)?.prev ?? [])];
    while (stack.length) {
      const c = stack.pop()!;
      if (c === a) return true;
      if (seen.has(c)) continue;
      seen.add(c);
      stack.push(...(this.entries.get(c)?.prev ?? []));
    }
    return false;
  }
}

class MinHeap<T> {
  private items: T[] = [];
  constructor(private cmp: (a: T, b: T) => number) {}
  get size(): number {
    return this.items.length;
  }
  push(x: T): void {
    const a = this.items;
    a.push(x);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.cmp(a[i], a[p]) >= 0) break;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop(): T | undefined {
    const a = this.items;
    if (a.length === 0) return undefined;
    const top = a[0];
    const last = a.pop()!;
    if (a.length > 0) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && this.cmp(a[l], a[m]) < 0) m = l;
        if (r < a.length && this.cmp(a[r], a[m]) < 0) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]];
        i = m;
      }
    }
    return top;
  }
}
