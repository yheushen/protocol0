// protocol0.org: Report a security problem. The text comes from docs/SECURITY.md when that file exists.
import type { Page } from '../../lib/types.ts';
import { esc, md, repoFile, cfgLink } from '../../lib/html.ts';
import { security as W } from '../../words/protocol0.ts';

function body(): string {
  const file = repoFile('docs/SECURITY.md');
  if (file !== null) {
    // The page has its own h1, so the first heading of the file is left out.
    const text = file.replace(/^\s*#\s[^\n]*\n/, '');
    return `<article class="plain">
<h1>${esc(W.h1)}</h1>
<section class="md">${md(text)}</section>
</article>`;
  }
  return `<article class="plain">
<h1>${esc(W.h1)}</h1>
<p class="plain-lead">${esc(W.contactIntro)}</p>
<p class="plain-act">${cfgLink('contact', W.contactLink, { cls: 'btn btn-red btn-lg' })}</p>
<p>${esc(W.soon)}</p>
<h2>${esc(W.includeTitle)}</h2>
<ul class="plain-list">${W.include.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
<p>${esc(W.limitsLine)} <a href="/threat-model/">${esc(W.limitsLink)}</a></p>
</article>`;
}

export default {
  site: 'protocol0',
  path: '/security/',
  title: W.title,
  description: W.description,
  css: ['protocol0-pages.css'],
  body,
} satisfies Page;
