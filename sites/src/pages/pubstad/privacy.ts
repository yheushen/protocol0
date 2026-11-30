// pubstad.com Privacy. Comes from docs/PRIVACY-DRAFT.md when that file exists.
import type { Page } from '../../lib/types.ts';
import { esc, md, repoFile } from '../../lib/html.ts';
import { privacy as W } from '../../words/pubstad.ts';

/** The page has its own h1, so the text drops its own first h1 and moves every other heading 1 level down. */
function demote(html: string): string {
  return html
    .replace(/<h1[^>]*>[\s\S]*?<\/h1>\s*/, '')
    .replace(/<(\/?)h([1-6])([ >])/g, (_m, slash, n, end) => `<${slash}h${Math.min(6, Number(n) + 1)}${end}`);
}

function body(): string {
  const draft = repoFile('docs/PRIVACY-DRAFT.md');
  const list = (items: string[]) => `<ul class="pg-list">${items.map((t) => `<li><p>${esc(t)}</p></li>`).join('')}</ul>`;
  const inner = draft
    ? `<div class="prose">${demote(md(draft, 'pubstad'))}</div>`
    : `<p class="lead">${esc(W.later)}</p>
<h2>${esc(W.factsH2)}</h2>
${list(W.facts)}
<h2>${esc(W.appH2)}</h2>
${list(W.app)}`;
  return `<section class="pg-section">
<div class="pg-narrow">
<h1>${esc(W.h1)}</h1>
${inner}
</div>
</section>`;
}

export default {
  site: 'pubstad',
  path: '/privacy/',
  title: W.title,
  description: W.description,
  css: ['pubstad-pages.css'],
  footer: 'full',
  body,
} satisfies Page;
