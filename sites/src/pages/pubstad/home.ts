// pubstad.com home. Follows FinalPubstad.html (1440) and FinalPubstadPhone.html (390), part by part.
// The words are in src/words/pubstad.ts and the pictures in src/art/pubstad-home.ts. The styles are in src/css/pages/home.css.
import type { Page } from '../../lib/types.ts';
import { esc, icon, mark, siteHref, cfg, soonLabel } from '../../lib/html.ts';
import { home as W, windowsSoon } from '../../words/pubstad.ts';
import { withTownCols } from '../../lib/towns.ts';
import { FILM_SCREEN, FILM_CAPTION_CLASSES, FILM_TOOLS_CLASS, ART_RIGHTS, ART_KITS, DRAWING_WIDE, DRAWING_NARROW } from '../../art/pubstad-home.ts';

const laptop = (color: string) => icon('laptop', { size: 16, color, stroke: 1.6 });

/** The icon of each of the 6 rights, standing alone in its colour. */
const RIGHT_ICONS: [string, string][] = [
  ['plus', '#0f766e'],
  ['file-text', '#a16207'],
  ['check', '#1b32d1'],
  ['users', '#7c3aed'],
  ['clock', '#c2410c'],
  ['corner-up-left', '#be185d'],
];
const KIT_ICONS: [string, string][] = [
  ['message-square', '#16803c'],
  ['square-check', '#1b32d1'],
  ['file-text', '#a16207'],
];
const PILOT_ICONS: [string, string][] = [
  ['users', '#7c3aed'],
  ['lock', '#0f766e'],
  ['layout-grid', '#1b32d1'],
  ['shield', '#0369a1'],
];
const LIMIT_ICONS: [string, string][] = [
  ['eye-off', '#5a5d6a'],
  ['clock', '#5a5d6a'],
  ['laptop', '#5a5d6a'],
];

function filmBar(): string {
  const caps = W.film.captions
    .map(
      (c, i) =>
        `<div class="${FILM_CAPTION_CLASSES[i]}"><div class="film-cap-in"><p class="film-cap-title">${esc(c.title)}</p><p class="film-cap-desc">${esc(c.text)}</p></div></div>`,
    )
    .join('');
  const tools = `<div class="${FILM_TOOLS_CLASS}">${icon('rotate-ccw', { size: 18, color: '#5a5d6a', stroke: 1.8 })}${icon('volume-x', { size: 18, color: '#5a5d6a', stroke: 1.8 })}</div>`;
  return `<div class="film-bar">${caps}${tools}</div>`;
}

function hero(): string {
  const h = W.hero;
  return `<section class="hero" id="film">
<div class="hero-copy">
<p class="hero-line">${mark('protocol0', 26)}<span>${esc(h.line)}</span></p>
<h1>${esc(h.title)}</h1>
<p class="hero-lead">${esc(h.lead)}</p>
<div class="btn-pair">
<a class="btn btn-red btn-lg" href="/download/">${laptop('#ffffff')}${esc(h.mac)}</a>
${cfg('releases.windows') ? `<a class="btn btn-line btn-lg" href="/download/">${laptop('#31333f')}${esc(h.windows)}</a>` : soonLabel(windowsSoon, 'btn-lg')}
</div>
<p class="hero-hint">${esc(h.hint)}</p>
</div>
<div class="hero-film">
<div class="film" role="group" aria-label="${esc(W.film.label)}">
<div class="film-screen">${FILM_SCREEN}</div>
${filmBar()}
</div>
</div>
</section>`;
}

/** The drawing of a case: 2 rows of 5 moderators (Reddit) or 4 deleted messages (Yahoo Groups). */
function caseArt(i: number, labels: string[]): string {
  if (i === 0) {
    const row = (color: string) => Array.from({ length: 5 }, () => icon('user', { size: 22, color, stroke: 1.8 })).join('');
    return `<div class="case-art-in">
<p class="case-label">${esc(labels[0])}</p>
<div class="case-people case-people-old">${row('#8b8e98')}</div>
<p class="case-label case-label-now">${esc(labels[1])}</p>
<div class="case-people">${row('#31333f')}</div>
</div>`;
  }
  const lines = [88, 70, 80, 56].map((w) => `<li><i class="msg-dot"></i><i class="msg-line msg-${w}"></i></li>`).join('');
  return `<div class="case-art-in">
<p class="case-label">${esc(labels[0])}</p>
<ul class="msgs">${lines}</ul>
<p class="case-label case-label-now">${esc(labels[1])}</p>
</div>`;
}

