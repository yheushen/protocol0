// Check 16. The 4 fixes after the launch, decided by Yheu-Shen on 1 December 2026 (run 9).
// - Fix 1: protocol0.org says that version 0.1.0 of the package is on npm, in the part "Start building on protocol0" and
//   in the quickstart. No page says any more that the package, the code or the first release comes later.
// - Fix 2: the download page of pubstad.com says that version 0.1 is free for Mac and that the Windows version comes soon.
//   Run 11 (11 December 2026): Pubstad 0.1.1 is released for Mac and Windows, so the page now says that version 0.1 is
//   free for Mac and Windows, both cards show the code of their file, and no page says that Windows comes soon.
//   Run 13 (11 December 2026): Pubstad 0.1.2 is released for Mac and Windows, so both cards link to the files of v0.1.2.
//   Run 15 (11 December 2026): Pubstad 0.1.3 is released for Mac and Windows, so both cards link to the files of v0.1.3.
// - Fix 3: at 390 and 320 on pubstad.com, and in part 1 of protocol0.org, the Reddit logo stands alone for its name and
//   the Yahoo logo is followed by the word "Groups", then the dates. No "Reddit," stands next to the Reddit logo.
// - Fix 4: at 390 and 320 the still picture at the top of pubstad.com shows the decision card in full with no faded area:
//   no dimmed element is visible inside the still, and the still is no taller than its card plus 48px. The caption and
//   the 2 buttons stay.
import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { PORTS, sitePages } from './lib/pages.ts';

const config = JSON.parse(readFileSync(new URL('../config.json', import.meta.url), 'utf8'));

const P0 = `http://127.0.0.1:${PORTS['protocol0.org']}`;
const PS = `http://127.0.0.1:${PORTS['pubstad.com']}`;
const NPM = 'Version 0.1.0 of the package is on npm.';
const DOWNLOAD = 'Version 0.1 is free for Mac and Windows. Your communities and your key stay on your own computer.';
const MAC = 'https://github.com/yheushen/protocol0/releases/download/v0.1.3/Pubstad-0.1.3-mac.zip';
const WINDOWS = 'https://github.com/yheushen/protocol0/releases/download/v0.1.3/Pubstad-Setup-0.1.3.exe';
// Sentences that the launch made false. No page of either site may show them.
const GONE = [
  'goes on npm when',
  // run 11: true since Pubstad 0.1.1 is released for Windows, so it left this list, and "comes soon" joined it
  'Windows comes soon',
  'Windows version comes soon',
  'Once the code is published',
  'come with the first release',
  'Comes with the first release',
  'first release is not published yet',
];

/** The visible words of an element, where the build's no-break spaces read as spaces. */
const words = (page: Page, selector: string) =>
  page.evaluate((s) => ((document.querySelector(s) as HTMLElement | null)?.innerText ?? '').replace(/\s+/g, ' ').trim(), selector);

// ----- Fix 1
test('fix 1: protocol0.org says in "Start building on protocol0" that version 0.1.0 of the package is on npm', async ({ page }) => {
  await page.goto(`${P0}/`);
  const note = await words(page, '.cta-note');
  expect(note).toBe(NPM);
  // The note stands in the closing part, under the install command.
  const part = await page.evaluate(() => {
    const n = document.querySelector('.cta-note') as HTMLElement;
    const sec = n.closest('section') as HTMLElement;
    return sec.innerText.replace(/\s+/g, ' ');
  });
  expect(part).toContain('npm install protocol0');
  expect(part).toContain('Start building on protocol0');
});

test('fix 1: the quickstart of protocol0.org says that version 0.1.0 of the package is on npm', async ({ page }) => {
  await page.goto(`${P0}/docs/`);
  const text = await words(page, 'main');
  expect(text).toContain('Install the package');
  expect(text).toContain(NPM);
});

test('fix 1: every page of protocol0.org shows the footer line about the published code', async ({ page }) => {
  for (const p of sitePages().filter((s) => s.folder === 'protocol0.org')) {
    await page.goto(p.url);
    expect(await words(page, '.foot-line2'), p.name).toBe('Copies of the published code and text will sit in 4 places so that no single site can remove them.');
  }
});

test('fixes 1 and 2: no page of either site shows a sentence that the launch made false', async ({ page }) => {
  const found: string[] = [];
  for (const p of sitePages()) {
    await page.goto(p.url);
    const text = await words(page, 'body');
    for (const g of GONE) if (text.includes(g)) found.push(`${p.name}: "${g}"`);
  }
  expect(found, found.join('\n')).toEqual([]);
});

