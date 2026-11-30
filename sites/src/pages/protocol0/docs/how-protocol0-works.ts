// protocol0.org documentation: How protocol0 works. Part 1 of docs/PROTOCOL.md, read at build time.
import { md } from '../../../lib/html.ts';
import { docsPage, para, part1, type Section } from '../../../lib/docs.ts';
import { how as W } from '../../../words/protocol0.ts';

export default docsPage({
  id: 'how',
  edit: '/edit/main/docs/PROTOCOL.md',
  get sections(): Section[] {
    return [
      { id: 'in-short', title: W.shortTitle, html: W.short.map((p) => para(p)).join('') },
      { id: 'the-rules', title: W.rulesTitle, html: md(part1()) },
    ];
  },
});
