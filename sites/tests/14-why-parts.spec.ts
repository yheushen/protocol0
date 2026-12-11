// Check 14. The part on why it matters, on both sites, and the 3 changed rights cards of pubstad.com.
// - pubstad.com: "A platform can take a community away from its members" stands on a grey band right after the first
//   screen, with its 2 sources. The rule "no logo of a company" makes an exception for the 2 logos of the cases only: the part
//   holds no other image, and the only mark is still the p0 mark (tests/15-logos-towns.spec.ts checks the logos).
// - protocol0.org: "Why it matters" is part 1, first in "On this page", every other part moved down by 1, and the bands
//   keep alternating.
// - The first 3 rights cards name Flood Relief Network, its 6 towns, the numbers that 3 groups chose and
//   network decision 9.
// - The charter box of protocol0.org shows only numbers that protocol0 keeps for Flood Relief Network.
// The film of pubstad.com is checked in tests/11-12-film-shots.spec.ts.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PORTS, SITES, config } from './lib/pages.ts';

const SOURCES = [
  'https://www.engadget.com/reddit-takes-control-of-popular-subreddit-that-protested-api-changes-182005439.html',
  'https://www.engadget.com/2019/10/16/yahoo-groups-to-shut-down/',
];
// The old dates of the Yahoo case. A search of sites/ for the old words must find nothing, so the check spells
// them as a pattern with \s between the words: it still matches the old dates as they were shown.
const OLD_DATES = /October\sto\sDecember\s2019/;
const PUBSTAD = `http://127.0.0.1:${PORTS['pubstad.com']}/`;
const PROTOCOL0 = `http://127.0.0.1:${PORTS['protocol0.org']}/`;
const TOWNS: [string, number][] = [
  ['Hill End', 41],
  ['Mill Lane', 30],
  ['Northgate', 33],
  ['Riverside', 46],
  ['Old Quay', 28],
  ['Elm Bridge', 36],
];

test('the 2 sources of the new part are on the list of outside links in config.json', () => {
  for (const s of SOURCES) expect(config.outsideLinks as string[], s).toContain(s);
});