/** The logo of a case, from the site's own files, at its height in px; the width follows from the file. */
function caseLogo(l: { file: string; alt: string; width: number; height: number }, cls: string): string {
  return `<img class="case-logo ${cls}" data-case-logo="${esc(l.alt)}" src="/assets/logos/${esc(l.file)}" alt="${esc(l.alt)}" width="${l.width}" height="${l.height}">`;
}

/** The part that shows how a platform can take a community away from its members (WhyPubstad.html). */
function why(): string {
  const w = W.why;
  const cases = w.cases
    .map(
      (c, i) => `<article class="case">
<div class="case-head"><p class="case-name">${caseLogo(c.logo, 'case-logo-head')}${c.logo.word ? `<span class="case-logo-word">${esc(c.logo.word)}</span>` : ''}</p><p class="case-when">${esc(c.when)}</p></div>
<div class="case-art">${caseArt(i, c.art)}</div>
<div class="case-body">
<h3 class="case-title">${esc(c.title)}</h3>
<p class="case-meta">${caseLogo(c.logo, 'case-logo-meta')}${c.logo.word ? `<span class="case-meta-word">${esc(c.logo.word)}</span> ` : ''}<span class="case-meta-when">${esc(c.when)}</span></p>
<p class="case-text">${esc(c.text)}</p>
<p class="case-link"><a href="${esc(c.href)}" data-source="${esc(c.name)}">${esc(c.link)}${icon('external-link', { size: 14, color: '#31333f', stroke: 1.8 })}</a></p>
</div>
</article>`,
    )
    .join('\n');
  const laptops = Array.from({ length: 5 }, () => icon('laptop', { size: 26, color: '#1b32d1', stroke: 1.8 })).join('');
  return `<section class="sec sec-band why" id="why">
<div class="why-head">
<h2>${esc(w.title)}</h2>
<p class="lead">${esc(w.lead)}</p>
</div>
<div class="why-cases">
${cases}
</div>
<div class="why-ties" aria-hidden="true"><i></i><i></i></div>
<div class="why-p0">
<div class="why-p0-art">
<p class="why-gone">${icon('monitor-off', { size: 28, color: '#8b8e98', stroke: 1.8 })}<span class="case-label">${esc(w.gone)}</span></p>
<p class="case-label case-label-now why-copies-label">${esc(w.copies)}</p>
<div class="why-copies">${laptops}</div>
</div>
<div class="why-p0-text">
<h3 class="why-p0-title">${mark('protocol0', 28)}<span>${esc(w.p0Title)}</span></h3>
<p>${esc(w.p0Text)}</p>
</div>
</div>
<p class="why-stands"><strong>${esc(w.standsLabel)}</strong> ${esc(w.stands)}</p>
</section>`;
}

/** The first group: 6 facts from its record, in the card pattern of the limits part. */
function firstGroup(): string {
  const g = W.firstGroup;
  const items = g.items
    .map(
      (it) => `<article class="limit">
<h3>${esc(it.title)}</h3>
<p>${esc(it.text)}</p>
</article>`,
    )
    .join('\n');
  return `<section class="sec sec-white" id="first-group">
<h2>${esc(g.title)}</h2>
<p class="lead">${esc(g.lead)}</p>
<div class="limits-grid">
${items}
</div>
</section>`;
}

function rights(): string {
  const r = W.rights;
  const cards = r.items
    .map(
      (it, i) => `<article class="right">
${ART_RIGHTS[i]}
<h3 class="right-title"><span class="ico">${icon(RIGHT_ICONS[i][0], { size: 26, color: RIGHT_ICONS[i][1], stroke: 2.1 })}</span><span>${esc(it.title)}</span></h3>
<p>${esc(it.text)}</p>
</article>`,
    )
    .join('\n');
  return `<section class="sec sec-pale" id="rights">
<h2>${esc(r.title)}</h2>
<p class="lead">${esc(r.lead)}</p>
<div class="rights-grid">
${cards}
</div>
</section>`;
}

