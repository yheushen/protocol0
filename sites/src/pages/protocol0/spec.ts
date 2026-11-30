// protocol0.org: the specification, the home page. Follows FinalProtocol0.html (1440) and FinalProtocol0Phone.html (390).
import type { Page } from '../../lib/types.ts';
import { esc, icon, sq, code, output, cfgLink } from '../../lib/html.ts';
import { VERSION, rules, attackFile, attackCount } from '../../lib/protocol.ts';
import { spec as W, tests as T } from '../../words/protocol0.ts';

// The drawing of protocol0 and its apps, lifted from the boards. The wide one holds its labels. The narrow one has none
// and the page shows the labels as a list below it.
const SVG_WIDE = String.raw`<svg width="1000" height="712" viewBox="0 0 1000 712" role="img" aria-label="Pubstad, the tiny example and your app stand as blocks on protocol0" class="draw-svg"><polygon points="12.9,268.0 761.2,700.0 761.2,676.6 12.9,244.6" fill="#c9d1f5" stroke="#a9b4ee" stroke-width="1" stroke-linejoin="round"/><polygon points="948.2,592.0 761.2,700.0 761.2,676.6 948.2,568.6" fill="#b3bff0" stroke="#a9b4ee" stroke-width="1" stroke-linejoin="round"/><polygon points="200.0,136.6 948.2,568.6 761.2,676.6 12.9,244.6" fill="#e8ecfc" stroke="#a9b4ee" stroke-width="1" stroke-linejoin="round"/><g transform="matrix(0.7794 0.4500 -0.7794 0.4500 200.0 136.6)"><rect x="24" y="200" width="30" height="30" fill="#1b32d1"/><text x="39" y="221" text-anchor="middle" font-family="Source Code Pro, ui-monospace, Menlo, Consolas, monospace" font-weight="500" font-size="15" fill="#ffffff">p0</text><text x="66" y="225" font-family="Source Code Pro, ui-monospace, Menlo, Consolas, monospace" font-weight="500" font-size="26" fill="#31333f">protocol0</text></g><polygon points="79.2,242.4 250.7,341.4 250.7,269.4 79.2,170.3" fill="#eef0f4" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round"/><polygon points="367.6,273.9 250.7,341.4 250.7,269.4 367.6,201.8" fill="#e2e5eb" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round"/><polygon points="196.1,102.8 367.6,201.8 250.7,269.4 79.2,170.3" fill="#ffffff" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round"/><g transform="matrix(0.7794 0.4500 -0.7794 0.4500 196.1 102.8)"><rect x="22" y="42" width="18" height="18" fill="#1b32d1"/><rect x="45" y="42" width="18" height="18" fill="#1b32d1"/><rect x="68" y="42" width="18" height="18" fill="#1b32d1"/><rect x="22" y="65" width="18" height="18" fill="#1b32d1"/><rect x="45" y="65" width="18" height="18" fill="#1b32d1"/><rect x="68" y="65" width="17" height="17" fill="#ffffff" stroke="#8b8e98" stroke-width="1.4"/><rect x="22" y="88" width="17" height="17" fill="#ffffff" stroke="#8b8e98" stroke-width="1.4"/><rect x="45" y="88" width="17" height="17" fill="#ffffff" stroke="#8b8e98" stroke-width="1.4"/><rect x="68" y="88" width="17" height="17" fill="#ffffff" stroke="#8b8e98" stroke-width="1.4"/><text x="22" y="138" font-family="Source Sans 3, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-weight="700" font-size="26" fill="#31333f">Pubstad</text></g><polygon points="336.4,390.9 507.9,489.9 507.9,417.9 336.4,318.9" fill="#eef0f4" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round"/><polygon points="624.8,422.4 507.9,489.9 507.9,417.9 624.8,350.4" fill="#e2e5eb" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round"/><polygon points="453.3,251.4 624.8,350.4 507.9,417.9 336.4,318.9" fill="#ffffff" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round"/><g transform="matrix(0.7794 0.4500 -0.7794 0.4500 453.3 251.4)"><rect x="22" y="42" width="66" height="66" fill="#e3f4f1"/><rect x="25.0" y="45.0" width="12" height="12" fill="#0f766e"/><rect x="73.0" y="45.0" width="12" height="12" fill="#0f766e"/><rect x="25.0" y="57.0" width="12" height="12" fill="#0f766e"/><rect x="73.0" y="57.0" width="12" height="12" fill="#0f766e"/><rect x="37.0" y="57.0" width="12" height="12" fill="#0f766e"/><rect x="61.0" y="57.0" width="12" height="12" fill="#0f766e"/><rect x="49.0" y="57.0" width="12" height="12" fill="#0f766e"/><rect x="37.0" y="69.0" width="12" height="12" fill="#0f766e"/><rect x="61.0" y="69.0" width="12" height="12" fill="#0f766e"/><rect x="37.0" y="81.0" width="12" height="12" fill="#0f766e"/><rect x="61.0" y="81.0" width="12" height="12" fill="#0f766e"/><text x="22" y="138" font-family="Source Sans 3, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-weight="700" font-size="26" fill="#31333f">Tiny example</text></g><polygon points="593.6,539.4 765.1,638.4 765.1,566.4 593.6,467.4" fill="rgba(255,255,255,0.4)" stroke="#5a5d6a" stroke-width="1" stroke-dasharray="5 4" stroke-linejoin="round"/><polygon points="882.0,570.9 765.1,638.4 765.1,566.4 882.0,498.9" fill="rgba(255,255,255,0.4)" stroke="#5a5d6a" stroke-width="1" stroke-dasharray="5 4" stroke-linejoin="round"/><polygon points="710.5,399.9 882.0,498.9 765.1,566.4 593.6,467.4" fill="rgba(255,255,255,0.6)" stroke="#5a5d6a" stroke-width="1" stroke-dasharray="5 4" stroke-linejoin="round"/><g transform="matrix(0.7794 0.4500 -0.7794 0.4500 710.5 399.9)"><rect x="22" y="42" width="66" height="66" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-dasharray="5 4"/><path d="M55 60v30M40 75h30" stroke="#5a5d6a" stroke-width="2"/><text x="22" y="138" font-family="Source Sans 3, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-weight="700" font-size="26" fill="#31333f">Your app</text></g><line x1="223.4" y1="84" x2="223.4" y2="186.1" stroke="#5a5d6a" stroke-width="1"/><circle cx="223.4" cy="186.1" r="3" fill="#31333f"/><text x="222.4" y="22" font-family="Source Sans 3, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="15.5" font-weight="700" fill="#31333f">Pubstad</text><text x="222.4" y="44" font-family="Source Sans 3, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="13.5" fill="#5a5d6a">This desktop app gives a</text><text x="222.4" y="63" font-family="Source Sans 3, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="13.5" fill="#5a5d6a">community talk, decide and keep.</text><line x1="480.6" y1="84" x2="480.6" y2="334.6" stroke="#5a5d6a" stroke-width="1"/><circle cx="480.6" cy="334.6" r="3" fill="#31333f"/><text x="479.6" y="22" font-family="Source Sans 3, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="15.5" font-weight="700" fill="#31333f">Tiny example</text><text x="479.6" y="44" font-family="Source Sans 3, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="13.5" fill="#5a5d6a">This small program shows another</text><text x="479.6" y="63" font-family="Source Sans 3, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="13.5" fill="#5a5d6a">maker how to build on protocol0.</text><line x1="737.8" y1="84" x2="737.8" y2="483.1" stroke="#5a5d6a" stroke-width="1"/><circle cx="737.8" cy="483.1" r="3" fill="#31333f"/><text x="736.8" y="22" font-family="Source Sans 3, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="15.5" font-weight="700" fill="#31333f">Your app</text><text x="736.8" y="44" font-family="Source Sans 3, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="13.5" fill="#5a5d6a">Any maker can build an app</text><text x="736.8" y="63" font-family="Source Sans 3, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="13.5" fill="#5a5d6a">on protocol0 without asking us.</text><line x1="24.6" y1="84" x2="24.6" y2="246.9" stroke="#5a5d6a" stroke-width="1"/><circle cx="24.6" cy="246.9" r="3" fill="#31333f"/><text x="23.6" y="22" font-family="Source Sans 3, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="15.5" font-weight="700" fill="#31333f">protocol0</text><text x="23.6" y="44" font-family="Source Sans 3, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="13.5" fill="#5a5d6a">Every app above runs on</text><text x="23.6" y="63" font-family="Source Sans 3, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="13.5" fill="#5a5d6a">the same open protocol.</text></svg>`;
const SVG_NARROW = String.raw`<svg width="342" height="238" viewBox="0 0 342 238" role="img" aria-label="Pubstad, the tiny example and your app stand as blocks on protocol0" class="draw-svg"><polygon points="2.1,70.1 272.2,226.1 272.2,217.7 2.1,61.7" fill="#c9d1f5" stroke="#a9b4ee" stroke-width="1" stroke-linejoin="round"/><polygon points="339.8,187.1 272.2,226.1 272.2,217.7 339.8,178.7" fill="#b3bff0" stroke="#a9b4ee" stroke-width="1" stroke-linejoin="round"/><polygon points="69.6,22.7 339.8,178.7 272.2,217.7 2.1,61.7" fill="#e8ecfc" stroke="#a9b4ee" stroke-width="1" stroke-linejoin="round"/><g transform="matrix(0.2815 0.1625 -0.2815 0.1625 69.6 22.7)"><rect x="24" y="200" width="30" height="30" fill="#1b32d1"/><text x="39" y="221" text-anchor="middle" font-family="Source Code Pro, ui-monospace, Menlo, Consolas, monospace" font-weight="500" font-size="15" fill="#ffffff">p0</text><text x="66" y="225" font-family="Source Code Pro, ui-monospace, Menlo, Consolas, monospace" font-weight="500" font-size="32" fill="#31333f">protocol0</text></g><polygon points="26.0,60.8 87.9,96.6 87.9,70.6 26.0,34.8" fill="#eef0f4" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round"/><polygon points="130.1,72.2 87.9,96.6 87.9,70.6 130.1,46.2" fill="#e2e5eb" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round"/><polygon points="68.2,10.5 130.1,46.2 87.9,70.6 26.0,34.8" fill="#ffffff" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round"/><g transform="matrix(0.2815 0.1625 -0.2815 0.1625 68.2 10.5)"><rect x="22" y="42" width="18" height="18" fill="#1b32d1"/><rect x="45" y="42" width="18" height="18" fill="#1b32d1"/><rect x="68" y="42" width="18" height="18" fill="#1b32d1"/><rect x="22" y="65" width="18" height="18" fill="#1b32d1"/><rect x="45" y="65" width="18" height="18" fill="#1b32d1"/><rect x="68" y="65" width="17" height="17" fill="#ffffff" stroke="#8b8e98" stroke-width="1.4"/><rect x="22" y="88" width="17" height="17" fill="#ffffff" stroke="#8b8e98" stroke-width="1.4"/><rect x="45" y="88" width="17" height="17" fill="#ffffff" stroke="#8b8e98" stroke-width="1.4"/><rect x="68" y="88" width="17" height="17" fill="#ffffff" stroke="#8b8e98" stroke-width="1.4"/><text x="22" y="138" font-family="Source Sans 3, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-weight="700" font-size="32" fill="#31333f">Pubstad</text></g><polygon points="118.9,114.5 180.8,150.2 180.8,124.2 118.9,88.5" fill="#eef0f4" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round"/><polygon points="223.0,125.8 180.8,150.2 180.8,124.2 223.0,99.8" fill="#e2e5eb" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round"/><polygon points="161.1,64.1 223.0,99.8 180.8,124.2 118.9,88.5" fill="#ffffff" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round"/><g transform="matrix(0.2815 0.1625 -0.2815 0.1625 161.1 64.1)"><rect x="22" y="42" width="66" height="66" fill="#e3f4f1"/><rect x="25.0" y="45.0" width="12" height="12" fill="#0f766e"/><rect x="73.0" y="45.0" width="12" height="12" fill="#0f766e"/><rect x="25.0" y="57.0" width="12" height="12" fill="#0f766e"/><rect x="73.0" y="57.0" width="12" height="12" fill="#0f766e"/><rect x="37.0" y="57.0" width="12" height="12" fill="#0f766e"/><rect x="61.0" y="57.0" width="12" height="12" fill="#0f766e"/><rect x="49.0" y="57.0" width="12" height="12" fill="#0f766e"/><rect x="37.0" y="69.0" width="12" height="12" fill="#0f766e"/><rect x="61.0" y="69.0" width="12" height="12" fill="#0f766e"/><rect x="37.0" y="81.0" width="12" height="12" fill="#0f766e"/><rect x="61.0" y="81.0" width="12" height="12" fill="#0f766e"/><text x="22" y="138" font-family="Source Sans 3, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-weight="700" font-size="32" fill="#31333f">Tiny example</text></g><polygon points="211.7,168.1 273.7,203.8 273.7,177.8 211.7,142.1" fill="rgba(255,255,255,0.4)" stroke="#5a5d6a" stroke-width="1" stroke-dasharray="5 4" stroke-linejoin="round"/><polygon points="315.9,179.5 273.7,203.8 273.7,177.8 315.9,153.5" fill="rgba(255,255,255,0.4)" stroke="#5a5d6a" stroke-width="1" stroke-dasharray="5 4" stroke-linejoin="round"/><polygon points="253.9,117.7 315.9,153.5 273.7,177.8 211.7,142.1" fill="rgba(255,255,255,0.6)" stroke="#5a5d6a" stroke-width="1" stroke-dasharray="5 4" stroke-linejoin="round"/><g transform="matrix(0.2815 0.1625 -0.2815 0.1625 253.9 117.7)"><rect x="22" y="42" width="66" height="66" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-dasharray="5 4"/><path d="M55 60v30M40 75h30" stroke="#5a5d6a" stroke-width="2"/><text x="22" y="138" font-family="Source Sans 3, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-weight="700" font-size="32" fill="#31333f">Your app</text></g></svg>`;

