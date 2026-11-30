// protocol0.org documentation: Start a community. 1 program (run id 'start').
import { code, output } from '../../../lib/html.ts';
import { docsPage, para, stepSections } from '../../../lib/docs.ts';
import { start as W } from '../../../words/protocol0.ts';

const RUN = 'start';

const BLOCKS = [
  `
import { ready, newKeyPair, publicOf, needed, Copy } from 'protocol0'

await ready()
const ann = newKeyPair()
const bob = newKeyPair()
const cat = newKeyPair()`,
  `
const relief = Copy.start({
  key: ann,
  me: { name: 'Ann' },
  name: 'Flood Relief Network',
  founders: [
    { name: 'Bob', key: publicOf(bob) },
    { name: 'Cat', key: publicOf(cat) },
  ],
  subchats: [{ id: 'general', name: 'General' }],
  pages: [{ id: 'fund', name: 'Relief fund', content: 'The fund holds $90,000.' }],
})`,
  `
const view = relief.view()
const signatures = needed(view.settings.rulePage, view.members.length)
console.log(view.name + ' has ' + view.members.length + ' members')
console.log('Pages: ' + view.pages.map((p) => p.name).join(', '))
console.log('A change needs ' + signatures + ' signatures')
console.log('Sub chats: ' + view.subchats.map((s) => s.name).join(', '))`,
];

const OUT = `Flood Relief Network has 3 members
Pages: Constitution, Rule book, Relief fund
A change needs 2 signatures
Sub chats: General`;

export default docsPage({
  id: 'start',
  edit: '/edit/main/sites/src/pages/protocol0/docs/start-a-community.ts',
  intro: para(W.communityNote, 'docs-intro'),
  sections: stepSections(W.steps, (i) => {
    if (i === 0) return code(BLOCKS[0], { run: RUN });
    if (i === 1) return code(BLOCKS[1], { run: RUN });
    if (i === 2) return code(BLOCKS[2], { run: RUN }) + output(RUN, OUT);
    return '';
  }),
});
