// Check 11. Still film: with prefers-reduced-motion the hero film of pubstad.com does not move.
// Check 12. Screenshots: a full-page screenshot of every page at 1440 and at 390 goes into sites/shots/.
// It also checks the exact counts of the film: 9 frames, 9 captions, 47 s, the frame and caption of each scene at its time,
// and what the first scene, the second scene and the 2 parts of the new last scene show.
// It also checks that the words of each scene follow the words of the app for the same screen.
import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { sitePages, SITES, PORTS } from './lib/pages.ts';

test('the film moves without reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`http://127.0.0.1:${PORTS['pubstad.com']}/`);
  const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
  // Without this, the next test could pass on a page that never had a film.
  expect(running, 'the film has running CSS animations').toBeGreaterThan(0);
});

for (const width of [1440, 390]) {
  test(`the film stands still with reduced motion at ${width}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`http://127.0.0.1:${PORTS['pubstad.com']}/`);
    await page.evaluate(() => document.fonts.ready);
    const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').map((a) => (a as CSSAnimation).animationName || 'an animation'));
    expect(running, `animations that still run: ${running.join(', ')}`).toEqual([]);
    const film = page.locator('#film');
    await expect(film).toBeVisible();
    const first = await film.screenshot();
    await page.waitForTimeout(1500);
    const second = await film.screenshot();
    expect(Buffer.compare(first, second), 'the film looks the same 1.5 seconds later').toBe(0);
  });
}

// ----- The scenes of the film. The film runs 47 s: 9 frames, each with its own CSS animation, and 9 captions.
// At a moment inside each scene exactly 1 frame and at most 1 caption show. The talk scene has 2 captions.
const SCENES: { scene: string; at: number[]; caption: (number | null)[] }[] = [
  { scene: 'home', at: [2.5], caption: [0] },
  { scene: 'towns', at: [7.5], caption: [1] },
  { scene: 'talk', at: [12.5, 15.5], caption: [2, 3] },
  { scene: 'appeal', at: [20.5], caption: [4] },
  { scene: 'record', at: [25.5], caption: [5] },
  { scene: 'you', at: [30.5], caption: [6] },
  { scene: 'leave-a', at: [35.5], caption: [7] },
  { scene: 'leave-b', at: [40.5], caption: [8] },
  { scene: 'end', at: [45], caption: [null] },
];
const GROUPS = ['Flood Relief Network', 'Bay Fishers Co-op', 'Greenfield Land Trust', 'Riders Forum', 'Renters Forum', 'Scam List Central'];
const HOME = `http://127.0.0.1:${PORTS['pubstad.com']}/`;

test('the film holds 9 frames in order, 9 captions, and runs for 47 seconds', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(HOME);
  const r = await page.evaluate(() => ({
    frames: [...document.querySelectorAll('#film .film-frame')].map((f) => f.getAttribute('data-scene')),
    captions: [...document.querySelectorAll('#film .film-cap')].map((c) => c.querySelector('.film-cap-title')!.textContent!.replace(/\s+/g, ' ').trim()),
    durations: [...new Set(document.getAnimations().map((a) => (a.effect as KeyframeEffect).getTiming().duration))],
  }));
  expect(r.frames).toEqual(SCENES.map((s) => s.scene));
  expect(r.captions).toEqual([
    'Anyone can start a community',
    'A community can hold groups that decide for themselves',
    'Members propose and the community decides',
    'Nothing passes until enough members sign',
    'Every member can appeal to the whole community',
    'The makers of Pubstad cannot rewrite the record either',
    'No company holds your account',
    'A community outlives its app and that includes ours',
    'Members open their community in another app',
  ]);
  expect(r.durations, 'every animation of the film lasts 47 s').toEqual([47000]);
});