const SECTION_IDS = ['why', 'quick-start', 'rules', 'record', 'copies', 'tests', 'apps', 'policykit', 'limits'] as const;
const SECTION_KEYS = ['why', 'quick', 'rules', 'record', 'copies', 'tests', 'apps', 'policykit', 'limits'] as const;

/** The head of a numbered section: a blue square with its number (its place in SECTION_KEYS), then the title. */
function head(key: (typeof SECTION_KEYS)[number]): string {
  return `<h2 class="sec-h">${sq(SECTION_KEYS.indexOf(key) + 1, 34)}<span>${esc(W.sections[key])}</span></h2>`;
}

function index(): string {
  const items = SECTION_KEYS.map((k, i) => `<li><a href="#${SECTION_IDS[i]}">${sq(i + 1, 22)}<span>${esc(W.sections[k])}</span></a></li>`).join('');
  const l = W.indexLinks;
  return `<aside class="idx"><nav data-sticky aria-label="${esc(W.indexAria)}">
<p class="idx-title">${esc(W.indexTitle)}</p>
<ol class="idx-list">${items}</ol>
<ul class="idx-more">
<li class="first"><a href="/docs/">${esc(l.docs)}</a></li>
<li>${cfgLink('github', l.github)}</li>
<li>${cfgLink('npm', l.npm)}</li>
<li><a href="/tests/#run">${esc(l.tests)}</a></li>
<li>${cfgLink('github', l.releases, { suffix: '/releases' })}</li>
<li><a href="/threat-model/">${esc(l.threat)}</a></li>
<li><a href="/security/">${esc(l.security)}</a></li>
</ul>
</nav></aside>`;
}

