import { it, expect } from 'vitest';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startRelay } from '../src/index.js';

it('the relay keeps items per box and gives them back from a cursor', async () => {
  const r = await startRelay({ port: 0 });
  try {
    await fetch(`${r.url}/box/abc`, { method: 'POST', body: JSON.stringify({ items: [{ code: '1' }, { code: '2' }, { code: '1' }] }) });
    const all = await (await fetch(`${r.url}/box/abc?since=0`)).json();
    expect(all.items).toEqual([{ code: '1' }, { code: '2' }]);
    expect(all.next).toBe(2);
    const rest = await (await fetch(`${r.url}/box/abc?since=1`)).json();
    expect(rest.items).toEqual([{ code: '2' }]);
    expect((await (await fetch(`${r.url}/box/other`)).json()).items).toEqual([]);
    expect((await fetch(`${r.url}/box/bad%20box`)).status).toBe(404);
  } finally {
    await r.close();
  }
});

it('the relay keeps items after a restart when given a folder', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'relay-'));
  const a = await startRelay({ port: 0, dir });
  await fetch(`${a.url}/box/abc`, { method: 'POST', body: JSON.stringify({ items: [{ code: 'x' }] }) });
  await a.close();
  const b = await startRelay({ port: 0, dir });
  try {
    expect((await (await fetch(`${b.url}/box/abc`)).json()).items).toEqual([{ code: 'x' }]);
  } finally {
    await b.close();
  }
});
