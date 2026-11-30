// Renders the favicons and the social preview images with Playwright, with the fonts loaded,
// so the letters of the marks never fall back to another font.
import { chromium } from '@playwright/test';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { SiteId } from './types.ts';
import { SITES, mark, esc } from './html.ts';
import { layout as P } from '../words/pubstad.ts';
import { layout as Z } from '../words/protocol0.ts';

const font = (pkg: string, file: string) => pathToFileURL(join(SITES, 'node_modules', '@fontsource', pkg, 'files', file)).href;

const FACES = `
@font-face { font-family: 'Source Sans 3'; font-weight: 400; src: url(${font('source-sans-3', 'source-sans-3-latin-400-normal.woff2')}); }
@font-face { font-family: 'Source Sans 3'; font-weight: 700; src: url(${font('source-sans-3', 'source-sans-3-latin-700-normal.woff2')}); }
@font-face { font-family: 'Source Code Pro'; font-weight: 500; src: url(${font('source-code-pro', 'source-code-pro-latin-500-normal.woff2')}); }
body { margin: 0; }`;

function socialHtml(site: SiteId): string {
  const w = site === 'pubstad' ? P : Z;
  const nameFont = site === 'pubstad' ? "font-family:'Source Sans 3';font-weight:700" : "font-family:'Source Code Pro';font-weight:500";
  return `<!doctype html><html><head><style>${FACES}</style></head><body>
<div style="width:1200px;height:630px;box-sizing:border-box;padding:96px 110px;background:#ffffff;color:#31333f;border-bottom:16px solid #1b32d1;display:flex;flex-direction:column;justify-content:center;gap:40px">
<div style="display:flex;align-items:center;gap:28px">${mark(site, 112)}<span style="${nameFont};font-size:88px">${esc(w.socialTitle)}</span></div>
<div style="font-family:'Source Sans 3';font-size:52px;color:#5a5d6a">${esc(w.socialLine)}</div>
</div></body></html>`;
}

function iconHtml(site: SiteId, size: number, pad: number): string {
  return `<!doctype html><html><head><style>${FACES}</style></head><body><div style="width:${size}px;height:${size}px;box-sizing:border-box;padding:${pad}px;background:#ffffff">${mark(site, size - pad * 2)}</div></body></html>`;
}

/** Writes favicon-32.png, apple-touch-icon.png and social.png into each site's assets folder. */
export async function renderImages(dist: string): Promise<void> {
  const browser = await chromium.launch();
  try {
    for (const site of ['pubstad', 'protocol0'] as SiteId[]) {
      const assets = join(dist, site === 'pubstad' ? 'pubstad.com' : 'protocol0.org', 'assets');
      const jobs: [string, string, number, number][] = [
        ['social.png', socialHtml(site), 1200, 630],
        ['favicon-32.png', iconHtml(site, 32, site === 'pubstad' ? 2 : 0), 32, 32],
        ['apple-touch-icon.png', iconHtml(site, 180, 20), 180, 180],
      ];
      for (const [name, html, w, h] of jobs) {
        const page = await browser.newPage({ viewport: { width: w, height: h } });
        await page.setContent(html, { waitUntil: 'load' });
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: join(assets, name), clip: { x: 0, y: 0, width: w, height: h } });
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
}