test('each scene of the film shows its frame and its caption at its time', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(HOME);
  for (const s of SCENES) {
    for (const [k, t] of s.at.entries()) {
      const seen = await page.evaluate((ms) => {
        for (const a of document.getAnimations()) {
          a.pause();
          a.currentTime = ms;
        }
        const shown = (e: Element) => Number(getComputedStyle(e).opacity) > 0.99;
        return {
          frames: [...document.querySelectorAll('#film .film-frame')].filter(shown).map((f) => f.getAttribute('data-scene')),
          captions: [...document.querySelectorAll('#film .film-cap')].map((c, i) => (shown(c) ? i : -1)).filter((i) => i >= 0),
        };
      }, t * 1000);
      expect(seen.frames, `at ${t} s only the frame ${s.scene} shows`).toEqual([s.scene]);
      const c = s.caption[k];
      expect(seen.captions, `at ${t} s the caption ${c === null ? 'of no scene' : c + 1} shows`).toEqual(c === null ? [] : [c]);
    }
  }
});

test('the scenes of the film show the 6 groups, the 6 towns and the community in another app', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(HOME);
  const r = await page.evaluate((groups) => {
    const frame = (s: string) => document.querySelector(`#film [data-scene="${s}"]`) as HTMLElement;
    const text = (s: string) => frame(s).textContent!.replace(/\s+/g, ' ');
    // The order of the group names in a part of a frame.
    const order = (el: Element) => {
      const t = el.textContent!;
      return groups.map((g) => ({ g, at: t.indexOf(g) })).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at).map((x) => x.g);
    };
    const home = frame('home');
    return {
      homeSidebar: order(home.querySelector('aside')!),
      homeCards: order(home.querySelector('main')!),
      // The sidebar of a frame: an aside in the newer scenes, the first column (.f5) in the older scenes.
      sidebars: Object.fromEntries(['talk', 'appeal', 'record', 'you', 'leave-a'].map((s) => [s, order(frame(s).querySelector('aside') ?? frame(s).querySelector('.f5')!)])),
      towns: text('towns'),
      leaveA: text('leave-a'),
      leaveB: text('leave-b'),
      // The title bar of the window is the first row of part B and its first span is the window title.
      title: frame('leave-b').firstElementChild!.firstElementChild!.querySelector('span')!.textContent!.replace(/\s+/g, ' ').trim(),
      signatureSets: frame('leave-b').querySelectorAll('[data-signatures]').length,
      townSets: frame('towns').querySelectorAll('[data-signatures]').length,
      all: document.querySelector('#film .film-stage')!.textContent!,
    };
  }, GROUPS);
  expect(r.homeSidebar, 'the first scene lists the 6 groups in its sidebar').toEqual(GROUPS);
  expect(r.homeCards, 'the first scene shows the 6 groups as cards in this order').toEqual(GROUPS);
  for (const [s, list] of Object.entries(r.sidebars)) expect(list, `the sidebar of the scene ${s} lists the 6 groups`).toEqual(GROUPS);
  // The second scene follows FilmTowns: the network overview and its 6 towns.
  for (const t of ['Flood Relief Network', 'The 6 towns of the network', '214 volunteers', 'Hill End', 'Mill Lane', 'Northgate', 'Riverside', 'Old Quay', 'Elm Bridge', 'Send the next $40,000 from the relief fund to Hill End where the river broke its bank']) expect(r.towns).toContain(t);
  expect(r.townSets, 'the 6 towns are 6 sets of signature squares').toBe(6);
  // The new last scene: part A follows FilmLeaveA, part B follows FilmLeaveB and names no app.
  for (const t of ['Pubstad has closed', 'Riders Forum', 'Open in another app']) expect(r.leaveA).toContain(t);
  expect(r.title, 'the window title of part B').toBe('Another app that runs protocol0');
  // The decisions carry the titles they have in the record of the app.
  for (const t of ['Riders Forum', "End the pause, on Finn's appeal", "Pause Finn's posting for 30 days", 'Add rule 3 on home addresses', '151 of 300 riders signed', 'The record matches']) expect(r.leaveB).toContain(t);
  expect(r.signatureSets, 'part B shows the 12 moderators and the 300 riders as signature squares').toBe(2);
  expect(r.all, 'no scene of the film shows an email').not.toMatch(/@|email/i);
});

