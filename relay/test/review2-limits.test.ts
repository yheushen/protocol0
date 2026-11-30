// Review 2: the limits of the production relay, tried by a stranger who holds no key.
// 1. A stranger who knows the box name of a group (the record id) fills that box with junk in 1
//    request. The relay keeps junk for good, so every honest member's write after that is refused.
// 2. With a proxy header turned on, a stranger writes a new address into the header on each request,
//    and the limit of writes per address never applies.
// What must hold: a stranger cannot shut a group out of its relay, and the per address limit counts
// the real sender.
import { it, expect } from 'vitest';
import { startRelay, type RunningRelay } from '../src/index.js';

const post = (r: RunningRelay, box: string, items: unknown[], headers: Record<string, string> = {}) =>
  fetch(`${r.url}/box/${box}`, { method: 'POST', headers, body: JSON.stringify({ items }) });

it('Review 2 relay 1: a stranger cannot fill the box of a group so that members can no longer write', async () => {
  const r = await startRelay({ port: 0, limits: {} });
  try {
    const box = 'a'.repeat(64); // a record id is a 64 letter code
    // The group writes a little.
    expect((await post(r, box, [{ code: 'real-1', entry: { v: 1 } }])).status).toBe(200);
    // The stranger reads how many items the box holds (anyone may read a box), then sends exactly as many tiny
    // junk items as the box still takes (the limit is 20,000 items), in 1 request of about 300 KB.
    const held = ((await (await fetch(`${r.url}/box/${box}`)).json()) as { next: number }).next;
    const junk = Array.from({ length: 20_000 - held }, (_, i) => ({ j: i }));
    expect((await post(r, box, junk)).status, 'the junk was stored').toBe(200);
    // An honest member writes the next entry of the group.
    const honest = await post(r, box, [{ code: 'real-2', entry: { v: 1 } }]);
    expect.soft(honest.status, 'the honest write after the junk').toBe(200);
  } finally {
    await r.close();
  }
}, 60_000);

it('Review 2 relay 2: the per address limit cannot be skipped by writing a new address in the proxy header', async () => {
  const r = await startRelay({ port: 0, limits: { trustProxyHeader: 'x-forwarded-for' } });
  try {
    let refused = 0;
    // 1 sender, 130 writes in the same minute (the limit is 120 per address). The proxy in front adds the real
    // address at the end of the header, as proxies do; the sender wrote a made up address at the start.
    for (let i = 0; i < 130; i++) {
      const res = await post(r, 'box' + (i % 3), [{ n: i }], { 'x-forwarded-for': `10.9.${i >> 8}.${i & 255}, 203.0.113.7` });
      if (res.status === 429) refused++;
    }
    expect.soft(refused, 'writes refused for the 1 real sender 203.0.113.7').toBeGreaterThan(0);
  } finally {
    await r.close();
  }
}, 60_000);
