// pubstad.com page for a missing address.
import type { Page } from '../../lib/types.ts';
import { esc } from '../../lib/html.ts';
import { missing as W } from '../../words/pubstad.ts';

function body(): string {
  return `<section class="pg-section pg-missing">
<div class="pg-narrow">
<h1>${esc(W.h1)}</h1>
<p class="lead">${esc(W.text)}</p>
<div class="pg-missing-links">
<a class="btn btn-red pg-btn" href="/">${esc(W.home)}</a>
<a class="btn btn-outline pg-btn" href="/download/">${esc(W.download)}</a>
</div>
</div>
</section>`;
}

export default {
  site: 'pubstad',
  path: '/404.html',
  title: W.title,
  description: W.description,
  css: ['pubstad-pages.css'],
  footer: 'full',
  body,
} satisfies Page;
