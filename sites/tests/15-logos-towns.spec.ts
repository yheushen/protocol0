// Check 15. The 2 logos, the Yahoo dates and the town blocks of the 2 sites.
// - Decision 1: each case shows the logo of its platform in colour. On pubstad.com, laptop, the logo takes the place of the
//   name in the head of the card (Reddit 26px tall, Yahoo 22px followed by "Groups" in the site's own type, 19px and bold),
//   with the dates at the right. On pubstad.com, phone, and in part 1 of protocol0.org, the logo stands before the dates,
//   about 20px tall. Since the decision of 1 December 2026 (run 9, fix 3) it takes the place of the name there too, as on
//   the laptop: the Reddit logo alone, the Yahoo logo followed by "Groups", then the dates. Each logo loads from the
//   site's own files (the bytes of the files in sites/checks/logos, so the colours are unchanged), has its alt text, and
//   does not spill or overlap.
// - Decision 2: the Yahoo case shows "October 2019 to January 2020" and its 2 new sentences on both sites.
// - Decision 3: every town block (data-town with data-signatures) on both sites keeps the canvas rule: the rows before the
//   last row are equal, and the last row is never longer and never 1 square alone. The rule is the app's own function,
//   canvasFault in pubstad/src/parts/canvas.ts. Hill End and Northgate are 7 wide, the other towns 8 wide, as in the app.
import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { PORTS, SITES, WIDTHS, sitePages } from './lib/pages.ts';
import { canvasFault } from '../../pubstad/src/parts/canvas.ts';

const SITES_HOME = [
  { site: 'pubstad.com', url: `http://127.0.0.1:${PORTS['pubstad.com']}/` },
  { site: 'protocol0.org', url: `http://127.0.0.1:${PORTS['protocol0.org']}/` },
];
const sha = (b: Buffer) => createHash('sha256').update(b).digest('hex');
const REFERENCE = join(SITES, 'checks', 'logos');
const LOGOS = [
  { alt: 'Reddit', path: '/assets/logos/reddit-logo.png', file: 'reddit-logo.png', w: 343, h: 96 },
  { alt: 'Yahoo', path: '/assets/logos/yahoo-logo.png', file: 'yahoo-logo.png', w: 344, h: 96 },
];

/** The height of each logo, in px: decision 1. */
function heights(site: string, width: number): Record<string, number> {
  if (site === 'pubstad.com' && width >= 720) return { Reddit: 26, Yahoo: 22 };
  return { Reddit: 20, Yahoo: 20 };
}

/** What the page shows of each logo that is visible: where it loads from, its size, and the boxes around it. */
async function readLogos(page: Page) {
  return page.evaluate(() => {
    const box = (r: DOMRect) => ({ left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height });
    const hit = (a: DOMRect, b: DOMRect) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
    return [...document.querySelectorAll('img[data-case-logo]')]
      .filter((i) => i.checkVisibility())
      .map((el) => {
        const img = el as HTMLImageElement;
        const r = img.getBoundingClientRect();
        // The card, the head or the item that holds the logo: the logo must stay inside it.
        const holder = img.closest('.case-head, .case-body, li') as HTMLElement;
        const line = img.parentElement as HTMLElement;
        // Every piece of visible text in the line of the logo, measured as text, so an overlap with the logo shows.
        const texts: { text: string; rects: ReturnType<typeof box>[] }[] = [];
        const walker = document.createTreeWalker(line.closest('.case-head') ?? line, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          if (!n.textContent!.trim() || !n.parentElement!.checkVisibility()) continue;
          const range = document.createRange();
          range.selectNodeContents(n);
          texts.push({ text: n.textContent!.replace(/\s+/g, ' ').trim(), rects: [...range.getClientRects()].map(box) });
        }
        const overlaps = texts.filter((t) => t.rects.some((tr) => hit(r, new DOMRect(tr.left, tr.top, tr.width, tr.height)))).map((t) => t.text);
        const doc = document.documentElement;
        return {
          alt: img.getAttribute('alt'),
          src: img.currentSrc,
          origin: location.origin,
          loaded: img.complete && img.naturalWidth > 0,
          natural: [img.naturalWidth, img.naturalHeight],
          box: box(r),
          holder: box(holder.getBoundingClientRect()),
          holderClass: holder.className || holder.tagName,
          texts,
          overlaps,
          pageWider: doc.scrollWidth > window.innerWidth,
          // The words after the logo in its own line, and the head of the card around it.
          after: (line.textContent ?? '').replace(/\s+/g, ' ').trim(),
          lineClass: line.className,
          head: (() => {
            const h = img.closest('.case-head') as HTMLElement | null;
            if (!h) return null;
            const when = h.querySelector('.case-when') as HTMLElement;
            const word = h.querySelector('.case-logo-word') as HTMLElement | null;
            const cs = word ? getComputedStyle(word) : null;
            const pad = parseFloat(getComputedStyle(h).paddingRight);
            return {
              when: box(when.getBoundingClientRect()),
              whenText: when.textContent!.replace(/\s+/g, ' ').trim(),
              right: h.getBoundingClientRect().right - pad,
              word: word ? { text: word.textContent!.trim(), box: box(word.getBoundingClientRect()), size: cs!.fontSize, weight: cs!.fontWeight, family: cs!.fontFamily } : null,
              bodyFamily: getComputedStyle(document.body).fontFamily,
            };
          })(),
        };
      });
  });
}