// ----- Fix 2
for (const width of [1440, 390, 320]) {
  test(`fix 2: the download page of pubstad.com says that version 0.1 is free for Mac and Windows at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${PS}/download/`);
    const lead = page.locator('.dl-hero .lead');
    await expect(lead).toBeVisible();
    expect(await words(page, '.dl-hero .lead')).toBe(DOWNLOAD);
    // Both cards link to their file of release 0.1.1 and show its code. No card says that its code comes later.
    await expect(page.locator('.dl-later')).toHaveCount(0);
    expect(await page.locator('.dl-sha').allInnerTexts()).toEqual([config.releases.macSha256, config.releases.windowsSha256]);
    expect(await page.locator('.dl-card a.dl-btn').evaluateAll((a) => a.map((x) => x.getAttribute('href')))).toEqual([MAC, WINDOWS]);
    expect(await words(page, '.dl-check')).not.toContain('Each card shows the code of its file once that file is released.');
  });
}

// ----- Fix 3
/** Each visible logo of a case, with the visible words that follow it in its line and where the first of them stands. */
async function logoLines(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('img[data-case-logo]')]
      .filter((i) => i.checkVisibility())
      .map((el) => {
        const img = el as HTMLImageElement;
        const r = img.getBoundingClientRect();
        const line = img.parentElement as HTMLElement;
        const pieces: { text: string; left: number; top: number; bottom: number }[] = [];
        const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          if (!n.textContent!.trim() || !n.parentElement!.checkVisibility()) continue;
          const range = document.createRange();
          range.selectNodeContents(n);
          const b = range.getClientRects()[0];
          pieces.push({ text: n.textContent!.replace(/\s+/g, ' ').trim(), left: b.left, top: b.top, bottom: b.bottom });
        }
        return {
          alt: img.getAttribute('alt'),
          box: { left: r.left, right: r.right, top: r.top, bottom: r.bottom },
          line: line.innerText.replace(/\s+/g, ' ').trim(),
          pieces,
        };
      }),
  );
}

