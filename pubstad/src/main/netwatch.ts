// D2: under pnpm check:quiet only, every request of the main process is written to a file so the
// check can prove the app talks to nothing but the relays of its open groups.
// It does nothing unless PUBSTAD_NETWATCH names a file. With no value this file changes nothing.
//
// What it records, as 1 line of JSON per request: { t, process, via, url | host + port }
//   process "main":   fetch, http.request and http.get, https.request and https.get,
//                     net.Socket connections (every TCP and TLS connection goes through this one),
//                     and the net module of Electron (net.request, net.fetch).
//   process "window": every request of the window, seen by the webRequest of its session. A request
//                     that the app blocks is still written down, with blocked: true.
// It never records what a request carries, only where it goes.
import { appendFileSync } from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import { app, net as electronNet, session } from 'electron';

const file = process.env.PUBSTAD_NETWATCH;

function install(out: string): void {
  const write = (line: Record<string, unknown>): void => {
    try {
      appendFileSync(out, JSON.stringify({ t: Date.now(), ...line }) + '\n');
    } catch {
      // the check reads the file; a failure to write must never change how the app runs
    }
  };

  // ----- fetch (Node's own, which HttpRelay uses)
  const realFetch = globalThis.fetch;
  globalThis.fetch = ((input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : (input as Request).url;
    write({ process: 'main', via: 'fetch', url });
    return realFetch(input, init);
  }) as typeof fetch;

  // ----- http and https
  for (const [name, mod] of [['http', http], ['https', https]] as const) {
    const m = mod as unknown as Record<string, (...a: unknown[]) => unknown>;
    for (const fn of ['request', 'get'] as const) {
      const real = m[fn];
      m[fn] = (...args: unknown[]) => {
        const [a, b] = args;
        let url: string | undefined;
        let host: string | undefined;
        let port: unknown;
        if (typeof a === 'string') url = a;
        else if (a instanceof URL) url = a.href;
        else if (a && typeof a === 'object') {
          const o = a as { host?: string; hostname?: string; port?: unknown; protocol?: string; path?: string };
          host = o.hostname ?? o.host;
          port = o.port;
        }
        if (!url && !host && b && typeof b === 'object') {
          const o = b as { host?: string; hostname?: string; port?: unknown };
          host = o.hostname ?? o.host;
          port = o.port;
        }
        write({ process: 'main', via: `${name}.${fn}`, ...(url ? { url } : { host: host ?? 'localhost', port: port ?? (name === 'https' ? 443 : 80) }) });
        return real.apply(mod, args);
      };
    }
  }

  // ----- every TCP connection (net.connect, tls.connect, the sockets of fetch and http all end here)
  const realConnect = net.Socket.prototype.connect as (this: net.Socket, ...a: unknown[]) => net.Socket;
  net.Socket.prototype.connect = function (this: net.Socket, ...args: unknown[]): net.Socket {
    let a = args[0];
    // connect([options, cb]) arrives as an array when called by net.connect
    if (Array.isArray(a)) a = a[0];
    let host: string | undefined;
    let port: unknown;
    if (typeof a === 'number' || (typeof a === 'string' && /^\d+$/.test(a))) {
      port = Number(a);
      host = typeof args[1] === 'string' ? args[1] : 'localhost';
    } else if (a && typeof a === 'object') {
      const o = a as { host?: string; port?: unknown; path?: string };
      if (o.path === undefined || o.port !== undefined) {
        host = o.host ?? 'localhost';
        port = o.port;
      }
    }
    // a path is a local pipe, not an address on a network
    if (host !== undefined) write({ process: 'main', via: 'net', host, port });
    return realConnect.apply(this, args);
  };

  // ----- the net module of Electron
  try {
    const en = electronNet as unknown as Record<string, (...a: unknown[]) => unknown>;
    for (const fn of ['request', 'fetch'] as const) {
      const real = en[fn];
      if (typeof real !== 'function') continue;
      en[fn] = (...args: unknown[]) => {
        const a = args[0];
        const url = typeof a === 'string' ? a : a instanceof URL ? a.href : (a as { url?: string } | undefined)?.url;
        write({ process: 'main', via: `electron.net.${fn}`, url: url ?? 'unknown' });
        return real.apply(electronNet, args);
      };
    }
  } catch {
    // Electron may not let this object change; the Socket watch above still sees the connection
  }

  // ----- the window: every request of its session. main.ts sets its own onBeforeRequest, and Electron keeps only
  // 1 listener per event, so this wraps the setter and writes down each request before the app's own listener runs.
  app.whenReady().then(() => {
    const wr = session.defaultSession.webRequest;
    const realOn = wr.onBeforeRequest.bind(wr) as (...a: unknown[]) => void;
    const watch = (details: { url: string; resourceType?: string }): void => write({ process: 'window', via: 'webRequest', url: details.url, type: details.resourceType });
    (wr as unknown as { onBeforeRequest: (...a: unknown[]) => void }).onBeforeRequest = (...args: unknown[]) => {
      const listener = args[args.length - 1];
      if (typeof listener !== 'function') return realOn(...args);
      return realOn(...args.slice(0, -1), (details: { url: string }, cb: (r: { cancel?: boolean }) => void) => {
        watch(details);
        return (listener as (d: unknown, c: unknown) => void)(details, (r: { cancel?: boolean }) => {
          if (r?.cancel) write({ process: 'window', via: 'webRequest', url: details.url, blocked: true });
          cb(r);
        });
      });
    };
    // main.ts sets its listener in its own whenReady callback, which runs after this one
  });
}

if (file) install(file);

export {};
