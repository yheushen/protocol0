// E2: "Check for updates" reads the latest release from UPDATE_ADDRESS, only when the user clicks.
//
// The address answers with 1 small JSON file:  { "version": "0.2.0", "url": "https://..." }
//   version  the latest release, as numbers with dots (a "-beta" ending is allowed)
//   url      where the person gets it (an address to open by hand)
// This code compares that version with the version of the app and says whether a newer one exists.
// It never downloads, never installs and never opens the url. Nothing is sent but the request itself.
import type { UpdateCheck } from '../shared/api';
import { UPDATE_ADDRESS } from '../shared/config';
import { words } from '../words/en';
import pkg from '../../package.json';

/** The version of this app, from package.json (the same number that the installer carries). */
export const APP_VERSION: string = pkg.version;

const PARTS = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/;

/** 1 when a is newer than b, -1 when older, 0 when equal, null when either is not a version. */
export function compareVersions(a: string, b: string): number | null {
  const x = PARTS.exec(a.trim());
  const y = PARTS.exec(b.trim());
  if (!x || !y) return null;
  for (let i = 1; i <= 3; i++) {
    const d = Number(x[i]) - Number(y[i]);
    if (d !== 0) return d > 0 ? 1 : -1;
  }
  // 0.2.0-beta comes before 0.2.0
  if (x[4] && !y[4]) return -1;
  if (!x[4] && y[4]) return 1;
  if (x[4] && y[4] && x[4] !== y[4]) return x[4] > y[4] ? 1 : -1;
  return 0;
}

const LOOPBACK = new Set(['127.0.0.1', 'localhost', '[::1]']);

/** An address is safe when it is https, or a loopback address on this computer (for tests). */
function safeAddress(address: string): boolean {
  try {
    const u = new URL(address);
    return u.protocol === 'https:' || (u.protocol === 'http:' && LOOPBACK.has(u.hostname));
  } catch {
    return false;
  }
}

/** The url of the release must be an address that a person can open: http or https. */
function openableUrl(url: unknown): url is string {
  if (typeof url !== 'string' || url.length > 2000) return false;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Reads the latest release. `address` is UPDATE_ADDRESS in the app; a test passes its own.
 * With no address nothing goes out at all.
 */
export async function checkUpdates(address: string = UPDATE_ADDRESS, current: string = APP_VERSION, timeoutMs = 5000): Promise<UpdateCheck> {
  const fail = (message: string): UpdateCheck => ({ ok: false, current, message });
  if (!address) return fail(words.updates.noAddress);
  if (!safeAddress(address)) return fail(words.updates.unsafe);
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const r = await fetch(address, { signal: ctl.signal, headers: { accept: 'application/json' }, redirect: 'error' }); // a redirect could lead to an address that was never checked
    if (!r.ok) return fail(words.updates.failed);
    const text = await r.text();
    if (text.length > 10_000) return fail(words.updates.unreadable);
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      return fail(words.updates.unreadable);
    }
    const o = data as { version?: unknown; url?: unknown };
    if (!o || typeof o !== 'object' || typeof o.version !== 'string' || !openableUrl(o.url)) return fail(words.updates.unreadable);
    const cmp = compareVersions(o.version, current);
    if (cmp === null) return fail(words.updates.unreadable);
    const latest = o.version.trim().replace(/^v/, '');
    return cmp > 0
      ? { ok: true, current, latest, newer: true, url: o.url, message: words.updates.newer(latest, current) }
      : { ok: true, current, latest, newer: false, message: words.updates.upToDate(current) };
  } catch {
    return fail(words.updates.failed);
  } finally {
    clearTimeout(timer);
  }
}