for (const [site, url] of [['pubstad.com', `${PS}/`], ['protocol0.org', `${P0}/`]]) {
  for (const width of [390, 320]) {
    test(`fix 3: ${site} shows the Reddit logo alone and the Yahoo logo followed by "Groups" at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => [...document.images].every((i) => i.complete));
      const [reddit, yahoo, ...rest] = await logoLines(page);
      expect(rest, 'only the 2 logos of the cases show').toEqual([]);
      expect(reddit.alt).toBe('Reddit');
      expect(yahoo.alt).toBe('Yahoo');
      // Reddit: no visible "Reddit," and no "Reddit" in words next to the logo; the dates follow it.
      expect(reddit.line, 'no "Reddit," stands next to the Reddit logo').not.toContain('Reddit,');
      expect(reddit.line, 'the Reddit logo stands alone for its name').not.toContain('Reddit');
      expect(reddit.line).toBe('June to July 2023');
      // Yahoo: the word "Groups" comes first after the logo, on its line, and then the dates.
      expect(yahoo.line, 'no "Yahoo" in words next to the Yahoo logo').not.toContain('Yahoo');
      expect(yahoo.line).toBe('Groups October 2019 to January 2020');
      const first = yahoo.pieces[0];
      expect(first.text, 'the Yahoo logo is followed by "Groups"').toBe('Groups');
      expect(first.left, '"Groups" starts after the Yahoo logo').toBeGreaterThanOrEqual(yahoo.box.right - 0.5);
      expect(first.left - yahoo.box.right, '"Groups" stands right next to the Yahoo logo').toBeLessThanOrEqual(12);
      expect(first.top < yahoo.box.bottom && first.bottom > yahoo.box.top, '"Groups" sits on the line of the logo').toBe(true);
      const dates = reddit.pieces[0];
      expect(dates.left, 'the dates start after the Reddit logo').toBeGreaterThanOrEqual(reddit.box.right - 0.5);
      expect(dates.top < reddit.box.bottom && dates.bottom > reddit.box.top, 'the dates sit on the line of the Reddit logo').toBe(true);
    });
  }
}

// ----- Fix 4
/** What the still at the top of pubstad.com shows: its box, the decision card, and every element that looks dimmed. */
async function readStill(page: Page) {
  return page.evaluate(() => {
    const screen = document.querySelector('#film .film-screen') as HTMLElement;
    const s = screen.getBoundingClientRect();
    const box = (r: DOMRect) => ({ left: r.left, right: r.right, top: r.top, bottom: r.bottom, height: r.height });
    const clip = (r: DOMRect) => ({ left: Math.max(r.left, s.left), right: Math.min(r.right, s.right), top: Math.max(r.top, s.top), bottom: Math.min(r.bottom, s.bottom) });
    const shows = (r: DOMRect) => r.width > 0 && r.height > 0 && r.right > s.left + 0.5 && r.left < s.right - 0.5 && r.bottom > s.top + 0.5 && r.top < s.bottom - 0.5;
    const visible = (e: Element) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const name = (e: Element) => `${e.tagName.toLowerCase()}.${(e.getAttribute('class') ?? '').trim()} "${(e.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40)}"`;
    const opacity = (e: Element) => {
      let o = 1;
      for (let x: Element | null = e; x && x !== document.documentElement; x = x.parentElement) o *= parseFloat(getComputedStyle(x).opacity);
      return o;
    };
    const inside = [...screen.querySelectorAll('*')].filter((e) => visible(e) && shows(e.getBoundingClientRect()));
    // A veil fades everything around its hole with a wide shadow, as the film does around the part it points at.
    const veils = inside.filter((e) => {
      const px = (getComputedStyle(e).boxShadow.match(/-?\d+(\.\d+)?px/g) ?? []).map(parseFloat);
      return px.length >= 4 && px[3] >= 100;
    });
    // The elements that paint something: words, a picture, a border or a background.
    const painted = inside.filter((e) => {
      const tag = e.tagName.toLowerCase();
      if (e.closest('svg') && tag !== 'svg') return false;
      if (tag === 'svg' || tag === 'img') return true;
      if ([...e.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim())) return true;
      const cs = getComputedStyle(e);
      return (parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none') || cs.backgroundColor !== 'rgba(0, 0, 0, 0)';
    });
    const dimmed: string[] = [];
    for (const e of painted) {
      const o = opacity(e);
      if (o < 0.99) dimmed.push(`${name(e)} shows at opacity ${o.toFixed(2)}`);
      const r = clip(e.getBoundingClientRect());
      for (const v of veils) {
        if (v === e || v.contains(e) || e.contains(v)) continue;
        const h = v.getBoundingClientRect();
        const inHole = r.left >= h.left - 0.5 && r.right <= h.right + 0.5 && r.top >= h.top - 0.5 && r.bottom <= h.bottom + 0.5;
        if (!inHole) dimmed.push(`${name(e)} is faded by the veil`);
      }
    }
    // The decision card: the box with a border around the words "Decision of the Moderators team".
    const label = [...screen.querySelectorAll('span')].find((e) => e.textContent!.trim() === 'Decision of the Moderators team') as HTMLElement;
    let card: HTMLElement | null = label;
    while (card && card !== screen && !(parseFloat(getComputedStyle(card).borderTopWidth) > 0 && parseFloat(getComputedStyle(card).borderTopLeftRadius) > 0)) card = card.parentElement;
    const film = screen.closest('.film') as HTMLElement;
    const bar = film.querySelector('.film-bar') as HTMLElement;
    const hero = document.getElementById('film') as HTMLElement;
    const buttons = [...hero.querySelectorAll('.btn-pair > *')].filter(visible) as HTMLElement[];
    return {
      screen: box(s),
      card: card && card !== screen ? { ...box(card.getBoundingClientRect()), text: card.innerText.replace(/\s+/g, ' ').trim() } : null,
      dimmed,
      veils: veils.map(name),
      bar: { ...box(bar.getBoundingClientRect()), visible: visible(bar), text: bar.innerText.replace(/\s+/g, ' ').trim() },
      buttons: buttons.map((b) => ({ ...box(b.getBoundingClientRect()), text: b.innerText.replace(/\s+/g, ' ').trim() })),
    };
  });
}

for (const width of [390, 320]) {
  test(`fix 4: the still at the top of pubstad.com shows the decision card in full with no faded area at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${PS}/`);
    await page.evaluate(() => document.fonts.ready);
    const still = await readStill(page);
    expect(still.card, 'the decision card shows in the still').not.toBeNull();
    const card = still.card!;
    expect(card.text).toContain('Finn cannot post for 30 days');
    expect(card.text).toContain('7 of 12 moderators signed the pause.');
    // The card stands at the top of the still and the still cuts off no part of its height.
    expect(card.top, 'the card starts inside the still').toBeGreaterThanOrEqual(still.screen.top);
    expect(card.bottom, 'the card ends inside the still').toBeLessThanOrEqual(still.screen.bottom);
    expect(still.screen.height, `the still is ${still.screen.height}px tall and the card ${card.height}px`).toBeLessThanOrEqual(card.height + 48);
    expect(still.dimmed, still.dimmed.join('\n')).toEqual([]);
    // The caption and the 2 buttons under it stay as they were.
    expect(still.bar.visible).toBe(true);
    expect(still.bar.top, 'the caption sits under the still').toBeGreaterThanOrEqual(still.screen.bottom - 0.5);
    expect(still.bar.text).toContain('Nothing passes until enough members sign');
    expect(still.bar.text).toContain("7 of the 12 moderators signed so the team's own rule decides the pause.");
    // run 11: Windows is released, so the second button downloads it in place of the quiet "Windows comes soon"
    expect(still.buttons.map((b) => b.text)).toEqual(['Download for Mac', 'Download for Windows']);
    for (const b of still.buttons) expect(b.top, `${b.text} sits under the caption`).toBeGreaterThan(still.bar.bottom);
  });
}