function apps(): string {
  const a = W.apps;
  const build = (cls: string, wrap: string) =>
    `<${wrap} class="${cls}"><a class="btn btn-line btn-build" href="${esc(siteHref('protocol0', '/docs/', 'pubstad'))}">${esc(a.button)}</a></${wrap}>`;
  const list = a.labels.map((l) => `<li><p class="dl-title">${esc(l.title)}</p><p class="dl-text">${esc(l.text)}</p></li>`).join('');
  return `<section class="sec sec-white" id="apps">
<div class="apps-head">
<div>
<h2>${esc(a.title)}</h2>
<p class="lead">${esc(a.lead)}</p>
</div>
${build('apps-top', 'p')}
</div>
<figure class="drawing-wrap">
${DRAWING_WIDE}
${DRAWING_NARROW}
</figure>
<ul class="drawing-list">${list}</ul>
${build('apps-actions', 'p')}
</section>`;
}

function kits(): string {
  const k = W.kits;
  const items = k.items
    .map(
      (it, i) => `<li class="kit">
<div class="kit-art">${ART_KITS[i]}</div>
<article class="kit-text">
<h3 class="kit-title">${icon(KIT_ICONS[i][0], { size: 22, color: KIT_ICONS[i][1], stroke: 1.8 })}<span>${esc(it.title)}</span></h3>
<p>${esc(it.text)}</p>
</article>
</li>`,
    )
    .join('\n');
  return `<section class="sec sec-band" id="kits">
<div class="kits">
<div class="kits-intro">
<h2>${esc(k.title)}</h2>
<p class="lead">${esc(k.lead)}</p>
</div>
<ul class="kit-list">
${items}
</ul>
</div>
</section>`;
}

function pilot(): string {
  const p = W.pilot;
  const buttons = (cls: string) => `<div class="btn-stack ${cls}">
<a class="btn btn-red btn-lg" href="/pilot/">${esc(p.ask)}</a>
<a class="btn btn-line btn-lg" href="/pilot/">${icon('file-text', { size: 16, color: '#31333f', stroke: 1.6 })}${esc(p.consent)}</a>
</div>`;
  const means = p.means
    .map((t, i) => `<li><span class="ico">${icon(PILOT_ICONS[i][0], { size: 26, color: PILOT_ICONS[i][1], stroke: 2.1 })}</span><p>${esc(t)}</p></li>`)
    .join('\n');
  return `<section class="sec sec-white" id="pilot">
<div class="pilot">
<div class="pilot-intro">
<h2>${esc(p.title)}</h2>
<p class="lead">${esc(p.lead)}</p>
${buttons('pilot-first')}
</div>
<div class="pilot-means">
<h3>${esc(p.meansTitle)}</h3>
<ul class="pilot-list">
${means}
</ul>
<p class="pilot-note">${esc(p.note)}</p>
${buttons('pilot-actions')}
</div>
</div>
</section>`;
}

function limits(): string {
  const l = W.limits;
  const items = l.items
    .map(
      (it, i) => `<article class="limit">
<span class="ico">${icon(LIMIT_ICONS[i][0], { size: 28, color: LIMIT_ICONS[i][1], stroke: 2.1 })}</span>
<h3>${esc(it.title)}</h3>
<p>${esc(it.text)}</p>
</article>`,
    )
    .join('\n');
  return `<section class="sec sec-band" id="limits">
<h2>${esc(l.title)}</h2>
<p class="lead">${esc(l.lead)}</p>
<div class="limits-grid">
${items}
</div>
<p class="limits-more"><a href="${esc(siteHref('protocol0', '/#limits', 'pubstad'))}">${esc(l.more)}</a></p>
</section>`;
}

function closing(): string {
  const c = W.closing;
  return `<section class="closing dark">
<h2>${esc(c.title)}</h2>
<p class="lead">${esc(c.lead)}</p>
<div class="btn-pair">
<a class="btn btn-red btn-lg" href="/download/">${laptop('#ffffff')}${esc(c.mac)}</a>
${cfg('releases.windows') ? `<a class="btn btn-line-dark btn-lg" href="/download/">${laptop('#ffffff')}${esc(c.windows)}</a>` : soonLabel(windowsSoon, 'btn-lg btn-soon-dark')}
</div>
<p class="closing-note">${esc(c.note)}</p>
</section>`;
}

export default {
  site: 'pubstad',
  path: '/',
  title: W.title,
  description: W.description,
  css: ['home.css', 'home-why.css'],
  footer: 'full',
  // Every town block takes the width of the app (sites/src/lib/towns.ts).
  body: () => withTownCols([hero(), why(), firstGroup(), rights(), apps(), kits(), pilot(), limits(), closing()].join('\n')),
} satisfies Page;