for (const width of [1440, 390]) {
  test(`pubstad.com shows the new part on a grey band right after the first screen at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(PUBSTAD);
    const part = await page.evaluate(() => {
      const why = document.getElementById('why');
      if (!why) return null;
      const prev = why.previousElementSibling;
      const links = [...why.querySelectorAll('a')].map((a) => ({ href: a.getAttribute('href'), text: a.textContent!.replace(/\s+/g, ' ').trim(), shown: a.checkVisibility() }));
      return {
        afterHero: prev?.id === 'film',
        nextId: why.nextElementSibling?.id,
        h2: why.querySelector('h2')?.textContent?.replace(/\s+/g, ' ').trim(),
        background: getComputedStyle(why).backgroundColor,
        links,
        // The words of each visible title, without the p0 mark that stands before "On protocol0".
        titles: [...why.querySelectorAll('h3')].filter((h) => h.checkVisibility()).map((h) => [...h.childNodes].filter((n) => n.nodeName.toLowerCase() !== 'svg').map((n) => n.textContent).join('').replace(/\s+/g, ' ').trim()),
        images: [...why.querySelectorAll('img, picture, object, iframe')].map((e) => ({ tag: e.tagName.toLowerCase(), src: e.getAttribute('src'), alt: e.getAttribute('alt'), shown: e.checkVisibility() })),
        // The visible text, where a logo that shows reads as its alt text: "Yahoo Groups" reads as the Yahoo logo and
        // the word Groups, on a laptop and, since run 9 (fix 3), on a phone too.
        named: (() => {
          const out: string[] = [];
          const walk = (n: Node) => {
            if (n instanceof HTMLImageElement) { if (n.checkVisibility()) out.push(' ' + n.alt + ' '); return; }
            if (n.nodeType === Node.TEXT_NODE) { if (n.parentElement?.checkVisibility()) out.push(n.textContent!); return; }
            if (n instanceof Element && !n.checkVisibility() && n.tagName !== 'svg') return;
            out.push(' ');
            n.childNodes.forEach(walk);
            out.push(' ');
          };
          walk(why);
          return out.join('').replace(/\s+/g, ' ');
        })(),
        logos: [...why.querySelectorAll('[data-logo]')].map((l) => l.textContent!.trim()),
        text: why.innerText.replace(/\s+/g, ' '),
      };
    });
    expect(part, 'the page has a part with the id why').not.toBeNull();
    expect(part!.afterHero, 'the part comes right after the first screen (the hero with the film)').toBe(true);
    // Run 16: the first group now comes right after the part, and the 6 rights follow it.
    expect(part!.nextId, 'the first group follows the part').toBe('first-group');
    expect(await page.evaluate(() => document.getElementById('first-group')?.nextElementSibling?.id), 'the 6 rights follow the first group').toBe('rights');
    expect(part!.h2).toBe('A platform can take a community away from its members');
    expect(part!.background, 'the grey band #f7f8fa').toBe('rgb(247, 248, 250)');
    expect(part!.links.map((l) => l.href), 'exactly the 2 sources, in this order').toEqual(SOURCES);
    for (const l of part!.links) {
      expect(l.text).toBe('Read the report in Engadget');
      expect(l.shown, `the link to ${l.href} shows`).toBe(true);
    }
    expect(part!.titles).toEqual(['The company replaced the moderators', 'The company deleted every message', 'On protocol0']);
    for (const name of ['June to July 2023', 'October 2019 to January 2020', 'Where it stands.', '5 members still hold full copies']) {
      expect(part!.text, `the part shows "${name}"`).toContain(name);
    }
    // The name of each platform reads at both widths, with its logo standing for the word it replaces. Since run 9
    // (fix 3) the phone shows no comma after the name, as the laptop.
    for (const name of ['Reddit June to July 2023', 'Yahoo Groups October 2019 to January 2020']) {
      expect(part!.named, `the part reads "${name}"`).toContain(name);
    }
    expect(part!.text).not.toMatch(OLD_DATES);
    // The only images are the 2 logos of the cases, from the site's own files; 2 of them show at each width (the
    // head of the card on a laptop, the line under the title on a phone). The only mark is still the p0 mark.
    for (const img of part!.images) {
      expect(img.tag, 'every image of the part is an img').toBe('img');
      expect(['/assets/logos/reddit-logo.png', '/assets/logos/yahoo-logo.png'], `the image ${img.src}`).toContain(img.src);
    }
    expect(part!.images.filter((i) => i.shown).map((i) => i.alt), 'the logos that show').toEqual(['Reddit', 'Yahoo']);
    expect(part!.images.length, 'images in the part').toBe(4);
    expect(part!.logos, 'marks in the part').toEqual(['p0']);
  });
}

for (const width of [1440, 390]) {
  test(`protocol0.org has "Why it matters" as part 1 and every other part moved down by 1 at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(PROTOCOL0);
    const r = await page.evaluate(() => {
      const index = [...document.querySelectorAll('.idx-list a')].map((a) => ({ href: a.getAttribute('href'), text: (a as HTMLElement).innerText.replace(/\s+/g, ' ').trim() }));
      const main = document.querySelector('.spec-main')!;
      const bands = [...main.children].filter((e) => e.tagName === 'SECTION').map((s) => ({
        id: s.id,
        cls: s.classList.contains('b-2') ? 'b-2' : s.classList.contains('b-white') ? 'b-white' : '?',
        head: (s.querySelector('h2.sec-h') as HTMLElement | null)?.innerText.replace(/\s+/g, ' ').trim() ?? null,
      }));
      const why = document.getElementById('why')!;
      return {
        index,
        bands,
        whyLinks: [...why.querySelectorAll('a')].map((a) => a.getAttribute('href')),
        whyChips: [...why.querySelectorAll('.chip')].map((c) => c.textContent!.trim()),
        policyChips: [...document.querySelectorAll('#policykit .chip')].map((c) => c.textContent!.trim()),
        limitChips: [...document.querySelectorAll('#limits .chip')].map((c) => c.textContent!.trim()),
        limits: (document.getElementById('limits') as HTMLElement).innerText,
      };
    });
    const parts = ['Why it matters', 'Quick start', 'The 18 rules', 'The record', 'Every copy checks', 'The 17 attack tests', 'Apps on protocol0', 'Inspired by PolicyKit', 'What it cannot do yet'];
    const ids = ['why', 'quick-start', 'rules', 'record', 'copies', 'tests', 'apps', 'policykit', 'limits'];
    expect(r.index.map((i) => i.text), '"On this page" lists the 9 parts with their numbers').toEqual(parts.map((p, i) => `${i + 1} ${p}`));
    expect(r.index.map((i) => i.href)).toEqual(ids.map((id) => '#' + id));
    const numbered = r.bands.filter((b) => b.head !== null);
    expect(numbered.map((b) => b.id), 'the numbered parts in page order').toEqual(ids);
    expect(numbered.map((b) => b.head), 'each part shows its new number').toEqual(parts.map((p, i) => `${i + 1} ${p}`));
    // The bands alternate from the first band (white) to the last.
    const classes = r.bands.map((b) => b.cls);
    expect(classes[0]).toBe('b-white');
    expect(r.bands[1].id, 'part 1 is the tinted band right after the first band').toBe('why');
    for (let k = 1; k < classes.length; k++) expect(classes[k], `band ${k} (${r.bands[k].id || 'closing'}) differs from the band before it`).not.toBe(classes[k - 1]);
    expect(r.whyLinks.slice(0, 2), 'the 2 sources').toEqual(SOURCES);
    expect(r.whyLinks[2], 'the box "Where it stands" links to the limits').toBe('#limits');
    expect(r.whyChips).toEqual(['1.1', '1.2', '1.3']);
    expect(r.policyChips).toEqual(['8.1', '8.2', '8.3']);
    expect(r.limitChips, 'the limit about emails is gone').toEqual(['9.1', '9.2', '9.3']);
    expect(r.limits).not.toMatch(/email/i);
  });
}

