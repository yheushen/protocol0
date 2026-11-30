// The relay: passes entries between computers and can do nothing else.
// It keeps opaque items per box and gives them back. It holds no key, so it cannot read a sealed
// entry or make a valid one, and every copy refuses an entry that a relay changed.
//
// With no `limits` the relay has no size limit and no rate limit (the old way, used by the tests).
// Production mode passes `limits` (see config.ts). Over a size limit the relay answers 413,
// over a rate limit it answers 429. It never logs content or box names.
import http from 'node:http';
import { appendFileSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { AddressInfo } from 'node:net';
import { DEFAULT_LIMITS, type Limits } from './config.js';

export type { Limits } from './config.js';

export interface RunningRelay {
  url: string;
  port: number;
  close(): Promise<void>;
}

export interface RelayOptions {
  port?: number;
  host?: string;
  dir?: string;
  /** Turns the limits on. Any value left out takes its default from DEFAULT_LIMITS. `{}` means all defaults. */
  limits?: Partial<Limits>;
  /** Called with 1 line per request: method, status and size. Never content, never a box name. */
  log?: (line: string) => void;
}

const BOX = /^[A-Za-z0-9-]{1,100}$/;
const MAX_BODY = 32 * 1024 * 1024;
const WINDOW_MS = 60_000;

interface Box {
  items: string[];
  seen: Set<string>;
  bytes: number;
  /** The items shaped like entries of a record ({ code, entry }), counted apart (see the limits below). */
  entryItems: number;
  entryBytes: number;
}

function newBox(): Box {
  return { items: [], seen: new Set(), bytes: 0, entryItems: 0, entryBytes: 0 };
}

/** True when a stored line holds an item shaped like an entry of a record. */
function lineIsEntry(line: string): boolean {
  try {
    return isWireItem(JSON.parse(line));
  } catch {
    return false;
  }
}

/** Counts events per key in windows of 1 minute. */
class RateWindows {
  private windows = new Map<string, { start: number; count: number }>();
  /** Returns 0 when the event may go on, or the number of seconds to wait. */
  hit(key: string, max: number, now: number): number {
    if (this.windows.size > 5000) {
      for (const [k, w] of this.windows) if (now - w.start >= WINDOW_MS) this.windows.delete(k);
    }
    let w = this.windows.get(key);
    if (!w || now - w.start >= WINDOW_MS) {
      w = { start: now, count: 0 };
      this.windows.set(key, w);
    }
    if (w.count >= max) return Math.max(1, Math.ceil((w.start + WINDOW_MS - now) / 1000));
    w.count++;
    return 0;
  }
}

export async function startRelay(o: RelayOptions = {}): Promise<RunningRelay> {
  const L: Limits | undefined =o.limits ? { ...DEFAULT_LIMITS, ...o.limits } : undefined;
  const now = L?.now ?? Date.now;
  const byAddress = new RateWindows();
  const byBox = new RateWindows();
  const boxes = new Map<string, Box>();
  let totalBytes = 0;
  const addLine = (b: Box, line: string, bytes: number, entry = lineIsEntry(line)) => {
    b.seen.add(line);
    b.items.push(line);
    b.bytes += bytes;
    if (entry) {
      b.entryItems++;
      b.entryBytes += bytes;
    }
    totalBytes += bytes;
  };
  if (o.dir) {
    mkdirSync(o.dir, { recursive: true });
    for (const file of readdirSync(o.dir)) {
      if (!file.endsWith('.jsonl')) continue;
      const name = file.slice(0, -6);
      let b = boxes.get(name);
      if (!b) {
        b = newBox();
        boxes.set(name, b);
      }
      for (const line of readFileSync(join(o.dir, file), 'utf8').split('\n')) {
        if (line && !b.seen.has(line)) addLine(b, line, Buffer.byteLength(line) + 1);
      }
    }
  }
  const send = (res: http.ServerResponse, status: number, body: unknown, extra: Record<string, string> = {}) => {
    const text = JSON.stringify(body);
    res.setHeader('content-length', Buffer.byteLength(text)); // set apart so the log line can read it
    res.writeHead(status, { 'content-type': 'application/json', ...extra });
    res.end(text);
  };
  const addressOf = (req: http.IncomingMessage): string => {
    const header = L?.trustProxyHeader;
    if (header) {
      const v = req.headers[header];
      // A proxy adds the real sender at the end of the header; the sender can write anything before it.
      const last = (Array.isArray(v) ? v[v.length - 1] : v)?.split(',').pop()?.trim();
      if (last) return last.slice(0, 64);
    }
    return req.socket.remoteAddress ?? 'unknown';
  };
  const server = http.createServer(async (req, res) => {
    if (o.log) {
      // Only the method (from a short list), the status and the size of the answer.
      res.on('finish', () => {
        const method = req.method === 'GET' || req.method === 'POST' ? req.method : 'OTHER';
        o.log?.(`${method} ${res.statusCode} ${Number(res.getHeader('content-length') ?? 0)}`);
      });
    }
    try {
      const url = new URL(req.url ?? '/', 'http://relay');
      // The health answer holds no box name and no content: only the number of boxes.
      if (url.pathname === '/health') return send(res, 200, { ok: true, relay: 'protocol0 relay', boxes: boxes.size });
      const m = /^\/box\/([^/]+)$/.exec(url.pathname);
      if (!m || !BOX.test(m[1])) return send(res, 404, { error: 'no such box' });
      const name = m[1];
      if (req.method === 'GET') {
        const b = boxes.get(name);
        const since = Math.max(0, Number(url.searchParams.get('since') ?? 0) || 0);
        if (!b) return send(res, 200, { items: [], next: 0 });
        return send(res, 200, { items: b.items.slice(since).map((s) => JSON.parse(s)), next: b.items.length });
      }
      if (req.method === 'POST') {
        if (L) {
          const wait = byAddress.hit(addressOf(req), L.writesPerMinuteAddress, now()) || byBox.hit(name, L.writesPerMinuteBox, now());
          if (wait) return send(res, 429, { error: 'too many writes, try again later' }, { 'retry-after': String(wait), connection: 'close' });
        }
        const maxBody = L ? L.maxBodyBytes : MAX_BODY;
        const declared = Number(req.headers['content-length'] ?? 0);
        if (declared > maxBody) return send(res, 413, { error: 'request too big' }, { connection: 'close' });
        let size = 0;
        const chunks: Buffer[] = [];
        for await (const c of req) {
          size += (c as Buffer).length;
          if (size > maxBody) return send(res, 413, { error: 'request too big' }, { connection: 'close' });
          chunks.push(c as Buffer);
        }
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as { items?: unknown[] };
        if (!Array.isArray(body.items)) return send(res, 400, { error: 'no items' });
        const existing = boxes.get(name);
        const fresh: { line: string; bytes: number; entry: boolean }[] = [];
        const seenNow = new Set<string>();
        let newBytes = 0;
        for (const item of body.items) {
          const line = JSON.stringify(item);
          const bytes = Buffer.byteLength(line) + 1;
          if (L && bytes - 1 > L.maxItemBytes) return send(res, 413, { error: 'item too big' });
          if (existing?.seen.has(line) || seenNow.has(line)) continue;
          seenNow.add(line);
          fresh.push({ line, bytes, entry: isWireItem(item) });
          newBytes += bytes;
        }
        if (L && fresh.length > 0) {
          if (!existing && boxes.size >= L.maxBoxes) return send(res, 413, { error: 'the relay holds too many boxes' });
          // The entries of a record and every other item fill a box apart, so junk of another shape that a
          // stranger sends can never shut the members of a group out of their own box.
          const e = fresh.filter((f) => f.entry);
          const eBytes = e.reduce((n, f) => n + f.bytes, 0);
          const heldE = existing?.entryItems ?? 0;
          const heldEBytes = existing?.entryBytes ?? 0;
          const heldO = (existing?.items.length ?? 0) - heldE;
          const heldOBytes = (existing?.bytes ?? 0) - heldEBytes;
          if (heldE + e.length > L.maxBoxItems || heldEBytes + eBytes > L.maxBoxBytes) return send(res, 413, { error: 'box is full' });
          if (heldO + fresh.length - e.length > L.maxBoxItems || heldOBytes + newBytes - eBytes > L.maxBoxBytes) return send(res, 413, { error: 'box is full' });
          if (totalBytes + newBytes > L.maxTotalBytes) return send(res, 413, { error: 'the relay is full' });
        }
        if (fresh.length > 0) {
          let b = existing;
          if (!b) {
            b = newBox();
            boxes.set(name, b);
          }
          for (const f of fresh) addLine(b, f.line, f.bytes, f.entry);
          if (o.dir) appendFileSync(join(o.dir, name + '.jsonl'), fresh.map((f) => f.line + '\n').join(''));
        }
        return send(res, 200, { stored: fresh.length });
      }
      return send(res, 405, { error: 'only GET and POST' });
    } catch {
      return send(res, 400, { error: 'bad request' });
    }
  });
  const host = o.host ?? '127.0.0.1';
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(o.port ?? 8080, host, () => resolve());
  });
  const port = (server.address() as AddressInfo).port;
  return {
    url: `http://${host === '0.0.0.0' ? '127.0.0.1' : host}:${port}`,
    port,
    close: () =>
      new Promise<void>((resolve) => {
        server.closeAllConnections();
        server.close(() => resolve());
      }),
  };
}

/** The shape of an item that copies pass: { code, entry, att? }. The relay cannot read or check the entry. */
function isWireItem(x: unknown): boolean {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return false;
  const o = x as Record<string, unknown>;
  return typeof o.code === 'string' && o.code.length > 0 && o.code.length <= 200 && !!o.entry && typeof o.entry === 'object' && !Array.isArray(o.entry);
}
