// The frame around every page: the head, the top bar, the footer and the small script.
import type { Page, SiteId } from './types.ts';
import { esc, icon, githubMark, mark, cfgLink, siteHref, config, bindLineEnds } from './html.ts';
import { VERSION } from './protocol.ts';
import { layout as P } from '../words/pubstad.ts';
import { layout as Z } from '../words/protocol0.ts';

function navLink(path: string, text: string, current: boolean, cls = ''): string {
  return `<a href="${esc(path)}"${cls ? ` class="${cls}"` : ''}${current ? ' aria-current="page"' : ''}>${esc(text)}</a>`;
}

function pubstadTop(page: Page): string {
  const links = [
    ...P.nav.map((n) => navLink(n.path, n.text, page.nav === n.key)),
    navLink(siteHref('protocol0', '/', 'pubstad'), P.navProtocol0, false),
  ].join('');
  const dl = `<a class="btn btn-red top-btn" href="/download/">${icon('laptop', { size: 16, color: '#ffffff', stroke: 1.6 })}${esc(P.download)}</a>`;
  return `<header class="top top-pubstad">
<a class="brand" href="/">${mark('pubstad', 26)}<span class="brand-name">${esc(P.siteName)}</span></a>
<nav class="top-nav" aria-label="Main">${links}</nav>
<div class="top-end">${dl}</div>
<details class="menu"><summary aria-label="${esc(P.menu)}">${icon('menu', { size: 22, color: '#31333f' })}</summary><nav class="menu-list" aria-label="Main">${links}<a href="/download/">${esc(P.download)}</a></nav></details>
</header>`;
}

function protocol0Top(page: Page): string {
  const links = Z.nav.map((n) => navLink(n.path, n.text, page.nav === n.key)).join('');
  const gh = cfgLink('github', `${githubMark(17)}<span>${esc(Z.github)}</span>`, { cls: 'top-gh', html: true });
  return `<header class="top top-protocol0">
<a class="brand" href="/">${mark('protocol0', 26)}<span class="brand-name mono">${esc(Z.siteName)}</span></a>
<span class="version mono" title="${esc(Z.versionLabel)} ${esc(VERSION.version)}">${esc(VERSION.version)} ${esc(VERSION.code)}</span>
<nav class="top-nav" aria-label="Main">${links}</nav>
${gh}
<a class="btn btn-red top-btn" href="/docs/">${esc(Z.getStarted)}</a>
<details class="menu"><summary aria-label="${esc(Z.menu)}">${icon('menu', { size: 22, color: '#31333f' })}</summary><nav class="menu-list" aria-label="Main">${links}${cfgLink('github', Z.github)}<a href="/docs/">${esc(Z.getStarted)}</a></nav></details>
</header>`;
}

function pubstadFooter(page: Page): string {
  const p0 = (path: string) => siteHref('protocol0', path, 'pubstad');
  const about = `<p class="foot-about">${esc(P.footerAbout)}</p>`;
  const write = cfgLink('contact', P.footerWrite);
  if (page.footer === 'short') {
    return `<footer class="foot foot-pubstad foot-short"><div class="foot-in">${about}<p class="foot-links">${write}<a href="${p0('/security/')}">${esc(P.footerSecurity)}</a></p></div></footer>`;
  }
  const col = (title: string, items: string[]) => `<div class="foot-col"><div class="foot-title">${esc(title)}</div>${items.map((i) => `<div>${i}</div>`).join('')}</div>`;
  const a = (href: string, text: string) => `<a href="${esc(href)}">${esc(text)}</a>`;
  return `<footer class="foot foot-pubstad"><div class="foot-in">
${col(P.footerColPubstad, [a('/#film', P.footerFilm), a('/#rights', P.footerRights), a('/#kits', P.footerKits), a('/download/', P.footerDownload)])}
${col(P.footerColTrust, [a('/#limits', P.footerLimits), a('/privacy/', P.footerPrivacy), a(p0('/tests/'), P.footerTests), a(p0('/security/'), P.footerSecurity)])}
${col(P.footerColProtocol0, [a(p0('/'), P.footerSite), cfgLink('github', P.footerGithub), a(p0('/#apps'), P.footerApps)])}
<div class="foot-side"><div>${esc(P.footerAbout)}</div><p class="foot-links">${write}<a class="phone-only" href="${p0('/security/')}">${esc(P.footerSecurity)}</a></p></div>
</div></footer>`;
}

function protocol0Footer(page: Page): string {
  // The specification page names the licence of its text (CC BY 4.0) and of the code (Apache 2.0).
  const licence = page.path === '/' ? `<p class="foot-licence">${esc(Z.footerLicenceA)}<a href="https://creativecommons.org/licenses/by/4.0/">${esc(Z.footerLicenceLink)}</a>${esc(Z.footerLicenceB)}</p>` : '';
  return `<footer class="foot foot-protocol0"><div class="foot-in">
<div class="foot-text"><p>${esc(Z.footerLine1)}</p><p class="foot-line2">${esc(Z.footerLine2)}</p>${licence}</div>
<p class="foot-links"><a href="/security/">${esc(Z.footerSecurity)}</a><a href="/threat-model/">${esc(Z.footerThreat)}</a>${cfgLink('contact', Z.footerWrite)}</p>
</div></footer>`;
}

// The second script: an index marked data-sticky stays in view under the bar only while it fits the window,
// so its last link can always be reached. It measures on load and when the window changes size.
const FIT = `<script>(function(){function fit(){var t=document.querySelector('.top');var b=t?t.offsetHeight:0;document.querySelectorAll('[data-sticky]').forEach(function(n){n.toggleAttribute('data-fits',n.offsetHeight+24<=window.innerHeight-b);});}fit();window.addEventListener('resize',fit);window.addEventListener('load',fit);})();</script>`;

// The first script: the copy buttons of code blocks and the "copy link" button.
const SCRIPT = `<script>document.addEventListener('click',function(e){var b=e.target.closest('[data-copy]');if(!b)return;var t=b.getAttribute('data-copy-text');if(!t){var f=b.closest('figure');var c=f&&f.querySelector('pre');t=c?c.innerText:'';}var s=b.querySelector('span');var o=s?s.textContent:'';function done(){if(s){s.textContent=b.getAttribute('data-done')||'Copied';setTimeout(function(){s.textContent=o;},1600);}}if(navigator.clipboard){navigator.clipboard.writeText(t).then(done,function(){});}});</script>`;

export function renderPage(page: Page, pageCss: string): string {
  const site: SiteId = page.site;
  const base = config.sites[site].replace(/\/$/, '');
  const words = site === 'pubstad' ? P : Z;
  const body = bindLineEnds(page.body());
  const is404 = page.path === '/404.html';
  const canonical = base + page.path;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
<link rel="canonical" href="${esc(canonical)}">
${is404 ? '<meta name="robots" content="noindex">\n' : ''}<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(words.socialTitle)}">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(base)}/assets/social.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/source-sans-3-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
${pageCss ? `<style>\n${pageCss}\n</style>\n` : ''}</head>
<body class="site-${site}">
<a class="skip" href="#main">${esc(words.skip)}</a>
${site === 'pubstad' ? pubstadTop(page) : protocol0Top(page)}
<main id="main">
${body}
</main>
${site === 'pubstad' ? pubstadFooter(page) : protocol0Footer(page)}
${/data-copy/.test(body) ? SCRIPT : ''}
${/data-sticky/.test(body) ? FIT : ''}
</body>
</html>
`;
}
