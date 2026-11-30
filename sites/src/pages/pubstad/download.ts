// pubstad.com Download. Follows PageDownload.html (1440) and PageDownloadPhone.html (390).
import type { Page } from '../../lib/types.ts';
import { esc, icon, sq, code, cfg, cfgLink, soonLabel } from '../../lib/html.ts';
import { download as W, windowsSoon } from '../../words/pubstad.ts';

function card(os: typeof W.mac, button: string, sha: string): string {
  const codeLine = sha
    ? `<p class="dl-value mono dl-sha">${esc(sha)}</p>`
    : `<p class="dl-value dl-later">${esc(W.codeLater)}</p>`;
  return `<article class="dl-card">
<h2>${esc(os.name)}</h2>
<p class="dl-text">${esc(os.text)}</p>
<div class="dl-action">${button}</div>
<p class="dl-label">${esc(W.fileName)}</p>
<p class="dl-value mono">${esc(os.file)}</p>
<p class="dl-label dl-label2">${esc(W.fileCode)}</p>
${codeLine}
</article>`;
}

function steps(items: string[]): string {
  return `<ol class="steps">${items.map((t, i) => `<li>${sq(i + 1, 26)}<p>${esc(t)}</p></li>`).join('')}</ol>`;
}

function body(): string {
  const dl = (text: string) => icon('laptop', { size: 16, color: '#ffffff', stroke: 1.6 }) + `<span>${esc(text)}</span>`;
  const macBtn = cfgLink('releases.mac', dl(W.mac.button), { cls: 'btn btn-red dl-btn', html: true });
  // Until releases.windows has a value, the Windows card shows a quiet label that cannot be clicked.
  const winBtn = cfg('releases.windows') ? cfgLink('releases.windows', dl(W.windows.button), { cls: 'btn btn-red dl-btn', html: true }) : soonLabel(windowsSoon, 'dl-btn');
  const noRelease = !cfg('releases.mac') && !cfg('releases.windows');
  const noCodes = !cfg('releases.macSha256') || !cfg('releases.windowsSha256');

  return `<section class="dl-hero">
<h1>${esc(W.h1)}</h1>
<p class="lead">${esc(W.lead)}</p>
<div class="dl-cards">${card(W.mac, macBtn, cfg('releases.macSha256'))}${card(W.windows, winBtn, cfg('releases.windowsSha256'))}</div>
<div class="dl-phone">
<p>${esc(W.phoneNote)}</p>
<button type="button" class="btn dl-copy" data-copy data-copy-text="https://pubstad.com/download/" data-done="${esc(W.copied)}"><span>${esc(W.copyLink)}</span></button>
</div>
</section>
<section class="dl-first">
<h2>${esc(W.first.h2)}</h2>
<p class="lead">${esc(W.first.lead)}</p>
<div class="dl-cols">
<div class="dl-col">
<h3>${esc(W.first.macH3)}</h3>
${steps(W.first.macSteps)}
<p class="dl-note">${esc(W.first.macNote)}</p>
</div>
<div class="dl-col">
<h3>${esc(W.first.winH3)}</h3>
${steps(W.first.winSteps)}
<p class="dl-note">${esc(W.first.winNote)}</p>
</div>
</div>
</section>
<section class="dl-check">
<div class="dl-check-text">
<h2>${esc(W.check.h2)}</h2>
<p class="lead">${esc(W.check.lead)}</p>
${noCodes ? `<p class="dl-note">${esc(W.check.later)}</p>` : ''}
</div>
<div class="dl-check-code">
${code(`shasum -a 256 ${W.mac.file}`, { lang: 'sh', caption: W.check.macCaption })}
${code(`certutil -hashfile ${W.windows.file} SHA256`, { lang: 'sh', caption: W.check.winCaption })}
</div>
</section>
<section class="dl-other">
<h2>${esc(W.other.h2)}</h2>
${noRelease ? `<p class="dl-other-note">${esc(W.other.building)}</p>` : ''}
<ul class="dl-links">
<li>${cfgLink('github', W.other.build)}</li>
${noRelease ? '' : `<li>${cfgLink('github', W.other.earlier, { suffix: '/releases' })}</li>
<li>${cfgLink('github', W.other.changed, { suffix: '/commits/main' })}</li>`}
</ul>
</section>`;
}

export default {
  site: 'pubstad',
  path: '/download/',
  title: W.title,
  description: W.description,
  css: ['download.css'],
  footer: 'short',
  body,
} satisfies Page;
