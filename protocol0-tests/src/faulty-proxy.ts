// A proxy in front of a real relay, used only by attack test 9.
// It can go silent, or drop every second entry it passes.
import http from 'node:http';
import type { AddressInfo } from 'node:net';

export type ProxyMode = 'pass' | 'silent' | 'drop-every-second';

export interface FaultyProxy {
  url: string;
  mode: ProxyMode;
  close(): Promise<void>;
}

export async function startFaultyProxy(target: string): Promise<FaultyProxy> {
  const state: FaultyProxy = { url: '', mode: 'pass', close: async () => {} };
  const hanging = new Set<http.ServerResponse>();
  const server = http.createServer(async (req, res) => {
    if (state.mode === 'silent') {
      hanging.add(res); // never answer
      return;
    }
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const r = await fetch(target + (req.url ?? '/'), {
      method: req.method,
      headers: { 'content-type': 'application/json' },
      body: req.method === 'GET' ? undefined : Buffer.concat(chunks),
    });
    let text = await r.text();
    if (state.mode === 'drop-every-second' && req.method === 'GET') {
      try {
        const body = JSON.parse(text) as { items?: unknown[] };
        if (Array.isArray(body.items)) body.items = body.items.filter((_, i) => i % 2 === 0);
        text = JSON.stringify(body);
      } catch {
        // not a list, pass it on
      }
    }
    res.writeHead(r.status, { 'content-type': 'application/json' });
    res.end(text);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = (server.address() as AddressInfo).port;
  state.url = `http://127.0.0.1:${port}`;
  state.close = async () => {
    for (const r of hanging) r.destroy();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  };
  return state;
}
