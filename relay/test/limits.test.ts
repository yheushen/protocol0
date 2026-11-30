import { describe, it, expect } from 'vitest';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startRelay, type RunningRelay } from '../src/index.js';

const post = (r: RunningRelay, box: string, items: unknown[], headers: Record<string, string> = {}) =>
  fetch(`${r.url}/box/${box}`, { method: 'POST', headers, body: JSON.stringify({ items }) });

async function withRelay(
  opts: Parameters<typeof startRelay>[0],
  run: (r: RunningRelay) => Promise<void>,
): Promise<void> {
  const r = await startRelay({ port: 0, ...opts });
  try {
    await run(r);
  } finally {
    await r.close();
  }
}

describe('no limits by default (old callers keep working)', () => {
  it('accepts a big item and many writes', async () => {
    await withRelay({}, async (r) => {
      const big = { code: 'a', pad: 'x'.repeat(2 * 1024 * 1024) };
      expect((await post(r, 'abc', [big])).status).toBe(200);
      for (let i = 0; i < 300; i++) expect((await post(r, 'abc', [{ code: 'n' + i }])).status).toBe(200);
    });
  });

  it('startRelay with port 0 returns the real port and url', async () => {
    await withRelay({}, async (r) => {
      expect(r.port).toBeGreaterThan(0);
      expect(r.url).toBe(`http://127.0.0.1:${r.port}`);
    });
  });
});

describe('the health address', () => {
  it('answers 200 with ok and the number of boxes, and reveals no name or content', async () => {
    await withRelay({ limits: {} }, async (r) => {
      await post(r, 'secret-box-name', [{ code: 'SECRET-CONTENT-MARKER' }]);
      await post(r, 'other-box', [{ code: 'b' }]);
      const res = await fetch(`${r.url}/health`);
      expect(res.status).toBe(200);
      const text = await res.text();
      const body = JSON.parse(text);
      expect(body.ok).toBe(true);
      expect(body.boxes).toBe(2);
      expect(text).not.toContain('secret-box-name');
      expect(text).not.toContain('SECRET-CONTENT-MARKER');
    });
  });

  it('is not held back by the rate limit', async () => {
    await withRelay({ limits: { writesPerMinuteAddress: 1 } }, async (r) => {
      for (let i = 0; i < 10; i++) expect((await fetch(`${r.url}/health`)).status).toBe(200);
    });
  });
});

describe('size limits answer 413', () => {
  it('refuses an item that is too big and stores nothing of that request', async () => {
    await withRelay({ limits: { maxItemBytes: 200 } }, async (r) => {
      const res = await post(r, 'abc', [{ code: 'small' }, { code: 'big', pad: 'x'.repeat(500) }]);
      expect(res.status).toBe(413);
      expect((await res.json()).error).toMatch(/too big/);
      expect((await (await fetch(`${r.url}/box/abc`)).json()).items).toEqual([]);
      expect((await post(r, 'abc', [{ code: 'small' }])).status).toBe(200);
    });
  });

  it('refuses a request body that is too big', async () => {
    await withRelay({ limits: { maxBodyBytes: 300, maxItemBytes: 1000 } }, async (r) => {
      const res = await post(r, 'abc', [{ pad: 'x'.repeat(150) }, { pad: 'y'.repeat(150) }]);
      expect(res.status).toBe(413);
    });
  });

  it('refuses items past the item count of a box, all or nothing, and does not count repeats', async () => {
    await withRelay({ limits: { maxBoxItems: 3 } }, async (r) => {
      expect((await post(r, 'abc', [{ code: '1' }, { code: '2' }])).status).toBe(200);
      expect((await post(r, 'abc', [{ code: '1' }, { code: '2' }])).status).toBe(200); // repeats
      expect((await post(r, 'abc', [{ code: '3' }, { code: '4' }])).status).toBe(413);
      expect((await (await fetch(`${r.url}/box/abc`)).json()).items).toHaveLength(2);
      expect((await post(r, 'abc', [{ code: '3' }])).status).toBe(200);
      expect((await post(r, 'abc', [{ code: '4' }])).status).toBe(413);
      expect((await post(r, 'other', [{ code: '1' }])).status).toBe(200); // another box is not full
    });
  });

  it('refuses items past the byte total of a box', async () => {
    await withRelay({ limits: { maxBoxBytes: 300, maxItemBytes: 200 } }, async (r) => {
      expect((await post(r, 'abc', [{ pad: 'a'.repeat(100) }])).status).toBe(200);
      expect((await post(r, 'abc', [{ pad: 'b'.repeat(100) }])).status).toBe(200);
      expect((await post(r, 'abc', [{ pad: 'c'.repeat(100) }])).status).toBe(413);
    });
  });

  it('counts what was loaded from the folder after a restart', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'relay-limits-'));
    const a = await startRelay({ port: 0, dir });
    await post(a, 'abc', [{ code: '1' }, { code: '2' }]);
    await a.close();
    await withRelay({ dir, limits: { maxBoxItems: 2 } }, async (b) => {
      expect((await post(b, 'abc', [{ code: '3' }])).status).toBe(413);
      expect((await post(b, 'abc', [{ code: '1' }])).status).toBe(200);
    });
  });

  it('refuses a new box past the number of boxes but keeps the old boxes writable', async () => {
    await withRelay({ limits: { maxBoxes: 2 } }, async (r) => {
      expect((await post(r, 'a', [{ code: '1' }])).status).toBe(200);
      expect((await post(r, 'b', [{ code: '1' }])).status).toBe(200);
      expect((await post(r, 'c', [{ code: '1' }])).status).toBe(413);
      expect((await post(r, 'a', [{ code: '2' }])).status).toBe(200);
    });
  });

  it('refuses items past the byte total of the whole relay', async () => {
    await withRelay({ limits: { maxTotalBytes: 250, maxItemBytes: 200 } }, async (r) => {
      expect((await post(r, 'a', [{ pad: 'a'.repeat(100) }])).status).toBe(200);
      expect((await post(r, 'b', [{ pad: 'b'.repeat(100) }])).status).toBe(200);
      expect((await post(r, 'c', [{ pad: 'c'.repeat(100) }])).status).toBe(413);
    });
  });
});

