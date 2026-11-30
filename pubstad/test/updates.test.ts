// E2: "Check for updates" against a local http server on a free port.
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { checkUpdates, compareVersions, APP_VERSION } from '../src/main/updates';
import { UPDATE_ADDRESS } from '../src/shared/config';

let server: Server;
let base = '';
let hits = 0;
let answer: { status: number; body: string; delay?: number } = { status: 200, body: '{}' };

beforeAll(async () => {
  server = createServer((req, res) => {
    hits++;
    const send = () => {
      res.writeHead(answer.status, { 'content-type': 'application/json' });
      res.end(answer.body);
    };
    if (answer.delay) setTimeout(send, answer.delay);
    else send();
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', () => r()));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/latest.json`;
});
afterAll(() => {
  server.close();
});

const reply = (body: unknown, status = 200) => {
  answer = { status, body: typeof body === 'string' ? body : JSON.stringify(body) };
};

describe('compareVersions', () => {
  it('compares numbers, not text', () => {
    expect(compareVersions('0.2.0', '0.1.0')).toBe(1);
    expect(compareVersions('0.10.0', '0.9.0')).toBe(1);
    expect(compareVersions('1.0.0', '0.99.99')).toBe(1);
    expect(compareVersions('0.1.0', '0.1.0')).toBe(0);
    expect(compareVersions('0.1.0', '0.2.0')).toBe(-1);
  });
  it('puts a beta before its release, and refuses what is not a version', () => {
    expect(compareVersions('0.2.0-beta', '0.2.0')).toBe(-1);
    expect(compareVersions('0.2.0', '0.2.0-beta')).toBe(1);
    expect(compareVersions('latest', '0.2.0')).toBeNull();
    expect(compareVersions('0.2', '0.2.0')).toBeNull();
  });
});

describe('checkUpdates', () => {
  it('says a newer version exists and gives its address, and downloads nothing', async () => {
    reply({ version: '0.2.0', url: 'https://example.com/pubstad-0.2.0' });
    const r = await checkUpdates(base, '0.1.0');
    expect(r.ok).toBe(true);
    expect(r.newer).toBe(true);
    expect(r.latest).toBe('0.2.0');
    expect(r.current).toBe('0.1.0');
    expect(r.url).toBe('https://example.com/pubstad-0.2.0');
    expect(r.message).toContain('0.2.0');
  });

  it('says no newer version exists when the versions are equal or the app is ahead', async () => {
    reply({ version: '0.1.0', url: 'https://example.com/x' });
    expect(await checkUpdates(base, '0.1.0')).toMatchObject({ ok: true, newer: false, latest: '0.1.0' });
    expect(await checkUpdates(base, '0.3.0')).toMatchObject({ ok: true, newer: false });
    expect((await checkUpdates(base, '0.1.0')).url).toBeUndefined();
  });

  it('reads the version of the app from package.json by default', async () => {
    reply({ version: '0.0.1', url: 'https://example.com/x' });
    const r = await checkUpdates(base);
    expect(r.current).toBe(APP_VERSION);
    expect(APP_VERSION).toMatch(/^\d+\.\d+\.\d+/);
  });

  it('with an empty address nothing goes out at all', async () => {
    const before = hits;
    const r = await checkUpdates('', '0.1.0');
    expect(r.ok).toBe(false);
    expect(r.message).toBeTruthy();
    expect(hits).toBe(before);
  });

  it('the address of the config is empty in this build, so the button stays hidden', () => {
    expect(UPDATE_ADDRESS).toBe('');
  });

  it('refuses an address that is not https (a loopback address is allowed for tests)', async () => {
    const before = hits;
    const r = await checkUpdates('http://example.com/latest.json', '0.1.0');
    expect(r.ok).toBe(false);
    expect((await checkUpdates('ftp://example.com/latest.json', '0.1.0')).ok).toBe(false);
    expect((await checkUpdates('not an address', '0.1.0')).ok).toBe(false);
    expect(hits).toBe(before);
  });

  it('fails in plain words on a bad answer', async () => {
    for (const body of ['not json', '[]', '{}', { version: 'soon', url: 'https://example.com/x' }, { version: '0.2.0' }, { version: '0.2.0', url: 'javascript:alert(1)' }, { version: 2, url: 'https://example.com/x' }]) {
      reply(body);
      const r = await checkUpdates(base, '0.1.0');
      expect(r.ok, JSON.stringify(body)).toBe(false);
      expect(r.newer).toBeUndefined();
      expect(r.message).toBeTruthy();
    }
    reply({ version: '0.2.0', url: 'https://example.com/x' }, 500);
    expect((await checkUpdates(base, '0.1.0')).ok).toBe(false);
  });

  it('fails when the address does not answer in time, and when nothing listens', async () => {
    answer = { status: 200, body: '{}', delay: 1500 };
    const slow = await checkUpdates(base, '0.1.0', 200);
    expect(slow.ok).toBe(false);
    const closed = createServer();
    await new Promise<void>((r) => closed.listen(0, '127.0.0.1', () => r()));
    const port = (closed.address() as AddressInfo).port;
    await new Promise<void>((r) => closed.close(() => r()));
    expect((await checkUpdates(`http://127.0.0.1:${port}/x`, '0.1.0', 500)).ok).toBe(false);
  });
});
