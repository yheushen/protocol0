// The build: renders every page of src/pages/ into dist/pubstad.com/ and dist/protocol0.org/.
import { readdirSync, statSync, readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Page, SiteId } from './lib/types.ts';
import { SITES, placeholders } from './lib/html.ts';
import { renderPage } from './lib/layout.ts';
import { rules } from './lib/protocol.ts';
import { renderImages } from './lib/images.ts';

// SITES_DIST lets a second build write into its own folder; SITES_ONLY loads only the page files whose path holds 1 of its words.
export const DIST = process.env.SITES_DIST ? join(SITES, process.env.SITES_DIST) : join(SITES, 'dist');
const ONLY = (process.env.SITES_ONLY ?? '').split(',').map((s) => s.trim()).filter(Boolean);
export const FOLDER: Record<SiteId, string> = { pubstad: 'pubstad.com', protocol0: 'protocol0.org' };

const FONTS = [
  ['source-sans-3', 'source-sans-3-latin-400-normal.woff2'],
  ['source-sans-3', 'source-sans-3-latin-600-normal.woff2'],
  ['source-sans-3', 'source-sans-3-latin-700-normal.woff2'],
  ['source-code-pro', 'source-code-pro-latin-400-normal.woff2'],
  ['source-code-pro', 'source-code-pro-latin-500-normal.woff2'],
];

/** The 2 logos of the cases, served at /assets/logos/ on both sites. */
const LOGOS = ['reddit-logo.png', 'yahoo-logo.png'];

/** The name of an AI model that no published file may hold, written in 2 parts so this file holds no copy of it. */
const AI_NAME = new RegExp('cla' + 'ude', 'i');

function walk(dir: string, ext: RegExp): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p, ext));
    else if (ext.test(name)) out.push(p);
  }
  return out;
}

async function loadPages(): Promise<Page[]> {
  const pages: Page[] = [];
  for (const file of walk(join(SITES, 'src', 'pages'), /\.ts$/)) {
    if (ONLY.length && !ONLY.some((w) => relative(SITES, file).includes(w))) continue;
    const mod = await import(pathToFileURL(file).href);
    if (!mod.default) throw new Error(`${relative(SITES, file)} has no default export`);
    const list: Page[] = Array.isArray(mod.default) ? mod.default : [mod.default];
    pages.push(...list);
  }
  return pages;
}

function outFile(page: Page): string {
  const rel = page.path.endsWith('/') ? page.path + 'index.html' : page.path;
  return join(DIST, FOLDER[page.site], rel);
}

export async function build(): Promise<void> {
  rules(); // fails the build when version.ts and the display names disagree
  rmSync(DIST, { recursive: true, force: true });
  const base = readFileSync(join(SITES, 'src', 'css', 'base.css'), 'utf8');
  const wrap = readFileSync(join(SITES, 'checks', 'wrap.css'), 'utf8');
  for (const site of Object.values(FOLDER)) {
    const assets = join(DIST, site, 'assets');
    mkdirSync(join(assets, 'fonts'), { recursive: true });
    for (const [pkg, file] of FONTS) copyFileSync(join(SITES, 'node_modules', '@fontsource', pkg, 'files', file), join(assets, 'fonts', file));
    writeFileSync(join(assets, 'site.css'), base + '\n' + wrap);
    // The 2 logos of the cases, copied as they are (no fetch, no change of colour) from sites/src/logos/.
    mkdirSync(join(assets, 'logos'), { recursive: true });
    for (const file of LOGOS) copyFileSync(join(SITES, 'src', 'logos', file), join(assets, 'logos', file));
  }

  const pages = await loadPages();
  const seen = new Set<string>();
  for (const page of pages) {
    const key = page.site + page.path;
    if (seen.has(key)) throw new Error(`2 pages use the address ${key}`);
    seen.add(key);
    const css = (page.css ?? []).map((f) => readFileSync(join(SITES, 'src', 'css', 'pages', f), 'utf8')).join('\n');
    const html = renderPage(page, css);
    const file = outFile(page);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html);
  }
  for (const site of ['pubstad', 'protocol0'] as SiteId[]) {
    if (!ONLY.length && !seen.has(site + '/')) throw new Error(`${FOLDER[site]} has no home page`);
  }

  await renderImages(DIST);

  // A last guard: no file the sites publish holds the name of the AI model, an em dash or an en dash.
  for (const file of walk(DIST, /\.(html|css|txt|svg|xml|json)$/)) {
    const text = readFileSync(file, 'utf8');
    if (AI_NAME.test(text)) throw new Error(`${relative(SITES, file)} holds the name of the AI model`);
    if (/[\u2013\u2014]/.test(text)) throw new Error(`${relative(SITES, file)} holds an em dash or an en dash`);
  }

  const count = (s: SiteId) => pages.filter((p) => p.site === s).length;
  console.log(`Built ${count('pubstad')} pages of pubstad.com and ${count('protocol0')} pages of protocol0.org into sites/dist/.`);
  const keys = [...new Set(placeholders.map((p) => p.key))].sort();
  if (keys.length) {
    console.log(`Placeholders that wait for a value in sites/config.json (${keys.length}):`);
    for (const k of keys) {
      const n = placeholders.filter((p) => p.key === k).length;
      console.log(`  ${k}: ${n} link${n === 1 ? '' : 's'}, for example "${placeholders.find((p) => p.key === k)!.text}"`);
    }
  } else {
    console.log('No link waits for a value in sites/config.json. A quiet label or a mail link stands where a value is still empty.');
  }
}
