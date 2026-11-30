// pubstad.com Join the pilot. The 4 points and the look come from the "Join the pilot" part of FinalPubstad.html.
import type { Page } from '../../lib/types.ts';
import { esc, icon, md, repoFile, cfg, cfgLink, mailLink } from '../../lib/html.ts';
import { pilot as W } from '../../words/pubstad.ts';

/** The page has its own h1 and h2, so the form drops its own first h1 and moves every other heading 2 levels down. */
function demote(html: string): string {
  return html
    .replace(/<h1[^>]*>[\s\S]*?<\/h1>\s*/, '')
    .replace(/<(\/?)h([1-6])([ >])/g, (_m, slash, n, end) => `<${slash}h${Math.min(6, Number(n) + 2)}${end}`);
}

function body(): string {
  const form = repoFile('docs/pilot/CONSENT-DRAFT.md');
  const consent = form ? `<div class="prose">${demote(md(form, 'pubstad'))}</div>` : `<p class="pg-later">${esc(W.consentLater)}</p>`;
  const points = W.points
    .map((p) => `<li>${icon(p.icon, { size: 26, color: p.color, stroke: 2.1 })}<p>${esc(p.text)}</p></li>`)
    .join('');
  return `<section class="pilot-top">
<div class="pilot-intro">
<h1>${esc(W.h1)}</h1>
<p class="lead">${esc(W.lead)}</p>
<div class="pilot-buttons">
${cfg('pilotForm') ? cfgLink('pilotForm', W.ask, { cls: 'btn btn-red pg-btn' }) : mailLink(W.ask, 'Pubstad pilot', { cls: 'btn btn-red pg-btn' })}
<a class="btn btn-outline pg-btn" href="#consent">${icon('file-text', { size: 16, stroke: 1.6 })}<span>${esc(W.readForm)}</span></a>
</div>
</div>
<div class="pilot-points">
<h2>${esc(W.joinH2)}</h2>
<ul>${points}</ul>
<p class="pilot-before">${esc(W.before)}</p>
</div>
</section>
<section class="pg-section pg-band" id="consent">
<div class="pg-narrow">
<h2>${esc(W.consentH2)}</h2>
${consent}
</div>
</section>`;
}

export default {
  site: 'pubstad',
  path: '/pilot/',
  title: W.title,
  description: W.description,
  nav: 'pilot',
  css: ['pubstad-pages.css'],
  footer: 'full',
  body,
} satisfies Page;