for (const { site, url } of SITES_HOME) {
  for (const width of [1440, 390]) {
    test(`${site} shows the logos of Reddit and Yahoo from its own files, at their size and with their alt text, at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => [...document.images].every((i) => i.complete));
      const logos = await readLogos(page);
      expect(logos.map((l) => l.alt), 'the logos that show, in the order of the cases').toEqual(['Reddit', 'Yahoo']);
      const size = heights(site, width);
      for (const [k, l] of logos.entries()) {
        const want = LOGOS[k];
        // It loads from the site's own files, and it is the file of the reference folder, byte for byte.
        expect(new URL(l.src).origin, `${l.alt}: the logo loads from ${site} itself`).toBe(l.origin);
        expect(new URL(l.src).pathname).toBe(want.path);
        expect(l.loaded, `${l.alt}: the image loaded`).toBe(true);
        expect(l.natural).toEqual([want.w, want.h]);
        const res = await page.request.get(l.src);
        expect(res.status()).toBe(200);
        expect(res.headers()['content-type']).toContain('image/png');
        expect(sha(await res.body()), `${l.alt}: the served file is the reference file, so its colours are unchanged`).toBe(sha(readFileSync(join(REFERENCE, want.file))));
        // Its size: the height of decision 1, and the width that the file gives at that height.
        expect(Math.abs(l.box.height - size[l.alt!]), `${l.alt}: ${l.box.height}px tall, it should be ${size[l.alt!]}px`).toBeLessThanOrEqual(0.5);
        expect(Math.abs(l.box.width - (size[l.alt!] * want.w) / want.h), `${l.alt}: the width keeps the shape of the file`).toBeLessThanOrEqual(1);
        // It stays inside its card and does not cover any word.
        const inside = l.box.left >= l.holder.left - 0.5 && l.box.right <= l.holder.right + 0.5 && l.box.top >= l.holder.top - 0.5 && l.box.bottom <= l.holder.bottom + 0.5;
        expect(inside, `${l.alt}: the logo stays inside ${l.holderClass}`).toBe(true);
        expect(l.overlaps, `${l.alt}: the logo covers no word`).toEqual([]);
        expect(l.pageWider, 'the page is no wider than the window').toBe(false);
      }

      if (site === 'pubstad.com' && width === 1440) {
        // Laptop: the logo takes the place of the name in the head of the card; the dates stay at the right.
        const [reddit, yahoo] = logos;
        for (const l of logos) {
          expect(l.lineClass).toContain('case-name');
          expect(l.head!.when.left, `${l.alt}: the dates stand right of the logo`).toBeGreaterThan(l.box.right);
          expect(Math.abs(l.head!.when.right - l.head!.right), `${l.alt}: the dates stand at the right of the head`).toBeLessThanOrEqual(1);
        }
        expect(reddit.head!.whenText).toBe('June to July 2023');
        expect(reddit.after, 'the head of the Reddit card holds no name in words, the logo stands for it').toBe('');
        expect(yahoo.head!.whenText).toBe('October 2019 to January 2020');
        expect(yahoo.after, 'the Yahoo logo is followed by the word Groups only').toBe('Groups');
        const word = yahoo.head!.word!;
        expect(word.text).toBe('Groups');
        expect(word.box.left, '"Groups" stands right after the Yahoo logo').toBeGreaterThan(yahoo.box.right);
        expect(word.box.left - yahoo.box.right).toBeLessThanOrEqual(12);
        expect(word.size, '"Groups" is 19px').toBe('19px');
        expect(Number(word.weight), '"Groups" is bold').toBeGreaterThanOrEqual(700);
        expect(word.family, '"Groups" is in the site\'s own type').toBe(yahoo.head!.bodyFamily);
        expect(word.box.right, '"Groups" stays left of the dates').toBeLessThan(yahoo.head!.when.left);
      } else {
        // Phone and protocol0.org: the logo stands for the name before the dates (run 9, fix 3), and the dates stay.
        const lines = ['June to July 2023', 'Groups October 2019 to January 2020'];
        for (const [k, l] of logos.entries()) {
          expect(l.after, `${l.alt}: the words after the logo`).toBe(lines[k]);
          const first = l.texts[0].rects[0];
          // The first word starts right of the logo on the same line.
          expect(first.left, `${l.alt}: the first word starts after the logo`).toBeGreaterThanOrEqual(l.box.right - 0.5);
          expect(first.top < l.box.bottom && first.bottom > l.box.top, `${l.alt}: the first word sits on the line of the logo`).toBe(true);
        }
      }
    });
  }
}

// The spill and overlap check runs at every width of the site checks, not only at 1440 and 390.
for (const { site, url } of SITES_HOME) {
  test(`the logos of ${site} stay inside their cards and cover no word at every width`, async ({ page }) => {
    const problems: string[] = [];
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => [...document.images].every((i) => i.complete));
      const logos = await readLogos(page);
      if (logos.map((l) => l.alt).join() !== 'Reddit,Yahoo') problems.push(`${width}: the logos that show are ${logos.map((l) => l.alt).join(', ')}`);
      for (const l of logos) {
        if (!l.loaded) problems.push(`${width}: ${l.alt} did not load`);
        const inside = l.box.left >= l.holder.left - 0.5 && l.box.right <= l.holder.right + 0.5 && l.box.top >= l.holder.top - 0.5 && l.box.bottom <= l.holder.bottom + 0.5;
        if (!inside) problems.push(`${width}: ${l.alt} spills out of ${l.holderClass}`);
        if (l.overlaps.length) problems.push(`${width}: ${l.alt} covers ${l.overlaps.join(', ')}`);
        if (l.head && l.head.when.left <= l.box.right) problems.push(`${width}: ${l.alt} touches the dates`);
        if (l.head?.word && l.head.word.box.right > l.head.when.left) problems.push(`${width}: "Groups" touches the dates`);
        if (l.pageWider) problems.push(`${width}: the page is wider than the window`);
      }
    }
    expect(problems, problems.join('\n')).toEqual([]);
  });
}

// ----- Decision 2: the Yahoo dates and the 2 sentences.
// The old dates of the Yahoo case. A search of sites/ for the old words must find nothing, so the check spells
// them as a pattern with \s between the words: it still matches the old dates as they were shown.
const OLD_DATES = /October\sto\sDecember\s2019/;
const YAHOO = [
  'October 2019 to January 2020',
  'Yahoo hid every message that its members had posted over nearly 20 years.',
  'It hid them on 14 December 2019 and deleted them after 31 January 2020.',
];

for (const { site, url } of SITES_HOME) {
  for (const width of [1440, 390]) {
    test(`${site} shows the true dates of the Yahoo case and its 2 new sentences at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url);
      // The visible words of the part, where the build's no-break spaces read as spaces.
      const text = await page.evaluate(() => (document.getElementById('why') as HTMLElement).innerText.replace(/\s+/g, ' '));
      for (const line of YAHOO) expect(text, `the part shows "${line}"`).toContain(line);
      expect(text).not.toMatch(OLD_DATES);
      expect(text).not.toContain('Yahoo deleted every message');
      if (site === 'pubstad.com') {
        // The title and the label of the small picture stay.
        expect(text).toContain('The company deleted every message');
        expect(text).toContain('Yahoo deleted all of them');
      }
    });
  }
}