/** A terminal box: a dark-on-white box of monospace lines with a copy button for the command. */
function terminal(lines: string, copyText: string, o: { cls?: string; bar?: boolean } = {}): string {
  const btn = `<button type="button" class="copy" data-copy data-copy-text="${esc(copyText)}">${icon('copy', { size: 15 })}<span>Copy</span></button>`;
  const bar = o.bar ? `<div class="tbar" aria-hidden="true"><i></i><i></i><i></i></div>` : '';
  return `<figure class="code term${o.cls ? ' ' + o.cls : ''}">${bar}${btn}<pre><code>${lines}</code></pre></figure>`;
}

function hero(): string {
  const lines = W.heroTerminal.map((c) => `<span class="ln"><span class="dim">$</span> ${esc(c)}</span>`).join('') + `<span class="ln ok">${esc(W.attacksDone(attackCount()))}</span>`;
  return `<section class="band b-white hero" id="top">
<div class="cols">
<div class="hero-text">
<p class="kicker mono">${esc(W.versionLine)} ${esc(VERSION.version)}</p>
<p class="sub">${esc(W.kicker)}</p>
<h1>${esc(W.h1)}</h1>
<p class="intro">${esc(W.intro)}</p>
<div class="btns">
<a class="btn btn-red btn-lg" href="/docs/">${esc(W.getStarted)}</a>
<a class="btn btn-line btn-lg" href="/tests/#run">${icon('shield', { size: 16, stroke: 1.6 })}${esc(W.runTests)}</a>
</div>
</div>
<div class="side">${terminal(lines, W.heroTerminal.join('\n'))}</div>
</div>
</section>`;
}

