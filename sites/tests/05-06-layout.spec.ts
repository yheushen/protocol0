// Check 5. No lone last word: checks/lone-words.js returns nothing at 1440, 1280, 1024, 768 and 390.
// Check 6. No spill: checks/spills.js returns nothing at the same widths, and no page scrolls sideways.
// The width 320 is in the list too (WIDTHS in tests/lib/pages.ts). The same test also fails when a word of a title
// (h1 to h6 and the big titles) is split across 2 lines.
// Both checks also run a wider copy (tests/lib/wide.mjs) that reads p, li, headings, links and buttons too.
import { test, expect } from '@playwright/test';
import { sitePages, WIDTHS } from './lib/pages.ts';
import { findLoneWords } from '../checks/lone-words.js';
import { findSpills } from '../checks/spills.js';
import { findLoneWordsWide, findSpillsWide, scrollsSideways, findSplitTitleWords } from './lib/wide.mjs';

for (const p of sitePages()) {
  test(`no lone word and no spill on ${p.name}`, async ({ page }) => {
    const problems: string[] = [];
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(p.url);
      await page.evaluate(() => document.fonts.ready);
      for (const t of await page.evaluate(findLoneWords)) problems.push(`${width}: lone word (reference check): ${t}`);
      for (const t of await page.evaluate(findLoneWordsWide)) problems.push(`${width}: lone word (wider check): ${t}`);
      for (const t of await page.evaluate(findSpills)) problems.push(`${width}: spill (reference check): ${t}`);
      for (const t of await page.evaluate(findSpillsWide)) problems.push(`${width}: spill (wider check): ${t}`);
      for (const t of await page.evaluate(findSplitTitleWords)) problems.push(`${width}: a word of a title is split across 2 lines: ${t}`);
      if (await page.evaluate(scrollsSideways)) problems.push(`${width}: the page scrolls sideways`);
    }
    expect(problems, problems.join('\n')).toEqual([]);
  });
}
