// Check 8. Nothing from another site: a page loads no file from another address.
// Check 9. Words: the visible text of every page has no em dash, no en dash, and none of the words
// "just", "simply", "actually" or "honest", and not the name of the AI model (AI below).
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { sitePages } from './lib/pages.ts';

/** The name of an AI model that no page may hold, written in 2 parts so this file holds no copy of it. */
const AI = 'Cla' + 'ude';

const pages = sitePages();

for (const p of pages) {
  test(`nothing loads from another site on ${p.name}`, async ({ page }) => {
    const origin = new URL(p.url).origin;
    const outside: string[] = [];
    page.on('request', (r) => {
      const u = r.url();
      if (!u.startsWith(origin + '/') && !u.startsWith('data:')) outside.push(u);
    });
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(p.url, { waitUntil: 'networkidle' });
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForLoadState('networkidle');
    }
    // The HTML itself names no file of another address (scripts, styles, images, fonts, frames).
    const html = readFileSync(p.file, 'utf8');
    for (const m of html.matchAll(/<(script|link|img|iframe|source|video|audio|embed|object)\b[^>]*>/g)) {
      const tag = m[0];
      if (/^<link\b/.test(tag) && /rel="canonical"/.test(tag)) continue;
      const src = tag.match(/\s(?:src|href|srcset|data)="([^"]+)"/)?.[1];
      if (src && /^(https?:)?\/\//.test(src)) outside.push(`${m[1]} in the HTML: ${src}`);
    }
    for (const m of html.matchAll(/url\(\s*['"]?((?:https?:)?\/\/[^'")]+)/g)) outside.push(`url() in the HTML: ${m[1]}`);
    expect(outside, outside.join('\n')).toEqual([]);
  });

  test(`the words follow the rules on ${p.name}`, async ({ page }) => {
    const problems: string[] = [];
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(p.url);
      const text = await page.evaluate(() => document.body.innerText);
      for (const [name, re] of [
        ['an em dash', /\u2014/g],
        ['an en dash', /\u2013/g],
        ['"just"', /\bjust\b/gi],
        ['"simply"', /\bsimply\b/gi],
        ['"actually"', /\bactually\b/gi],
        ['"honest"', /\bhonest/gi],
        [`"${AI}"`, new RegExp(AI, 'gi')],
      ] as [string, RegExp][]) {
        for (const m of text.matchAll(re)) {
          const at = m.index ?? 0;
          problems.push(`${width}: ${name} in "${text.slice(Math.max(0, at - 40), at + 40).replace(/\s+/g, ' ')}"`);
        }
      }
    }
    // The file itself, hidden parts included, never holds the name of the AI model.
    if (new RegExp(AI, 'i').test(readFileSync(p.file, 'utf8'))) problems.push('the HTML file holds the name of the AI model');
    expect([...new Set(problems)], problems.join('\n')).toEqual([]);
  });
}
