// The probe: the 3 checks on the chosen base, our own small record on
// @noble/ed25519, @noble/hashes and libsodium. Same small count rule as the CRDX probe.
import { describe, it, expect, beforeAll } from 'vitest';
import { Server } from '@localfirst/relay/Server.js';
import { Client } from '@localfirst/relay/Client.js';
import {
  ready,
  newKeyPair,
  signEntry,
  EntryStore,
  canonical,
  type Entry,
  type KeyPair,
} from 'protocol0';

const NEEDED = 3;
let keys: KeyPair[] = [];
let stranger: KeyPair;
let clock = 1_000;

function write(store: EntryStore, k: KeyPair, body: unknown, prev = store.heads()): Entry {
  const e = signEntry(
    { v: 1, rec: store.root ?? '', prev, by: k.sign.pub, t: clock++, seal: 'none', body: canonical(body) },
    k.sign.sec,
  );
  const r = store.add(e);
  if (!r.ok) throw new Error(r.reason);
  return e;
}

function newGroup(): EntryStore {
  const s = new EntryStore();
  write(s, keys[0], { kind: 'start', members: keys.map((k) => k.sign.pub) }, []);
  write(s, keys[0], { kind: 'propose', id: 'p1' });
  return s;
}

function countSigners(s: EntryStore): number {
  const root = JSON.parse(s.entries.get(s.root!)!.body) as { members: string[] };
  const signers = new Set<string>();
  for (const code of s.order()) {
    const e = s.entries.get(code)!;
    const body = JSON.parse(e.body) as { kind: string };
    if (body.kind === 'sign' && root.members.includes(e.by)) signers.add(e.by);
  }
  return signers.size;
}

function copyOf(s: EntryStore): EntryStore {
  const c = new EntryStore();
  for (const code of s.order()) c.add(s.entries.get(code)!);
  return c;
}

beforeAll(async () => {
  await ready();
  keys = Array.from({ length: 5 }, () => newKeyPair());
  stranger = newKeyPair();
});

describe('probe on our own record', () => {
  it('check 1a: 1 signature is not enough, 3 members are, the same member counts once, a stranger is refused', () => {
    const s = newGroup();
    write(s, keys[1], { kind: 'sign', proposal: 'p1' });
    expect(countSigners(s)).toBe(1);
    expect(countSigners(s) >= NEEDED).toBe(false);
    write(s, keys[1], { kind: 'sign', proposal: 'p1' });
    write(s, keys[1], { kind: 'sign', proposal: 'p1' });
    expect(countSigners(s)).toBe(1);
    write(s, stranger, { kind: 'sign', proposal: 'p1' });
    expect(countSigners(s)).toBe(1);
    write(s, keys[2], { kind: 'sign', proposal: 'p1' });
    write(s, keys[3], { kind: 'sign', proposal: 'p1' });
    expect(countSigners(s)).toBe(3);
  });

  it('check 1b: 1 member tries to forge signatures in the names of 2 others, and every copy refuses them', () => {
    const s = newGroup();
    const mallory = keys[4];
    write(s, mallory, { kind: 'sign', proposal: 'p1' });
    for (const victim of [keys[1], keys[2]]) {
      const forged = signEntry(
        { v: 1, rec: s.root!, prev: s.heads(), by: victim.sign.pub, t: clock++, seal: 'none', body: canonical({ kind: 'sign', proposal: 'p1' }) },
        mallory.sign.sec,
      );
      const r = s.add(forged);
      expect(r.ok).toBe(false);
      expect(r.reason).toBe('it is not signed by the key it names');
    }
    expect(countSigners(s)).toBe(1);
  });

  it('check 2: 2 copies take different entries, merge and agree', () => {
    const base = newGroup();
    const a = copyOf(base);
    const b = copyOf(base);
    write(a, keys[1], { kind: 'sign', proposal: 'p1' });
    write(b, keys[2], { kind: 'sign', proposal: 'p1' });
    for (const code of b.order()) a.add(b.entries.get(code)!);
    for (const code of a.order()) b.add(a.entries.get(code)!);
    expect(a.order()).toEqual(b.order());
    expect(countSigners(a)).toBe(2);
    expect(countSigners(b)).toBe(2);
  });

  it('check 2 through a relay on this Mac: the same merge happens through @localfirst/relay', async () => {
    const port = 30000 + Math.floor(Math.random() * 20000);
    const server = new Server({ port });
    await server.listen({ silent: true });
    const base = newGroup();
    const a = copyOf(base);
    const b = copyOf(base);
    write(a, keys[1], { kind: 'sign', proposal: 'p1' });
    write(b, keys[2], { kind: 'sign', proposal: 'p1' });
    write(b, keys[3], { kind: 'sign', proposal: 'p1' });
    const url = `ws://localhost:${port}`;
    const docId = 'probe-group';
    const ca = new Client({ peerId: 'copy-a', url, documentIds: [docId] });
    const cb = new Client({ peerId: 'copy-b', url, documentIds: [docId] });
    // A message sent before the relay joins the 2 sockets can be lost, so each side
    // answers once with its own entries when it first hears from the other side.
    const wire = (client: Client, store: EntryStore) =>
      new Promise<void>((resolve) => {
        client.on('peer-connect', ({ socket }: { socket: WebSocket }) => {
          const sendAll = () => socket.send(JSON.stringify(store.order().map((c) => store.entries.get(c))));
          let answered = false;
          socket.addEventListener('message', (ev: MessageEvent) => {
            const text = typeof ev.data === 'string' ? ev.data : new TextDecoder().decode(ev.data as ArrayBuffer);
            for (const e of JSON.parse(text) as Entry[]) store.add(e);
            if (!answered) {
              answered = true;
              sendAll();
            }
            resolve();
          });
          sendAll();
        });
      });
    await Promise.all([wire(ca, a), wire(cb, b)]);
    await new Promise((r) => setTimeout(r, 200));
    ca.disconnectServer();
    cb.disconnectServer();
    server.close();
    expect(a.order()).toEqual(b.order());
    expect(countSigners(a)).toBe(3);
  });

  it('check 3: a changed old entry is refused, and the output names it by its number and its code', () => {
    const s = newGroup();
    write(s, keys[1], { kind: 'sign', proposal: 'p1' });
    write(s, keys[2], { kind: 'sign', proposal: 'p1' });
    // The changed copy: entry number 2 gets new content but keeps its old code.
    const offered = s.order().map((code) => ({ code, entry: { ...s.entries.get(code)! } }));
    offered[1].entry.body = canonical({ kind: 'propose', id: 'p1', extra: 'everyone pays me' });
    const receiver = new EntryStore();
    const refused: string[] = [];
    offered.forEach((item, i) => {
      const r = receiver.add(item.entry, undefined, item.code);
      if (!r.ok && !r.waiting) refused.push(`Entry number ${i + 1} with code ${r.code.slice(0, 6)}: ${r.reason}`);
    });
    expect(refused[0]).toBe(`Entry number 2 with code ${offered[1].code.slice(0, 6)}: its content no longer matches its code, so it was changed`);
    console.log(refused[0]);
  });
});
