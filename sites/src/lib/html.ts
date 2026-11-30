// Small helpers that every page uses. Each returns a string of HTML.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { marked } from 'marked';
import type { SiteId } from './types.ts';

const require = createRequire(import.meta.url);

/** The sites/ folder. */
export const SITES = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
/** The root of the repository (the worktree). */
export const REPO = join(SITES, '..');

export const config = JSON.parse(readFileSync(join(SITES, 'config.json'), 'utf8')) as {
  sites: Record<SiteId, string>;
  contact: string;
  releases: { mac: string; windows: string; macSha256: string; windowsSha256: string };
  github: string;
  npm: string;
  pilotForm: string;
  outsideLinks: string[];
};

/**
 * A wrap rule for the end of a text: the last 2 words of every h1, h2, h3, paragraph and list item are joined by a
 * no-break space, so a text that wraps never leaves 1 word alone on its last line. The words stay the same and so does
 * the size of the type. It leaves a text alone when the last 2 words sit in different tags.
 */
export function bindLineEnds(html: string): string {
  const BLOCK = '(?:li|ul|ol|p|div|table|figure|pre|section|article|h[1-6])';
  const re = new RegExp(`(<(p|li|h[1-3])\\b[^>]*>)((?:(?!<\\/?${BLOCK}\\b)[\\s\\S])*?)(<\\/\\2>)`, 'g');
  return html.replace(re, (_m, open: string, _tag: string, inner: string, close: string) =>
    open + inner.replace(/([^\s<>]) ([^\s<>]+)((?:<\/[a-z0-9]+>)*)$/, '$1&nbsp;$2$3') + close);
}

/** Escapes text for HTML. */
export function esc(s: string): string {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ----- placeholders: links whose value waits in config.json

export const placeholders: { key: string; text: string }[] = [];

type ConfigKey = 'contact' | 'github' | 'npm' | 'pilotForm' | 'releases.mac' | 'releases.windows' | 'releases.macSha256' | 'releases.windowsSha256';

/** The value of a config key, or '' when it is empty. */
export function cfg(key: ConfigKey): string {
  const [a, b] = key.split('.');
  const v = b ? (config as any)[a]?.[b] : (config as any)[a];
  return typeof v === 'string' ? v : '';
}

/**
 * A link to a value of config.json. `suffix` is added to the value, for example a path on GitHub.
 * When the value is empty, the link points to # and carries data-placeholder.
 */
export function cfgLink(key: ConfigKey, text: string, o: { suffix?: string; cls?: string; attrs?: string; html?: boolean } = {}): string {
  const v = cfg(key);
  const inner = o.html ? text : esc(text);
  const cls = o.cls ? ` class="${o.cls}"` : '';
  const attrs = o.attrs ? ' ' + o.attrs : '';
  if (!v) {
    placeholders.push({ key, text: o.html ? text.replace(/<[^>]+>/g, '').trim() : text });
    return `<a href="#"${cls} data-placeholder="${esc(key)}"${attrs}>${inner}</a>`;
  }
  const href = key === 'contact' ? 'mailto:' + v : v.replace(/\/$/, '') + (o.suffix ?? '');
  return `<a href="${esc(href)}"${cls}${attrs}>${inner}</a>`;
}

/**
 * A link that opens an email to the contact value of config.json with a subject. It is a finished link, not a
 * placeholder: the build does not list it as waiting for a value.
 */
export function mailLink(text: string, subject: string, o: { cls?: string; attrs?: string; html?: boolean } = {}): string {
  const cls = o.cls ? ` class="${o.cls}"` : '';
  const attrs = o.attrs ? ' ' + o.attrs : '';
  const href = 'mailto:' + cfg('contact') + '?subject=' + encodeURIComponent(subject);
  return `<a href="${esc(href)}"${cls}${attrs}>${o.html ? text : esc(text)}</a>`;
}

/**
 * A quiet label in the place of a button, for a download that does not exist yet. It is not a link and it cannot be
 * clicked, so it never waits for a value. `cls` carries the size classes of the button next to it.
 */
export function soonLabel(text: string, cls = ''): string {
  return `<span class="btn btn-soon${cls ? ' ' + cls : ''}" aria-disabled="true">${esc(text)}</span>`;
}

/** The address of a page on a site, as seen from a page of `from`. Same site: a path. Other site: the full address. */
export function siteHref(site: SiteId, path: string, from: SiteId): string {
  return site === from ? path : config.sites[site].replace(/\/$/, '') + path;
}

// ----- icons and marks

/** A lucide-static icon, alone in its colour (never inside a square). */
export function icon(name: string, o: { size?: number; color?: string; stroke?: number; cls?: string } = {}): string {
  const file = join(SITES, 'node_modules', 'lucide-static', 'icons', name + '.svg');
  if (!existsSync(file)) throw new Error(`lucide-static has no icon named "${name}"`);
  let svg = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '').trim();
  const size = o.size ?? 20;
  svg = svg
    .replace(/\swidth="[^"]*"/, ` width="${size}"`)
    .replace(/\sheight="[^"]*"/, ` height="${size}"`)
    .replace(/\sstroke="[^"]*"/, ` stroke="${o.color ?? 'currentColor'}"`)
    .replace(/\sstroke-width="[^"]*"/, ` stroke-width="${o.stroke ?? 1.8}"`)
    .replace(/\sclass="[^"]*"/, ` class="icon${o.cls ? ' ' + o.cls : ''}"`)
    .replace('<svg', '<svg aria-hidden="true" focusable="false"');
  return svg.replace(/\s*\n\s*/g, ' ').replace(/>\s+</g, '><');
}