describe('rate limits answer 429', () => {
  it('limits the writes of 1 address per minute and starts again with the next minute', async () => {
    let now = 1_000_000;
    await withRelay({ limits: { writesPerMinuteAddress: 3, now: () => now } }, async (r) => {
      for (let i = 0; i < 3; i++) expect((await post(r, 'abc', [{ code: 'n' + i }])).status).toBe(200);
      const res = await post(r, 'abc', [{ code: 'n3' }]);
      expect(res.status).toBe(429);
      expect(Number(res.headers.get('retry-after'))).toBeGreaterThan(0);
      expect((await res.json()).error).toMatch(/too many/);
      // reads are not writes
      expect((await fetch(`${r.url}/box/abc`)).status).toBe(200);
      now += 61_000;
      expect((await post(r, 'abc', [{ code: 'n3' }])).status).toBe(200);
    });
  });

  it('limits the writes to 1 box per minute, for all addresses together', async () => {
    const now = 5_000_000;
    await withRelay(
      { limits: { writesPerMinuteAddress: 100, writesPerMinuteBox: 2, trustProxyHeader: 'x-test-ip', now: () => now } },
      async (r) => {
        expect((await post(r, 'abc', [{ code: '1' }], { 'x-test-ip': '1.1.1.1' })).status).toBe(200);
        expect((await post(r, 'abc', [{ code: '2' }], { 'x-test-ip': '2.2.2.2' })).status).toBe(200);
        expect((await post(r, 'abc', [{ code: '3' }], { 'x-test-ip': '3.3.3.3' })).status).toBe(429);
        expect((await post(r, 'other', [{ code: '1' }], { 'x-test-ip': '3.3.3.3' })).status).toBe(200);
      },
    );
  });

  it('counts each address on its own when it trusts the proxy header, and ignores the header otherwise', async () => {
    const now = 9_000_000;
    await withRelay({ limits: { writesPerMinuteAddress: 1, trustProxyHeader: 'x-test-ip', now: () => now } }, async (r) => {
      expect((await post(r, 'a', [{ code: '1' }], { 'x-test-ip': '1.1.1.1' })).status).toBe(200);
      expect((await post(r, 'b', [{ code: '1' }], { 'x-test-ip': '2.2.2.2' })).status).toBe(200);
      expect((await post(r, 'c', [{ code: '1' }], { 'x-test-ip': '1.1.1.1' })).status).toBe(429);
    });
    await withRelay({ limits: { writesPerMinuteAddress: 1, now: () => now } }, async (r) => {
      expect((await post(r, 'a', [{ code: '1' }], { 'x-test-ip': '1.1.1.1' })).status).toBe(200);
      expect((await post(r, 'b', [{ code: '1' }], { 'x-test-ip': '2.2.2.2' })).status).toBe(429);
    });
  });
});

describe('logging', () => {
  it('writes only method, status and size, never a box name or content', async () => {
    const lines: string[] = [];
    await withRelay({ limits: {}, log: (l) => lines.push(l) }, async (r) => {
      await post(r, 'my-private-box', [{ code: 'CONTENT-MARKER-123' }]);
      await fetch(`${r.url}/box/my-private-box`);
      await fetch(`${r.url}/health`);
      await post(r, 'my-private-box', [{ code: 'CONTENT-MARKER-123', pad: 'x'.repeat(300 * 1024) }]).catch(() => undefined);
    });
    expect(lines.length).toBeGreaterThanOrEqual(3);
    for (const l of lines) {
      expect(l).toMatch(/^(GET|POST) \d{3} [1-9]\d*$/); // the size is the size of the answer, never 0
    }
    const all = lines.join('\n');
    expect(all).not.toContain('my-private-box');
    expect(all).not.toContain('CONTENT-MARKER-123');
  });
});