const QUICKSTART = `
import { ready, newKeyPair, publicOf, Copy, HttpRelay, sync } from 'protocol0'

await ready()
const bob = newKeyPair()
const cat = newKeyPair()

const relief = Copy.start({
  key: newKeyPair(),
  me: { name: 'Ann' },
  name: 'Flood Relief Network',
  founders: [
    { name: 'Bob', key: publicOf(bob) },
    { name: 'Cat', key: publicOf(cat) },
  ],
  pages: [{ id: 'fund', name: 'Relief fund', content: 'The fund holds $90,000.' }],
})

const code = relief.propose({
  title: 'Send $40,000 to Hill End',
  change: { type: 'page', page: 'fund', content: 'The fund holds $50,000.' },
})

await sync(relief, [new HttpRelay('https://relay.protocol0.org')])
const [p] = relief.view().proposals
console.log(p.count, 'of', p.size, 'signed so it stays', p.status)
`;

function whySection(): string {
  const ext = (href: string, text: string, name: string) =>
    `<p class="why-link"><a href="${esc(href)}" data-source="${esc(name)}">${esc(text)}${icon('external-link', { size: 14, color: '#31333f', stroke: 1.8 })}</a></p>`;
  const list = W.whyItems
    .map(
      (i) =>
        `<li><span class="chip wide">${esc(i.n)}</span><h3>${i.logo ? `<img class="why-logo" data-case-logo="${esc(i.logo.alt)}" src="/assets/logos/${esc(i.logo.file)}" alt="${esc(i.logo.alt)}" width="${i.logo.width}" height="${i.logo.height}">${esc(i.logo.word)}` : esc(i.name)}${i.when ? `${!i.logo || i.logo.word ? ' ' : ''}<span class="when">${esc(i.when)}</span>` : ''}</h3><p>${esc(i.text)}</p>${i.href ? ext(i.href, i.link, i.name) : ''}</li>`,
    )
    .join('');
  return `<section class="band b-2" id="why">
<div class="cols">
<div>
${head('why')}
<p class="lead">${esc(W.whyLead)}</p>
<ul class="items why-items">${list}</ul>
</div>
<figure class="side box pad stands">
<h3 class="paper-h">${esc(W.standsTitle)}</h3>
<p>${esc(W.standsText)}</p>
<p class="stands-link"><a href="#limits">${esc(W.standsLink)}</a></p>
</figure>
</div>
</section>`;
}

