// The frame of the 10 documentation pages: the left menu of 3 groups, the breadcrumb, the title,
// the lead, the content, "On this page" on the right, and Next and "Edit it on GitHub" at the bottom.
import type { Page } from './types.ts';
import { esc, icon, sq, cfgLink, repoFile, mdSection } from './html.ts';
import { frame, groups, pages, type DocId, type DocWords } from '../words/protocol0.ts';

/** Text of the words files to HTML: `name` becomes inline code and [text](/path/) a link. */
export function t(text: string): string {
  return esc(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, '<a href="$2">$1</a>');
}

/** 1 paragraph of the words files. */
export function para(text: string, cls = ''): string {
  return `<p${cls ? ` class="${cls}"` : ''}>${t(text)}</p>`;
}

/** A plain list of the words files. */
export function list(items: string[]): string {
  return `<ul class="docs-list">${items.map((i) => `<li>${t(i)}</li>`).join('')}</ul>`;
}

export interface Section {
  /** The anchor id, also used by "On this page". */
  id: string;
  title: string;
  /** A number makes the section a numbered step with a blue square. */
  n?: number;
  /** The HTML of the section, after its heading. */
  html: string;
  /** Extra attributes on the section element, for example data-rule="P1". */
  attrs?: string;
  /** An extra class on the section element. */
  cls?: string;
}

export interface DocsSpec {
  id: DocId;
  sections: Section[];
  /** The path of the file on GitHub that "Edit it on GitHub" opens, for example /edit/main/docs/PROTOCOL.md. */
  edit: string;
  /** Extra HTML between the lead and the first section. */
  intro?: string;
  /** Words that replace the ones of the words file, for a page whose words depend on the build (the attack tests). */
  words?: Partial<DocWords>;
}

const ORDER: DocId[] = groups.flatMap((g) => g.pages);

function menuLinks(current: DocId): string {
  return groups
    .map(
      (g) =>
        `<section class="docs-group"><p class="docs-group-name">${esc(g.name)}</p><ul>${g.pages
          .map((id) => `<li><a href="${esc(pages[id].path)}"${id === current ? ' aria-current="page"' : ''}>${esc(pages[id].name)}</a></li>`)
          .join('')}</ul></section>`,
    )
    .join('');
}

function sectionHtml(s: Section): string {
  const head = s.n
    ? `<h2 id="${esc(s.id)}" class="docs-step">${sq(s.n, 30, 'docs-sq')}<span>${esc(s.title)}</span></h2>`
    : `<h2 id="${esc(s.id)}">${esc(s.title)}</h2>`;
  return `<section class="docs-section${s.cls ? ' ' + s.cls : ''}"${s.attrs ? ' ' + s.attrs : ''}>${head}${s.html}</section>`;
}

function toc(sections: Section[]): string {
  if (sections.length < 2) return '';
  const items = sections
    .map((s) => `<li><a href="#${esc(s.id)}">${s.n ? sq(s.n, 20, 'docs-sq') : ''}<span>${esc(s.title)}</span></a></li>`)
    .join('');
  return `<nav class="docs-toc-in" data-sticky aria-label="${esc(frame.tocLabel)}"><p class="docs-toc-title">${esc(frame.onThisPage)}</p><ul>${items}</ul></nav>`;
}

export interface StepWords {
  title: string;
  text: string[];
  list?: string[];
  textAfter?: string[];
  after?: string;
  note?: string;
}

/** The numbered sections of a page from the steps of its words file. `blocks` gives the HTML (code and output) of step i. */
export function stepSections(steps: StepWords[], blocks: (i: number) => string, o: { first?: number } = {}): Section[] {
  return steps.map((s, i) => {
    const html =
      s.text.map((x) => para(x)).join('') +
      (s.list ? list(s.list) : '') +
      (s.textAfter ?? []).map((x) => para(x)).join('') +
      blocks(i) +
      (s.after ? para(s.after) : '') +
      (s.note ? para(s.note, 'docs-note') : '');
    return { id: 'step-' + (i + 1 + (o.first ?? 0)), n: i + 1 + (o.first ?? 0), title: s.title, html };
  });
}

/** The text of Part 1 of docs/PROTOCOL.md. Throws when the file is missing. */
export function part1(): string {
  const src = repoFile('docs/PROTOCOL.md');
  if (src === null) throw new Error('docs/PROTOCOL.md is missing');
  return mdSection(src, 'Part 1');
}

/** The first 1 or 2 sentences of a rule: a second sentence is added when the first is short. */
export function firstSentences(text: string): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  const parts = flat.split(/(?<=[.!?])\s+(?=[A-Z0-9])/);
  let out = parts[0];
  if (out.length < 90 && parts.length > 1) out += ' ' + parts[1];
  return out;
}

/** The paragraphs of Part 1 of docs/PROTOCOL.md that start with **P1. The record.** and so on. */
export function ruleParagraphs(): { id: string; n: number; label: string; text: string }[] {
  const out: { id: string; n: number; label: string; text: string }[] = [];
  for (const block of part1().split(/\n\s*\n/)) {
    const m = block.trim().match(/^\*\*P(\d+)\.\s+([^*]+?)\.\*\*\s+([\s\S]+)$/);
    if (m) out.push({ id: 'P' + m[1], n: Number(m[1]), label: m[2], text: m[3] });
  }
  return out;
}

/** Builds 1 documentation page from its words and its sections. */
export function docsPage(spec: DocsSpec): Page {
  const w = { ...pages[spec.id], ...spec.words };
  const group = groups.find((g) => g.pages.includes(spec.id))!;
  const i = ORDER.indexOf(spec.id);
  const next = i < ORDER.length - 1 ? pages[ORDER[i + 1]] : null;
  return {
    site: 'protocol0',
    path: w.path,
    nav: 'docs',
    css: ['docs.css'],
    title: `${w.title} - ${frame.tabSuffix}`,
    description: w.description,
    body: () => {
      const ids = new Set<string>();
      for (const s of spec.sections) {
        if (ids.has(s.id)) throw new Error(`docs page ${spec.id} uses the anchor ${s.id} twice`);
        ids.add(s.id);
      }
      return `<div class="docs">
<nav class="docs-menu" aria-label="${esc(frame.menuLabel)}">${menuLinks(spec.id)}</nav>
<details class="docs-switch"><summary><span class="docs-switch-small">${esc(frame.section)}</span><span class="docs-switch-now">${esc(w.name)}${icon('chevron-down', { size: 18, color: '#31333f' })}</span></summary><nav class="docs-switch-list" aria-label="${esc(frame.switchLabel)}">${menuLinks(spec.id)}</nav></details>
<article class="docs-main">
<p class="docs-crumb"><a href="/docs/">${esc(frame.section)}</a>&nbsp; /&nbsp; ${esc(group.name)}&nbsp; /&nbsp; ${esc(w.name)}</p>
<h1>${esc(w.name)}</h1>
<p class="docs-lead">${t(w.lead)}</p>
${spec.intro ?? ''}
${spec.sections.map(sectionHtml).join('\n')}
<div class="docs-end">
${next ? `<div class="docs-next"><p class="docs-small">${esc(frame.next)}</p><p class="docs-end-link"><a href="${esc(next.path)}">${esc(next.name)}</a></p></div>` : '<div class="docs-next"></div>'}
<div class="docs-edit"><p class="docs-small">${esc(frame.wrong)}</p><p class="docs-end-link">${cfgLink('github', frame.edit, { suffix: spec.edit })}</p></div>
</div>
</article>
<aside class="docs-toc">${toc(spec.sections)}</aside>
</div>`;
    },
  };
}