/** GitHub's mark from @primer/octicons. */
export function githubMark(size = 17): string {
  const octicons = require('@primer/octicons');
  return octicons['mark-github'].toSVG({ width: size, height: size, 'aria-hidden': 'true', class: 'icon' });
}

/** The mark of a site, drawn inline. It carries data-logo so the squares check knows it is a logo. */
export function mark(site: SiteId, size = 26): string {
  if (site === 'protocol0') {
    return `<svg data-logo width="${size}" height="${size}" viewBox="0 0 30 30" aria-hidden="true" focusable="false" class="mark"><rect width="30" height="30" fill="#1b32d1"/><text x="15" y="20" text-anchor="middle" font-family="Source Code Pro, monospace" font-weight="500" font-size="14" fill="#ffffff">p0</text></svg>`;
  }
  const blue = (x: number, y: number) => `<rect x="${x}" y="${y}" width="8" height="8" fill="#1b32d1"/>`;
  const empty = (x: number, y: number) => `<rect x="${x + 0.5}" y="${y + 0.5}" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2"/>`;
  return `<svg data-logo width="${size}" height="${size}" viewBox="0 0 30 30" aria-hidden="true" focusable="false" class="mark">${blue(0, 0)}${blue(11, 0)}${blue(22, 0)}${blue(0, 11)}${blue(11, 11)}${empty(22, 11)}${empty(0, 22)}${empty(11, 22)}${empty(22, 22)}</svg>`;
}

/** A filled blue square that holds a number. `size` is its side in px. */
export function sq(n: string | number, size = 22, cls = ''): string {
  return `<span class="sq${cls ? ' ' + cls : ''}" style="--sq:${size}px">${esc(String(n))}</span>`;
}

// ----- code blocks

const KW = new Set(['import', 'from', 'const', 'let', 'await', 'async', 'new', 'export', 'function', 'return', 'if', 'else', 'for', 'of', 'type', 'true', 'false', 'null']);

/** Colours TypeScript the way the boards do: keywords blue, strings green, comments grey. */
export function highlight(src: string, lang: 'ts' | 'sh' | 'text'): string {
  if (lang === 'text') return esc(src);
  if (lang === 'sh') {
    return src
      .split('\n')
      .map((l) => (l.trim().startsWith('#') ? `<span class="c">${esc(l)}</span>` : esc(l)))
      .join('\n');
  }
  let out = '';
  const re = /(\/\/[^\n]*)|('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)|([A-Za-z_$][\w$]*)|([\s\S])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
    else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
    else if (m[3]) out += KW.has(m[3]) ? `<span class="k">${m[3]}</span>` : m[3];
    else out += esc(m[4]);
  }
  return out;
}

/**
 * A code block with a copy button. The code font is Source Code Pro.
 * `run` marks the block for the check that runs the code: blocks with the same run id on 1 page
 * are joined in page order into 1 program. `output(run, text)` states what that program prints.
 */