// ----- The words of each scene follow the app's words for the same screen (pubstad/src/words/en.ts, the
// example groups of pubstad/src/main/seed.ts and the screens in docs/screens/). The app is the truth, so each scene
// holds these lines of the app, and the lines that the app never shows are gone.
const APP_LINES: Record<string, string[]> = {
  home: [
    'Network decision 9 has 3 of 6 towns and your town is missing.',
    'Decision 14 has 37 of the 40 signatures it needs, and yours is missing.',
    'Decision 6 has 98 of the 113 signatures it needs, and yours is missing.',
    'An online group of 300 delivery riders in 1 city, with 12 moderators',
    'The moderators decide on a pause, and 6 of 12 have signed.',
    'You are a moderator, and your signature is missing.',
    'Mia asks to join, and 5 of 12 members have signed.',
    'A group of 5 members inside a network of 5 groups',
    'Network decision 4. Put parcel-refund.example on the shared list of scam sites.',
    '2 of 5 groups have signed, and yours is missing.',
    'Sign network decision 9 and 3 more',
  ],
  towns: [
    'The next open decision ends on 4 December.',
    'Entries in the record1,262',
    'Decisions 9, 10, 11 and 1 more',
    'Keep 400 sandbags in every town from October to March',
    'Change Article 3 so that spending more than $2,000 needs a network decision',
    'Boat rota for the week of 30 November',
    'The Boat crews team, needs 7',
  ],
  talk: [
    'Closed sub chat with 12 members, and you are 1 of them',
    'Finn cannot post for 30 days',
    'Finn can still read, and can appeal to all members.',
    '7 of 12 moderators signed the pause.',
    'Rule 3 forbids home addresses. I propose a pause of 30 days.',
    'You signed and 7 of 12 have signed, so the pause is decided.',
  ],
  appeal: [
    'Objection to decision 2 of the Moderators team. It was decided today.',
    "End the pause, on Finn's appeal",
    'of 300 members have signed and it needed 151.',
    'The change is now in the record.',
    'It undoes decision 2 because 151 signatures were reached.',
    'All 300 members can sign an objection, even when a team made the decision.',
  ],
  record: [
    'Entry 566 no longer matches its code 30212d. 5 of 5 copies refuse the change and name the computer that sent it.',
    'Entry number 566 with code 30212d: its content no longer matches its code, so it was changed.',
  ],
  you: [
    'This computer made your key on 30 November 2026 and it never leaves your computers.',
    'A Mac that holds the key in its key store',
    'If you lose this computer',
    'Anyone who has these words can use your key, so never type them into a website or a chat.',
  ],
};
const GONE = [
  'Closing the bay to nets has 37 of 60 signatures',
  'Selling the north field has 98 of 150 signatures',
  'A pause waits for your signature in Moderators.',
  'Pay $900 for fuel',
  'Buy 400 sandbags for Old Quay',
  'of 12 signed and the team decided it today.',
  'You signed so 7 of 12 moderators have decided the pause.',
  'Nobody can take a signature back once it is in the record.',
  'The forum decided the appeal so Finn can post again from today.',
  'so someone changed it.',
  'If you lose this Mac',
  'The riders wrote this rule when they started the forum.',
];

test('the words of each scene of the film follow the words of the app', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(HOME);
  const texts: Record<string, string> = await page.evaluate(
    (scenes) => Object.fromEntries(scenes.map((s) => [s, document.querySelector(`#film [data-scene="${s}"]`)!.textContent!.replace(/\s+/g, ' ')])),
    [...Object.keys(APP_LINES), 'leave-a', 'leave-b'],
  );
  for (const [scene, list] of Object.entries(APP_LINES)) for (const t of list) expect(texts[scene], `the scene ${scene} says "${t}" as the app does`).toContain(t);
  // The appeal stands behind the notice of part A, with the same words as in the appeal scene.
  for (const t of APP_LINES.appeal) expect(texts['leave-a'], `part A says "${t}" as the app does`).toContain(t);
  const all = Object.values(texts).join(' ');
  for (const t of GONE) expect(all, `no scene says "${t}", which the app never shows`).not.toContain(t);
});

const SHOTS = join(SITES, 'shots');
for (const p of sitePages()) {
  test(`screenshots of ${p.name}`, async ({ page }) => {
    mkdirSync(SHOTS, { recursive: true });
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(p.url);
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: join(SHOTS, `${p.name}-${width}.png`), fullPage: true });
    }
  });
}
