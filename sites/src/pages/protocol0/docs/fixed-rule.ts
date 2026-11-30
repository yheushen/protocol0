// protocol0.org documentation: The fixed rule. The 18 rules of rules(), each with a short summary.
// A summary written by hand in the words file wins. Without one the page takes the first 1 or 2 sentences of
// the rule from Part 1 of docs/PROTOCOL.md at build time. A rule with neither makes the build fail.
import { esc } from '../../../lib/html.ts';
import { rules } from '../../../lib/protocol.ts';
import { docsPage, firstSentences, para, ruleParagraphs, type Section } from '../../../lib/docs.ts';
import { fixedRule as W } from '../../../words/protocol0.ts';

export default docsPage({
  id: 'fixed-rule',
  edit: '/edit/main/docs/PROTOCOL.md',
  intro: `${para(W.sourceNote, 'docs-intro')}${para(W.note, 'docs-intro')}`,
  get sections(): Section[] {
    const paragraphs = ruleParagraphs();
    return rules().map((r) => {
      const found = paragraphs.find((p) => p.id === r.id);
      const written = W.summaries[r.n];
      if (!written && !found) throw new Error(`rule ${r.id} has no summary in the words file and no paragraph in docs/PROTOCOL.md`);
      const summary = written ?? firstSentences(found!.text);
      // Rule 9 carries the note on the 2 meanings of the word community.
      const note = r.n === 9 ? para(W.communityNote, 'docs-note') : '';
      return {
        id: r.id.toLowerCase(),
        n: r.n,
        title: r.name,
        cls: 'docs-rule',
        attrs: `data-rule="${esc(r.id)}"`,
        html: `<p>${esc(summary)}</p>${note}`,
      };
    });
  },
});