function quickStart(): string {
  return `<section class="band b-white" id="quick-start">
${head('quick')}
<p class="lead">${esc(W.quickLead)}</p>
<div class="qs">
${code(QUICKSTART, { run: 'spec-quickstart' })}
${output('spec-quickstart', W.quickPrints, W.quickPrintsLabel)}
</div>
<p class="note">${esc(W.quickNote)}</p>
<div class="btns">
<a class="btn btn-line btn-lg btn-230" href="/docs/">${icon('file-text', { size: 16, stroke: 1.6 })}${esc(W.readDocs)}</a>
${cfgLink('github', `${icon('blocks', { size: 16, stroke: 1.6 })}${esc(W.readCode)}`, { cls: 'btn btn-line btn-lg btn-230', html: true })}
</div>
</section>`;
}

function rulesSection(): string {
  const list = rules();
  // The build fails when a rule of version.ts has no text in the words file.
  for (const r of list) if (!W.ruleText[r.n]) throw new Error(`the words of the specification have no text for rule ${r.id}`);
  const key = W.keyRules
    .map((k) => `<li><span class="ico">${icon(k.icon, { size: 24, color: k.color, stroke: 2.1 })}</span><h3>${esc(k.title)}</h3><p>${esc(k.text)}</p></li>`)
    .join('');
  const chips = list
    .map((r) => `<li data-rule="${r.id}" title="${esc(W.ruleText[r.n])}"><span class="chip">${r.id}</span><span>${esc(r.name)}</span></li>`)
    .join('');
  const rows = W.constitution.map((c) => `<li><span>${esc(c.what)}</span><span class="val mono">${esc(c.value)}</span></li>`).join('');
  return `<section class="band b-2" id="rules">
<div class="cols">
<div>
${head('rules')}
<p class="lead">${esc(W.rulesLead)}</p>
<ul class="keyrules">${key}</ul>
<h3 class="rules-h">${esc(W.allRules)} ${esc(VERSION.version)}</h3>
<ul class="rules" aria-label="${esc(W.allRulesAria)}">${chips}</ul>
<p class="note-box">${esc(W.versionNote)}</p>
</div>
<figure class="side box">
<figcaption>${esc(W.constitutionTitle)}</figcaption>
<ul class="kv">${rows}</ul>
</figure>
</div>
</section>`;
}