test('no page of either site shows the old Yahoo dates', async ({ page }) => {
  const found: string[] = [];
  for (const p of sitePages()) {
    await page.goto(p.url);
    const text = await page.evaluate(() => document.body.textContent!.replace(/\s+/g, ' '));
    if (OLD_DATES.test(text)) found.push(p.name);
  }
  expect(found).toEqual([]);
});

// ----- Decision 3: the town blocks keep the canvas rule of the app.
/** The rows of every town block of the page: the squares grouped by their place in the layout (transforms do not count). */
const readTownBlocks = () =>
  [...document.querySelectorAll('[data-signatures][data-town]')].map((set) => {
    const cells = [...set.children] as HTMLElement[];
    const rows: number[] = [];
    let last: number | null = null;
    for (const c of cells) {
      if (last === null || Math.abs(c.offsetTop - last) > 0.5) rows.push(0);
      rows[rows.length - 1]++;
      last = c.offsetTop;
    }
    return {
      town: set.getAttribute('data-town')!,
      cells: cells.length,
      laidOut: cells.every((c) => c.offsetWidth > 0 && c.offsetHeight > 0),
      cols: new Set(cells.map((c) => c.offsetLeft)).size,
      rows,
    };
  });

const ROWS: Record<string, number[]> = {
  'Hill End': [7, 7, 7, 7, 7, 6],
  'Mill Lane': [8, 8, 8, 6],
  Northgate: [7, 7, 7, 7, 5],
  Riverside: [8, 8, 8, 8, 8, 6],
  'Old Quay': [8, 8, 8, 4],
  'Elm Bridge': [8, 8, 8, 8, 4],
};

