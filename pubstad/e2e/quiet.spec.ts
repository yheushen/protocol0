// pnpm check:quiet (D2): the app tracks nothing.
// The app runs with every request of the window and of the main process written down (src/main/netwatch.ts).
// The story runs: make a key, open the example groups, start a group of its own that lists 1 relay,
// sign a decision, post, wait for sync rounds. Then every address in the log must be that relay.
// The only other address allowed is the update address (E2), and only after a click on "Check for updates".
// That address is empty in this build, so no request for updates may go out at all.
import { test, expect, type Page } from '@playwright/test';
import { startRelay } from 'relay';
import { createServer as createTcp } from 'node:net';
import { createServer as createHttp } from 'node:http';
import { mkdtempSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { launch, withExamples } from './launch';
import { UPDATE_ADDRESS } from '../src/shared/config';

async function freePort(): Promise<number> {
  return await new Promise((resolve) => {
    const s = createTcp();
    s.listen(0, '127.0.0.1', () => {
      const port = (s.address() as { port: number }).port;
      s.close(() => resolve(port));
    });
  });
}

interface Line {
  t: number;
  process: 'main' | 'window';
  via: string;
  url?: string;
  host?: string;
  port?: number | string;
  blocked?: boolean;
}

function readLog(file: string): Line[] {
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((l) => JSON.parse(l) as Line);
}

/** The place a logged request goes to, as host:port, or the scheme for the pages of the app itself. */
function whereTo(l: Line): string {
  if (l.url) {
    const u = new URL(l.url);
    // the pages and files of the app itself: they never leave the window
    if (u.protocol === 'app:' || u.protocol === 'devtools:' || u.protocol === 'data:' || u.protocol === 'blob:') return `${u.protocol}//local`;
    const port = u.port || (u.protocol === 'https:' ? '443' : '80');
    return `${u.hostname}:${port}`;
  }
  return `${l.host}:${l.port}`;
}

const LOCAL = new Set(['127.0.0.1', 'localhost', '::1']);
const sameAs = (where: string, relayPort: number) => {
  const i = where.lastIndexOf(':');
  return LOCAL.has(where.slice(0, i).replace(/^\[|\]$/g, '')) && where.slice(i + 1) === String(relayPort);
};

type Bridge = { invoke: (name: string, ...args: unknown[]) => Promise<any> };
const call = (page: Page, name: string, ...args: unknown[]) =>
  page.evaluate(([n, a]) => (window as unknown as { pubstad: Bridge }).pubstad.invoke(n as string, ...(a as unknown[])), [name, args] as const);

test('the app talks to the relay of its open group and to nothing else', async () => {
  const relayPort = await freePort();
  const relayLog: string[] = [];
  const relay = await startRelay({ port: relayPort, log: (l) => relayLog.push(l) });
  const relayUrl = `http://127.0.0.1:${relayPort}`;
  const logFile = join(mkdtempSync(join(tmpdir(), 'pubstad-netwatch-')), 'net.jsonl');
  const { app, page } = await launch({ env: { PUBSTAD_NETWATCH: logFile } });
  try {
    // a key, and the 6 example groups
    await withExamples(page);

    // a group of its own, alone, that lists the relay in its constitution
    const started = await call(page, 'startGroup', { name: 'Quiet check', kit: 'talk', threshold: 'half', inside: true });
    const id = started.id as string;
    let r = await call(page, 'act', id, {
      type: 'propose',
      title: 'Use the relay on this computer',
      change: { type: 'constitution', settings: { relays: [relayUrl] } },
    });
    expect(r.ok, r.error).toBe(true);
    expect(r.data.view.settings.relays).toEqual([relayUrl]);

    // the group posts
    const sub = r.data.view.subchats[0].id as string;
    r = await call(page, 'act', id, { type: 'post', subchat: sub, text: 'A quiet post that goes to the relay of this group.' });
    expect(r.ok, r.error).toBe(true);

    // an example group: sign a decision that waits for this member (the example groups list no relay)
    const status = await call(page, 'status');
    let signed = false;
    for (const g of status.groups.filter((x: { example: string | null }) => x.example)) {
      const data = await call(page, 'group', g.id);
      const open = data.view.proposals.find((p: { status: string; signers: string[] }) => p.status === 'open' && !p.signers.includes(data.myId));
      if (!open) continue;
      r = await call(page, 'act', g.id, { type: 'sign', proposal: open.code });
      expect(r.ok, r.error).toBe(true);
      signed = true;
      break;
    }
    expect(signed).toBe(true);

    // a few sync rounds (the app syncs every 1.5 seconds by itself)
    for (let i = 0; i < 3; i++) {
      await call(page, 'act', id, { type: 'sync' });
      await page.waitForTimeout(1700);
    }

    // the update address is empty in this build: no button, and a call by the bridge sends nothing
    await page.getByTestId('nav.you').click();
    await expect(page.getByTestId('upd.check')).toHaveCount(0);
    expect(UPDATE_ADDRESS).toBe('');
    const before = readLog(logFile).length;
    const answer = await call(page, 'checkUpdates');
    expect(answer.ok).toBe(false);
    await page.waitForTimeout(500);
    const lines = readLog(logFile);
    expect(lines.slice(before).filter((l) => !sameAs(whereTo(l), relayPort))).toEqual([]);

    const tally: Record<string, number> = {};
    for (const l of lines) tally[`${l.process} ${l.via} -> ${whereTo(l)}`] = (tally[`${l.process} ${l.via} -> ${whereTo(l)}`] ?? 0) + 1;
    console.log('Requests seen by the watch:\n' + Object.entries(tally).map(([k, v]) => `  ${v} x ${k}`).join('\n'));

    // the proof: the log is not empty, the relay was reached, and nothing else was
    const toRelay = lines.filter((l) => l.process === 'main' && sameAs(whereTo(l), relayPort));
    expect(toRelay.length, 'the watch saw no request to the relay, so it proves nothing').toBeGreaterThan(0);
    expect(relayLog.length, 'the relay got no request').toBeGreaterThan(0);
    const elsewhere = lines.filter((l) => !sameAs(whereTo(l), relayPort) && whereTo(l) !== 'app://local' && whereTo(l) !== 'devtools://local' && whereTo(l) !== 'data://local' && whereTo(l) !== 'blob://local');
    expect(elsewhere, `requests to an address that is not the relay: ${JSON.stringify(elsewhere)}`).toEqual([]);
    // every request of the window is the app's own page or file, and none was blocked
    const win = lines.filter((l) => l.process === 'window');
    expect(win.filter((l) => l.blocked)).toEqual([]);
  } finally {
    await app.close();
    await relay.close();
  }
});

test('the watch itself sees fetch, http and a plain connection of the main process', async () => {
  // a local server that stands for "an address that is not a relay"
  const other = createHttp((_req, res) => res.end('ok'));
  await new Promise<void>((r) => other.listen(0, '127.0.0.1', () => r()));
  const port = (other.address() as { port: number }).port;
  const logFile = join(mkdtempSync(join(tmpdir(), 'pubstad-netwatch-')), 'net.jsonl');
  const { app } = await launch({ env: { PUBSTAD_NETWATCH: logFile } });
  try {
    await app.evaluate(async (_e, p) => {
      await fetch(`http://127.0.0.1:${p}/by-fetch`);
      await new Promise<void>((resolve) => {
        const http = process.mainModule!.require('node:http');
        http.get(`http://127.0.0.1:${p}/by-http`, (res: { resume(): void; on(e: string, f: () => void): void }) => {
          res.resume();
          res.on('end', () => resolve());
        });
      });
      await new Promise<void>((resolve) => {
        const net = process.mainModule!.require('node:net');
        const s = net.connect(p, '127.0.0.1', () => {
          s.destroy();
          resolve();
        });
      });
    }, port);
    const lines = readLog(logFile);
    const via = new Set(lines.filter((l) => whereTo(l) === `127.0.0.1:${port}`).map((l) => l.via));
    expect(via.has('fetch')).toBe(true);
    expect(via.has('http.get')).toBe(true);
    expect(via.has('net')).toBe(true);
  } finally {
    await app.close();
    other.close();
  }
});