function recordSection(): string {
  const arrow = `<li class="arrow" aria-hidden="true">${icon('arrow-right', { size: 14, color: '#8b8e98' })}</li>`;
  const [a, b, c] = W.entries;
  const entry = (e: { name: string; code: string }, changed = false) =>
    `<li class="entry${changed ? ' changed' : ''}"><div class="e-name">${esc(e.name)}</div><div class="e-code mono">${esc(e.code)}</div></li>`;
  return `<section class="band b-white" id="record">
<div class="cols">
<div>
${head('record')}
<p class="lead">${esc(W.recordLead)}</p>
</div>
<figure class="side box pad" role="group" aria-label="${esc(W.recordAria)}">
<ol class="chain">${entry(a)}${arrow}${entry(b)}${arrow}${entry(c, true)}</ol>
<p class="chain-note">${icon('shield', { size: 15, stroke: 1.8 })}<span>${esc(W.recordRefused)}</span></p>
</figure>
</div>
</section>`;
}

function people(verb: string, iconName: string, cls: string): string {
  const tints = ['#fcefdf', '#e8eefb', '#f8e8ea', '#f2e9f8', '#e5f3ec'];
  return `<div class="who-row">${W.people
    .map((p, i) => `<div class="who"><div class="tag" style="background:${tints[i]}">${esc(p)}</div><span class="verb ${cls}">${icon(iconName, { size: 12, stroke: 2.4 })}${esc(verb)}</span></div>`)
    .join('')}</div>`;
}

function copiesSection(): string {
  const sigs = Array.from({ length: 12 }, (_, i) => (i < 7 ? sq(i + 1, 18, 'sg') : `<span class="sq sg-off" style="--sq:18px">${i + 1}</span>`)).join('');
  return `<section class="band b-2" id="copies">
<div class="cols">
<div>
${head('copies')}
<p class="lead">${esc(W.copiesLead)}</p>
</div>
<figure class="side box pad decision">
<p class="d-kick">${esc(W.decisionKicker)}</p>
<h3 class="d-title">${esc(W.decisionTitle)}</h3>
<div class="d-sigs"><div class="sigs" role="img" aria-label="${esc(W.decisionAria)}">${sigs}</div><span class="d-count"><strong>7</strong> ${esc(W.decisionSigned)}</span></div>
<p class="d-line">${esc(W.tookLine)}</p>
${people(W.tookIt, 'check', 'took')}
<div class="refusal">
<p class="d-line">${esc(W.refusedLine)}</p>
${people(W.refused, 'x', 'no')}
</div>
</figure>
</div>
</section>`;
}

