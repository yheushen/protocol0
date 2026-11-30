// The pages the checks visit: every .html file in sites/dist/, with its address on the local server.
import { readdirSync, statSync, existsSync, readFileSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SITES = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const REPO = join(SITES, '..');
export const DIST = join(SITES, 'dist');
export const config = JSON.parse(readFileSync(join(SITES, 'config.json'), 'utf8'));
export const FOLDERS = { pubstad: 'pubstad.com', protocol0: 'protocol0.org' } as const;
// SITES_PORT moves both servers (pubstad.com on it, protocol0.org on the next port), so a second copy can test its own
// build while another server runs on 4301 and 4302. The default stays 4301.
const BASE = Number(process.env.SITES_PORT || 4301);
export const PORTS: Record<string, number> = { 'pubstad.com': BASE, 'protocol0.org': BASE + 1 };
export const WIDTHS = [1440, 1280, 1024, 768, 390, 320];

export interface SitePage {
  /** 'pubstad.com' or 'protocol0.org' */
  folder: string;
  /** The address on the site, for example '/docs/teams/' or '/404.html'. */
  path: string;
  /** The file in dist. */
  file: string;
  /** The full local address. */
  url: string;
  /** A short name for test titles and screenshot files. */
  name: string;
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const n of readdirSync(dir).sort()) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if (n.endsWith('.html')) out.push(p);
  }
  return out;
}

export function sitePages(): SitePage[] {
  if (!existsSync(DIST)) throw new Error('sites/dist/ does not exist. Run the build first: pnpm --dir sites --ignore-workspace run build');
  const out: SitePage[] = [];
  for (const folder of Object.values(FOLDERS)) {
    const root = join(DIST, folder);
    for (const file of walk(root)) {
      let path = '/' + relative(root, file).split('\\').join('/');
      if (path.endsWith('/index.html')) path = path.slice(0, -'index.html'.length);
      const name = (folder.split('.')[0] + (path === '/' ? '-home' : path.replace(/\.html$/, '').replace(/[^a-z0-9]+/gi, '-').replace(/-$/, ''))).replace(/--+/g, '-');
      out.push({ folder, path, file, url: `http://127.0.0.1:${PORTS[folder]}${path}`, name });
    }
  }
  return out;
}

/** Resolves an address of a site to its file in dist, or null. */
export function fileFor(folder: string, path: string): string | null {
  const clean = decodeURIComponent(path.split('#')[0].split('?')[0]);
  const p = join(DIST, folder, clean);
  if (existsSync(p) && statSync(p).isFile()) return p;
  const idx = join(p, 'index.html');
  if (existsSync(idx)) return idx;
  return null;
}
