// A quick look while building a page. It does not replace the tests.
// Usage (after a build):  node tools/look.mjs pubstad / /download/
//                         node tools/look.mjs protocol0 /docs/ /tests/
// For each page it runs the lone-word and spill checks at 1440, 1280, 1024, 768 and 390,
// checks that the page does not scroll sideways, and saves screenshots at 1440 and 390 in sites/.look/.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, PORTS } from '../serve.mjs';
import { findLoneWords } from '../checks/lone-words.js';
import { findSpills } from '../checks/spills.js';
import { findLoneWordsWide, findSpillsWide, scrollsSideways } from '../tests/lib/wide.mjs';

const [site, ...paths] = process.argv.slice(2);
const port = site === 'pubstad' ? PORTS['pubstad.com'] : PORTS['protocol0.org'];
const out = join(fileURLToPath(new URL('..', import.meta.url)), '.look', process.env.SITES_DIST ? process.env.SITES_DIST.replace(/[^a-z0-9]+/gi, '-') : 'main');
mkdirSync(out, { recursive: true });
const servers = serve();
const browser = await chromium.launch();
let problems = 0;
for (const path of paths) {
  for (const width of [1440, 1280, 1024, 768, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(`http://127.0.0.1:${port}${path}`);
    await page.evaluate(() => document.fonts.ready);
    const found = [
      ...(await page.evaluate(findLoneWords)).map((t) => 'lone word: ' + t),
      ...(await page.evaluate(findLoneWordsWide)).map((t) => 'lone word: ' + t),
      ...(await page.evaluate(findSpills)).map((t) => 'spill: ' + t),
      ...(await page.evaluate(findSpillsWide)).map((t) => 'spill: ' + t),
    ];
    if (await page.evaluate(scrollsSideways)) found.push('the page scrolls sideways');
    for (const f of [...new Set(found)]) console.log(`${site}${path} at ${width}: ${f}`);
    problems += found.length;
    if (width === 1440 || width === 390) {
      const name = `${site}${path}`.replace(/[^a-z0-9]+/gi, '-').replace(/-$/, '') + `-${width}.png`;
      await page.screenshot({ path: join(out, name), fullPage: true });
    }
    await page.close();
  }
}
await browser.close();
for (const s of servers) s.close();
console.log(problems ? `${problems} problem(s) found.` : 'No problems found.');
console.log(`Screenshots are in ${out}`);