for (const width of [1440, 390]) {
  test(`every town block on both sites keeps the canvas rule of the app at ${width}`, async ({ page }) => {
    const problems: string[] = [];
    const perSite: Record<string, number> = { 'pubstad.com': 0, 'protocol0.org': 0 };
    for (const p of sitePages()) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(p.url);
      const blocks = await page.evaluate(readTownBlocks);
      perSite[p.folder] += blocks.length;
      for (const b of blocks) {
        if (!b.laidOut) problems.push(`${p.name}: ${b.town} is not laid out, so its rows cannot be measured`);
        const fault = canvasFault(b.rows);
        if (fault) problems.push(`${p.name}: ${b.town} has the rows ${b.rows.join(',')}: ${fault}`);
        const want = ROWS[b.town];
        if (!want) problems.push(`${p.name}: ${b.town} is not 1 of the 6 towns`);
        else if (b.rows.join(',') !== want.join(',')) problems.push(`${p.name}: ${b.town} has the rows ${b.rows.join(',')}, the app draws ${want.join(',')}`);
        if (want && b.cols !== want[0]) problems.push(`${p.name}: ${b.town} is ${b.cols} wide, the app draws it ${want[0]} wide`);
      }
    }
    expect(problems, problems.join('\n')).toEqual([]);
    // pubstad.com draws the 6 towns in 3 pictures: the Flood card of the first film scene, the towns scene of the film and
    // the third rights card. protocol0.org draws no town block.
    expect(perSite, 'the town blocks on each site').toEqual({ 'pubstad.com': 18, 'protocol0.org': 0 });
  });
}

test('the 3 town pictures of pubstad.com each show the 6 towns, Hill End and Northgate 7 wide', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`http://127.0.0.1:${PORTS['pubstad.com']}/`);
  const pictures = await page.evaluate(() => {
    const where = (sel: string, root: ParentNode = document) => [...root.querySelectorAll(sel)].map((s) => [s.getAttribute('data-town'), (s as HTMLElement).children.length, getComputedStyle(s).gridTemplateColumns.split(' ').length]);
    return {
      flood: where('#film [data-scene="home"] [data-signatures][data-town]'),
      towns: where('#film [data-scene="towns"] [data-signatures][data-town]'),
      rights: where('[data-signatures][data-town]', document.querySelectorAll('#rights .right')[2]),
    };
  });
  const want = [['Hill End', 41, 7], ['Mill Lane', 30, 8], ['Northgate', 33, 7], ['Riverside', 46, 8], ['Old Quay', 28, 8], ['Elm Bridge', 36, 8]];
  expect(pictures.flood, 'the Flood card of the first film scene').toEqual(want);
  expect(pictures.towns, 'the towns scene of the film').toEqual(want);
  expect(pictures.rights, 'the third rights card').toEqual(want);
});

test('the town block check fails a block 8 wide with 1 square alone, and passes the blocks of the app', async ({ page }) => {
  // The check must be able to fail: it measures 3 blocks drawn on a page and gives their rows to the canvas rule.
  await page.setContent(`<style>.t{display:grid;gap:2px;grid-template-columns:repeat(var(--cols),7px)} .t i{display:block;width:7px;height:7px;background:#1b32d1}</style>
<div class="t" data-signatures data-town="Hill End" style="--cols:8">${'<i></i>'.repeat(41)}</div>
<div class="t" data-signatures data-town="Hill End" style="--cols:7">${'<i></i>'.repeat(41)}</div>
<div class="t" data-signatures data-town="Northgate" style="--cols:8">${'<i></i>'.repeat(33)}</div>`);
  const blocks = await page.evaluate(readTownBlocks);
  expect(blocks.map((b) => b.rows)).toEqual([[8, 8, 8, 8, 8, 1], [7, 7, 7, 7, 7, 6], [8, 8, 8, 8, 1]]);
  expect(canvasFault(blocks[0].rows)).toBe('a row holds 1 square alone');
  expect(canvasFault(blocks[1].rows)).toBe('');
  expect(canvasFault(blocks[2].rows)).toBe('a row holds 1 square alone');
});
