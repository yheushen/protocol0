// protocol0.org: the threat model. The text comes from docs/THREAT-MODEL.md when that file exists.
// Until then the page lists the limits of Part 3 of docs/PROTOCOL.md, which hold today.
import type { Page } from '../../lib/types.ts';
import { esc, md, repoFile } from '../../lib/html.ts';
import { threat as W } from '../../words/protocol0.ts';

function body(): string {
  const file = repoFile('docs/THREAT-MODEL.md');
  if (file !== null) {
    const text = file.replace(/^\s*#\s[^\n]*\n/, '');
    return `<article class="plain">
<h1>${esc(W.h1)}</h1>
<section class="md">${md(text)}</section>
</article>`;
  }
  return `<article class="plain">
<h1>${esc(W.h1)}</h1>
<p class="plain-lead">${esc(W.soon)}</p>
<p>${esc(W.intro)}</p>
<h2>${esc(W.limitsTitle)}</h2>
<ol class="plain-list numbered">${W.limits.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
<p>${esc(W.reportLine)} <a href="/security/">${esc(W.reportLink)}</a></p>
</article>`;
}

export default {
  site: 'protocol0',
  path: '/threat-model/',
  title: W.title,
  description: W.description,
  css: ['protocol0-pages.css'],
  body,
} satisfies Page;