function testsSection(): string {
  // The terminal shows what `pnpm attack` prints: each row is "N. Title" and "Held". A test without a file
  // (test 15 today) has not run, so its row says it comes with the next build.
  const all = Array.from({ length: 15 }, (_, i) => i + 1);
  const first = (n: number) => `${n}. ${T.items[n].title}`;
  const pad = Math.max(...all.filter((n) => T.items[n].file ?? attackFile(n)).map((n) => first(n).length)) + 3;
  const rows = all
    .map((n) => {
      const file = T.items[n].file ?? attackFile(n);
      const attrs = ` data-test="${n}"${file ? ` data-file="${esc(file)}"` : ''}`;
      if (!file) return `<span class="ln"${attrs}>${esc(first(n))}\n<span class="dim">${esc('    ' + W.nextWord)}</span></span>`;
      return `<span class="ln"${attrs}>${esc(first(n).padEnd(pad, ' '))}<span class="held">${esc(W.heldWord)}</span></span>`;
    })
    .join('');
  const tail = `<span class="ln ok gap">${esc(W.attacksDone(attackCount()))}</span>`;
  // The text, the terminal and the buttons are 3 boxes of 1 grid. On a wide page the buttons sit under the text and
  // the terminal stands at the right. On a narrow page they come in the order text, terminal, buttons.
  return `<section class="band b-white" id="tests">
<div class="cols tests-cols">
<div class="t-text">
${head('tests')}
<p class="lead">${esc(W.testsLead)}</p>
</div>
<div class="side t-term">${terminal(`<span class="ln dim">$ ${esc(W.terminalCommand)}</span>` + rows + tail, W.terminalCommand, { cls: 'term-tests', bar: true })}</div>
<div class="btns t-btns">
<a class="btn btn-line btn-lg" href="/tests/">${icon('shield', { size: 16, stroke: 1.6 })}${esc(W.readTests)}</a>
${cfgLink('github', `${icon('blocks', { size: 16, stroke: 1.6 })}${esc(W.readCode)}`, { cls: 'btn btn-line btn-lg', html: true, suffix: '/tree/main/protocol0-tests' })}
</div>
</div>
</section>`;
}

function appsSection(): string {
  const list = W.apps.map((a) => `<li><h3>${esc(a.name)}</h3><p>${esc(a.text)}</p></li>`).join('');
  return `<section class="band b-2" id="apps">
${head('apps')}
<p class="lead">${esc(W.appsLead)}</p>
<div class="drawing">
<figure class="draw-wide">${SVG_WIDE}</figure>
<figure class="draw-narrow">${SVG_NARROW}</figure>
<ul class="draw-list">${list}</ul>
</div>
</section>`;
}

function items(list: { n: string; title: string; text: string }[]): string {
  return `<ul class="items">${list.map((i) => `<li><span class="chip wide">${esc(i.n)}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></li>`).join('')}</ul>`;
}

function policySection(): string {
  const ext = (href: string, text: string) => `<li><a href="${esc(href)}">${icon('external-link', { size: 14, color: '#31333f', stroke: 1.8 })}<span>${esc(text)}</span></a></li>`;
  return `<section class="band b-white" id="policykit">
<div class="cols">
<div>
${head('policykit')}
<p class="lead"><a href="https://policykit.org/">PolicyKit</a> ${esc(W.policyLead)}</p>
${items(W.policyItems)}
</div>
<figure class="side box pad paper">
<h3 class="paper-h">${esc(W.paperTitle)}</h3>
<p>${esc(W.paperText)}</p>
<ul class="paper-links">${ext('https://policykit.org/', W.paperLinkSite)}${ext('https://arxiv.org/abs/2008.04236', W.paperLinkArxiv)}</ul>
</figure>
</div>
</section>`;
}

function limitsSection(): string {
  return `<section class="band b-2" id="limits">
${head('limits')}
<p class="lead">${esc(W.limitsLead)}</p>
${items(W.limitItems)}
<p class="more"><a href="/threat-model/">${esc(W.limitsMore)}</a></p>
</section>`;
}

function cta(): string {
  return `<section class="band b-white cta">
<hgroup><h2>${esc(W.ctaTitle)}</h2><p>${esc(W.ctaText)}</p></hgroup>
<div class="cta-act">
<div class="cta-row"><code class="cmd">${esc(W.ctaCommand)}</code><a class="btn btn-red btn-lg btn-230" href="/docs/">${esc(W.readDocs)}</a></div>
<p class="cta-note">${esc(W.ctaNote)}</p>
</div>
</section>`;
}

export default {
  site: 'protocol0',
  path: '/',
  nav: 'spec',
  title: W.title,
  description: W.description,
  css: ['spec.css'],
  body: () =>
    `<div class="spec">
${index()}
<article class="spec-main">
${hero()}
${whySection()}
${quickStart()}
${rulesSection()}
${recordSection()}
${copiesSection()}
${testsSection()}
${appsSection()}
${policySection()}
${limitsSection()}
${cta()}
</article>
</div>`,
} satisfies Page;