test('the specification and the threat model fallback name no email of a member', () => {
  // The words of protocol0.org: the record holds no email, so no limit or text says that a member holds one.
  const words = readFileSync(join(SITES, 'src', 'words', 'protocol0.ts'), 'utf8');
  expect(words).not.toMatch(/name and the email|an email that the group accepted|name, an email/);
});

for (const width of [1440, 390]) {
  test(`the charter box of protocol0.org shows the numbers protocol0 keeps for Flood Relief Network at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(PROTOCOL0);
    const box = await page.evaluate(() => {
      const f = document.querySelector('#rules figure.box')!;
      return {
        title: f.querySelector('figcaption')!.textContent!.trim(),
        // The build keeps a number and its word together with a no-break space, so every white space reads as 1 space.
        rows: [...f.querySelectorAll('.kv li')].map((li) => [...li.children].map((s) => s.textContent!.replace(/\s+/g, ' ').trim())),
      };
    });
    expect(box.title).toBe('Flood Relief Network charter in short');
    // protocol0 counts more than half of the 6 towns for every network decision (a page of the network, the charter,
    // a new town), and a town signs once more than half of its own volunteers sign.
    expect(box.rows).toEqual([
      ['Change a network rule or page', '4 of 6 towns'],
      ['Change the charter', '4 of 6 towns'],
      ['Add a town', '4 of 6 towns'],
      ['Volunteers a town needs to sign', 'more than half'],
    ]);
  });
}

for (const width of [1440, 390]) {
  test(`the first 3 rights cards show Flood Relief Network at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(PUBSTAD);
    const cards = await page.evaluate(() =>
      [...document.querySelectorAll('#rights .right')].slice(0, 3).map((c) => ({
        text: (c as HTMLElement).innerText.replace(/\s+/g, ' '),
        title: c.querySelector('.right-title')!.textContent!.replace(/\s+/g, ' ').trim(),
        towns: [...c.querySelectorAll('[data-signatures][data-town]')].map((s) => ({
          name: s.getAttribute('data-town'),
          cells: s.children.length,
          signed: [...s.children].filter((i) => getComputedStyle(i).backgroundColor === 'rgb(27, 50, 209)').length,
          yours: [...s.children].filter((i) => getComputedStyle(i).borderTopColor === 'rgb(217, 45, 45)').length,
          framed: getComputedStyle(s.parentElement!).borderTopColor === 'rgb(27, 50, 209)',
        })),
        rows: [...c.querySelectorAll('[data-numbers] > div')].map((r) => [...r.children].map((s) => s.textContent!.replace(/\s+/g, ' ').trim())),
        boxes: [...c.querySelectorAll('[data-numbers] > div')].map((r) => {
          const art = c.firstElementChild!.getBoundingClientRect();
          const inside = [...r.children].every((s) => {
            const b = s.getBoundingClientRect();
            return b.left >= art.left && b.right <= art.right && b.top >= art.top && b.bottom <= art.bottom;
          });
          return { words: r.firstElementChild!.textContent!.trim(), inside };
        }),
        icon: c.querySelector('.ico svg')?.innerHTML ?? '',
        iconBox: getComputedStyle(c.querySelector('.ico')!).backgroundColor,
      })),
    );
    expect(cards.length).toBe(3);
    expect(cards.map((c) => c.title)).toEqual(['Anyone can start a community', 'The members write the rules', 'Nothing changes until enough members sign']);
    // Card 1: the network and its 6 towns with their volunteers.
    expect(cards[0].text).toContain('Flood Relief Network');
    expect(cards[0].text).toContain('6 towns with 214 volunteers');
    for (const [name, n] of [['Hill End', 41], ['Mill Lane', 30], ['Northgate', 33], ['Riverside', 46], ['Old Quay', 28], ['Elm Bridge', 36]] as const) {
      expect(cards[0].text, `card 1 names ${name} with ${n} volunteers`).toContain(`${name} ${n}`);
    }
    // Card 2: 3 rows of numbers that groups chose, each row its words and its number, in this order, and no
    // other row. protocol0 counts more than half of the towns for a network decision, so no row says 5 of 6.
    expect(cards[1].text).toContain('Flood Relief Network');
    expect(cards[1].rows).toEqual([
      ['Bay Fishers Co-op: a rule or a page', '2 of every 3 families'],
      ['Greenfield Land Trust: a rule or a page', '3 of every 4 households'],
      ['Flood Relief Network: a network decision', '4 of the 6 towns'],
    ]);
    expect(cards[1].text).toContain('The 2 groups wrote their own numbers into their constitutions and a network counts more than half of its towns.');
    expect(cards[1].text).not.toMatch(/5 of (the )?6/);
    // Each row stays inside the drawing of the card.
    for (const r of cards[1].boxes) expect(r.inside, `the row "${r.words}" stays inside the card`).toBe(true);
    // Card 3: network decision 9, 6 town blocks of true squares (check 13 measures them), 3 towns signed.
    expect(cards[2].text).toContain('Network decision 9 has 3 of 6 towns and it needs 4.');
    expect(cards[2].towns.map((t) => [t.name, t.cells])).toEqual(TOWNS);
    expect(cards[2].towns.filter((t) => t.framed).map((t) => t.name), 'the towns with a blue frame').toEqual(['Hill End', 'Mill Lane', 'Northgate']);
    for (const t of cards[2].towns) expect(t.signed > t.cells / 2, `${t.name}: ${t.signed} of ${t.cells} signed and the town ${t.framed ? 'signed' : 'did not sign'}`).toBe(t.framed);
    expect(cards[2].towns.map((t) => t.yours), 'your own square sits in Riverside').toEqual([0, 0, 0, 1, 0, 0]);
    // The plain tick of the third card: the check icon of lucide-static, in no filled box.
    const tick = readFileSync(join(SITES, 'node_modules', 'lucide-static', 'icons', 'check.svg'), 'utf8').match(/<path d="([^"]+)"/)![1];
    expect(cards[2].icon).toContain(`d="${tick}"`);
    expect(cards[2].iconBox, 'the tick stands in no filled box').toBe('rgba(0, 0, 0, 0)');
  });
}
