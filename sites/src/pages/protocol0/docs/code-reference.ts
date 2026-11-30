// protocol0.org documentation: The code reference. Every export of protocol0/src/index.ts and nothing else.
import { esc } from '../../../lib/html.ts';
import { exportsOfIndex } from '../../../lib/protocol.ts';
import { docsPage, para, t, type Section } from '../../../lib/docs.ts';
import { codeReference as W } from '../../../words/protocol0.ts';

function items(list: { name: string }[]): string {
  return `<ul class="docs-ex">${list
    .map((e) => {
      const line = W.lines[e.name];
      return `<li data-export="${esc(e.name)}"><code class="docs-ex-name">${esc(e.name)}</code><p>${t(line)}</p></li>`;
    })
    .join('')}</ul>`;
}

export default docsPage({
  id: 'code-reference',
  edit: '/edit/main/sites/src/words/protocol0.ts',
  get sections(): Section[] {
    const all = exportsOfIndex();
    // A new export without a line here stops the build, so it cannot slip through.
    const missing = all.filter((e) => !W.lines[e.name]).map((e) => e.name);
    if (missing.length) throw new Error(`the code reference has no line for the export(s): ${missing.join(', ')}`);
    // A line for a name that is not an export stops the build too, so the page lists nothing else.
    const names = new Set(all.map((e) => e.name));
    const extra = Object.keys(W.lines).filter((n) => !names.has(n));
    if (extra.length) throw new Error(`the words file has a line for a name that protocol0 does not export: ${extra.join(', ')}`);
    return [
      { id: 'values', title: W.valuesTitle, html: para(W.valuesText) + items(all.filter((e) => !e.isType)) },
      { id: 'types', title: W.typesTitle, html: para(W.typesText) + items(all.filter((e) => e.isType)) },
    ];
  },
});
