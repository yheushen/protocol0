// protocol0.org documentation: Run your own relay. The text is relay/README.md, read at build time.
// 1 sentence of our own stands under the text of the README (the README is not ours to edit).
import { md, repoFile } from '../../../lib/html.ts';
import { docsPage, para, type Section } from '../../../lib/docs.ts';
import { runRelay as W } from '../../../words/protocol0.ts';

export default docsPage({
  id: 'run-a-relay',
  edit: '/edit/main/relay/README.md',
  get sections(): Section[] {
    const src = repoFile('relay/README.md');
    if (src === null) throw new Error('relay/README.md is missing');
    // The first line is the title of the file, which the page already has as its h1.
    const text = src.replace(/^#[^\n]*\n/, '').trim();
    const at = text.search(/^1\. /m);
    if (at < 0) throw new Error('relay/README.md holds no numbered list');
    return [
      { id: 'what-a-relay-does', title: W.introTitle, html: md(text.slice(0, at)) },
      { id: 'set-it-up', title: W.stepsTitle, html: md(text.slice(at)) + para(W.relayNote, 'docs-note') },
    ];
  },
});