export function code(src: string, o: { lang?: 'ts' | 'sh' | 'text'; run?: string; caption?: string } = {}): string {
  const lang = o.lang ?? 'ts';
  const text = src.replace(/^\n+|\s+$/g, '');
  const run = o.run ? ` data-run="${esc(o.run)}"` : '';
  const cap = o.caption ? `<figcaption>${esc(o.caption)}</figcaption>` : '';
  return `<figure class="code"${run}>${cap}<button type="button" class="copy" data-copy>${icon('copy', { size: 15 })}<span>Copy</span></button><pre tabindex="0"><code class="lang-${lang}">${highlight(text, lang)}</code></pre></figure>`;
}

/** What a marked program prints. The check compares the real output with this text. */
export function output(run: string, text: string, label = 'It prints'): string {
  return `<figure class="code out" data-output="${esc(run)}"><figcaption>${esc(label)}</figcaption><pre tabindex="0"><code>${esc(text.replace(/^\n+|\s+$/g, ''))}</code></pre></figure>`;
}

// ----- files of the repository

/** The text of a file of the repository, or null when it does not exist yet. */
export function repoFile(rel: string): string | null {
  const p = join(REPO, rel);
  return existsSync(p) ? readFileSync(p, 'utf8') : null;
}

/** Markdown to HTML. Code blocks get the same look and copy button as code(). */
export function md(src: string, site: 'protocol0' | 'pubstad' = 'protocol0'): string {
  const renderer = new marked.Renderer();
  renderer.code = ({ text, lang }: { text: string; lang?: string }) => code(text, { lang: lang === 'ts' || lang === 'typescript' ? 'ts' : lang === 'sh' || lang === 'bash' ? 'sh' : 'text' });
  // The files of the repository link to each other by file name. On protocol0.org a known file becomes its page;
  // any other link that is not an address of the sites stays as plain words.
  const base = renderer.link.bind(renderer);
  renderer.link = function (token) {
    const href = token.href ?? '';
    if (/^(\/|https?:|mailto:|#)/.test(href)) return base(token);
    const page = site === 'protocol0' ? DOC_PAGES[href.split('#')[0]!.split('/').pop()!] : undefined;
    const inner = this.parser.parseInline(token.tokens);
    return page ? `<a href="${page}"${short(token.text) ? ' class="nw"' : ''}>${inner}</a>` : inner;
  };
  // A table of a file sits in its own box that scrolls sideways, so its cells can be wide enough to hold their
  // words. A cell of up to 4 words never wraps, so it never leaves 1 word alone on a line.
  const baseTable = renderer.table.bind(renderer);
  renderer.table = (token) => `<div class="md-table" tabindex="0" role="region" aria-label="Table">${baseTable(token)}</div>`;
  renderer.tablecell = function (token) {
    const tag = token.header ? 'th' : 'td';
    return `<${tag}${short(token.text) ? ' class="nw"' : ''}>${this.parser.parseInline(token.tokens)}</${tag}>\n`;
  };
  return marked.parse(src, { renderer, async: false }) as string;
}

/** True for a text of 4 words or fewer. */
function short(text: string): boolean {
  return text.trim().split(/\s+/).length <= 4;
}

/** The pages of protocol0.org that show a file of the repository. */
const DOC_PAGES: Record<string, string> = {
  'PROTOCOL.md': '/docs/how-protocol0-works/',
  'THREAT-MODEL.md': '/threat-model/',
  'SECURITY.md': '/security/',
  'TESTS.md': '/tests/',
};

/** The part of a markdown text from the heading that starts with `from` up to the next heading of the same level. */
export function mdSection(src: string, from: string): string {
  const lines = src.split('\n');
  const i = lines.findIndex((l) => /^#+\s/.test(l) && l.replace(/^#+\s*/, '').startsWith(from));
  if (i < 0) throw new Error(`no heading "${from}"`);
  const level = lines[i].match(/^#+/)![0].length;
  let j = i + 1;
  while (j < lines.length && !(new RegExp(`^#{1,${level}}\\s`).test(lines[j]))) j++;
  return lines.slice(i + 1, j).join('\n');
}
