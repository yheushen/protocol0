// Review 2: the service behind the bridge, run without the window. Electron is replaced by a stub;
// the key lives in a plain test key file in a folder that the test deletes at the end.
// A small local server stands for "an address that is not a relay of the group" and counts what reaches it.
// What must hold: the app sends requests only to the relays of its open groups, and the window cannot send
// the recovery words out of the computer.
// No test prints a key or a recovery word: the checks below print only counts and true or false.
import { it, expect, vi, beforeAll, afterAll } from 'vitest';
import http from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import type { AddressInfo } from 'node:net';
import { ready, newKeyPair, publicOf, Copy, FolderStore, FileKeyStore, HttpRelay, sync } from 'protocol0';
import { startRelay, type RunningRelay } from 'relay';

vi.mock('electron', () => ({ safeStorage: {}, clipboard: { writeText: () => undefined } }));
const { Service } = await import('../src/main/service');

let tmp = '';
let relay: RunningRelay;
let other: http.Server;
let otherUrl = '';
const reached: { method: string; path: string }[] = [];

beforeAll(async () => {
  await ready();
  tmp = mkdtempSync(join(import.meta.dirname, '.review2-tmp-'));
  relay = await startRelay({ port: 0 });
  other = http.createServer((req, res) => {
    reached.push({ method: req.method ?? '', path: req.url ?? '' });
    req.resume();
    req.on('end', () => {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ items: [], next: 0 }));
    });
  });
  await new Promise<void>((r) => other.listen(0, '127.0.0.1', () => r()));
  otherUrl = `http://127.0.0.1:${(other.address() as AddressInfo).port}`;
});

afterAll(async () => {
  await relay?.close();
  await new Promise<void>((r) => (other ? other.close(() => r()) : r()));
  if (tmp) rmSync(tmp, { recursive: true, force: true });
});

async function freshService(name: string) {
  const dir = join(tmp, name);
  const keyFile = join(dir, 'test-keys.json');
  const svc = await Service.create({ dataDir: join(dir, 'data'), home: join(dir, 'home'), testKeyFile: keyFile });
  clearInterval((svc as unknown as { timer: ReturnType<typeof setInterval> }).timer);
  svc.makeKey('Pia');
  return { svc, dir, keyFile };
}

it('Review 2 bridge 1: joining with a pasted invite email sends nothing to addresses that are not relays of the group', async () => {
  const { svc } = await freshService('join');
  const ann = Copy.start({ key: newKeyPair(), me: { name: 'Ann' }, name: 'Bike club', settings: { relays: [relay.url] }, subchats: [{ id: 'general', name: 'General' }] });
  const { code } = ann.invite();
  await sync(ann, [new HttpRelay(relay.url)]);
  reached.length = 0;
  // A real invite email: the code, the relay, and the footer that every mail program adds.
  const text = ['Join Bike club on Pubstad.', code, relay.url, '', '--', `Unsubscribe: ${otherUrl}/unsubscribe?u=42`].join('\n');
  await svc.join(text);
  expect.soft(reached.length, `requests to the footer address (${reached.map((x) => x.method).join(' ')})`).toBe(0);
}, 60_000);

it('Review 2 bridge 2: the window cannot send the recovery words to an address of its choice', async () => {
  const { svc } = await freshService('words');
  reached.length = 0;
  // A script in the window (for example after a bug in how a post is shown) calls 2 bridge calls.
  const words = (await svc.call('recoveryWords', [])) as { words: string[] };
  const secret = words.words.join('-');
  try {
    await svc.call('join', [`AAAA-BBBB-CCCC ${otherUrl}/${secret}`]);
  } catch {
    // no group answers; the request already went out
  }
  expect.soft(reached.some((x) => x.path.includes(secret)), 'a request carried the 24 recovery words out of the computer').toBe(false);
}, 60_000);

it('Review 2 bridge 3: a relay address in a constitution cannot aim the app at any path of any local address', async () => {
  const { svc, dir, keyFile } = await freshService('relaylist');
  const mine = new FileKeyStore(keyFile).get('me')!;
  // A group whose first entry lists the user as a founding member, and a "relay" that is really a command
  // address of a device on the local network. The query mark swallows the /box/... that the app adds.
  const ann = Copy.start({
    key: newKeyPair(),
    me: { name: 'Ann' },
    name: 'House',
    founders: [{ name: 'Pia', key: publicOf(mine) }],
    settings: { relays: [`${otherUrl}/admin/factory-reset?confirm=yes&x=`] },
    subchats: [{ id: 'general', name: 'General' }],
  });
  new FolderStore(join(dir, 'home', 'records')).save(ann);
  reached.length = 0;
  await (svc as unknown as { syncAll(): Promise<void> }).syncAll();
  expect.soft(reached.filter((x) => x.path.startsWith('/admin/factory-reset')).length, 'requests to /admin/factory-reset').toBe(0);
}, 60_000);
