// protocol0.org: the 15 attack tests. Follows PageTests.html (1440) and PageTestsPhone.html (390).
import type { Page } from '../../lib/types.ts';
import { esc, icon, sq, cfgLink } from '../../lib/html.ts';
import { tests as W, spec as S } from '../../words/protocol0.ts';
import { attackFile, attackCount } from '../../lib/protocol.ts';

function pill(kind: 'refused' | 'agrees'): string {
  return kind === 'refused'
    ? `<span class="pill refused">${icon('x', { size: 11, stroke: 2.2 })}${esc(W.pillRefused)}</span>`
    : `<span class="pill agrees">${icon('check', { size: 11, stroke: 2.4, color: '#1b32d1' })}${esc(W.pillAgrees)}</span>`;
}

function test(n: number): string {
  const it = { ...W.items[n], file: W.items[n].file ?? attackFile(n) };
  const file = it.file ? ` data-file="${esc(it.file)}"` : '';
  const next = it.file ? '' : `<p class="next"><span>${esc(W.next)}</span></p>`;
  // Test 15 has no file yet, so its link points to the folder of the attack tests.
  const read = cfgLink('github', W.readTest, {
    cls: 't-read',
    suffix: it.file ? `/blob/main/protocol0-tests/src/attacks/${it.file}` : '/tree/main/protocol0-tests/src/attacks',
  });
  return `<li class="test" data-test="${n}"${file}>
<h3 class="t-title">${sq(n, 28)}<span>${esc(it.title)}</span></h3>
${next}${read}
<p class="lbl lbl-a" aria-hidden="true">${esc(W.colAttack)}</p>
<p class="t-attack">${esc(it.attack)}</p>
<p class="lbl lbl-r" aria-hidden="true">${esc(W.colResult)}</p>
<p class="t-pill">${pill(it.kind)}</p>
<p class="t-result">${esc(it.result)}</p>
</li>`;
}

function group(g: (typeof W.groups)[number], i: number): string {
  return `<section class="band ${i % 2 === 0 ? 'b-2' : 'b-white'}" id="${g.id}">
<h2 class="g-h"><span class="g-ico">${icon(g.icon, { size: 28, color: g.color, stroke: 2.1 })}</span><span>${esc(g.title)}</span></h2>
<ul class="cols-h" aria-hidden="true"><li>${esc(W.colTest)}</li><li>${esc(W.colAttack)}</li><li>${esc(W.colResult)}</li></ul>
<ol class="tests">${g.tests.map(test).join('')}</ol>
</section>`;
}

function index(): string {
  const items = W.groups
    .map((g) => `<li><a href="#${g.id}"><span class="g-ico">${icon(g.icon, { size: 18, color: g.color, stroke: 2.1 })}</span><span>${esc(g.title)}&nbsp;<span class="count">${g.tests.length}</span></span></a></li>`)
    .join('');
  return `<aside class="idx tp-idx"><nav aria-label="${esc(W.indexTitle)}">
<p class="idx-title">${esc(W.indexTitle)}</p>
<ol class="idx-list">${items}</ol>
<ul class="idx-more">
<li>${cfgLink('github', W.indexCode, { suffix: '/tree/main/protocol0-tests' })}</li>
<li><a href="#run">${esc(W.runYourself)}</a></li>
</ul>
</nav></aside>`;
}

function head(): string {
  const term =
    `<figure class="code term" id="run"><button type="button" class="copy" data-copy data-copy-text="${esc(W.terminalCommand)}">${icon('copy', { size: 15 })}<span>Copy</span></button>` +
    `<pre><code><span class="ln"><span class="dim">$</span> ${esc(W.terminalCommand)}</span><span class="ln ok">${esc(S.attacksDone(attackCount()))}</span></code></pre></figure>`;
  const run = cfgLink('github', `${icon('shield', { size: 16, stroke: 1.6 })}${esc(W.runYourself)}`, { cls: 'btn btn-line btn-lg btn-380', html: true, suffix: '/tree/main/protocol0-tests' });
  return `<section class="band b-white t-head">
<div class="cols">
<hgroup><h1>${esc(W.h1)}</h1><p class="intro">${esc(W.intro)}</p></hgroup>
<div class="side">${term}<p class="run-btn">${run}</p></div>
</div>
</section>`;
}

export default {
  site: 'protocol0',
  path: '/tests/',
  nav: 'tests',
  title: W.title,
  description: W.description,
  css: ['spec.css', 'tests.css'],
  body: () =>
    `<div class="spec tp">
${index()}
<article class="spec-main">
${head()}
${W.groups.map(group).join('\n')}
</article>
</div>`,
} satisfies Page;
