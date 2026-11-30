// protocol0.org: the page for a missing address.
import type { Page } from '../../lib/types.ts';
import { esc } from '../../lib/html.ts';
import { missing as W } from '../../words/protocol0.ts';

export default {
  site: 'protocol0',
  path: '/404.html',
  title: W.title,
  description: W.description,
  css: ['protocol0-pages.css'],
  body: () =>
    `<article class="plain missing">
<p class="mono kicker">404</p>
<h1>${esc(W.h1)}</h1>
<p class="plain-lead">${esc(W.text)}</p>
<p>${esc(W.go)}</p>
<p class="plain-btns"><a class="btn btn-red btn-lg" href="/">${esc(W.spec)}</a><a class="btn btn-line btn-lg" href="/docs/">${esc(W.docs)}</a></p>
</article>`,
} satisfies Page;
