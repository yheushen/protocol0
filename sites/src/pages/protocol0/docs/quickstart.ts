// protocol0.org documentation: Quick start. The 5 steps are 1 program (run id 'quickstart').
import { code, output } from '../../../lib/html.ts';
import { docsPage, para, type Section } from '../../../lib/docs.ts';
import { quickstart as W } from '../../../words/protocol0.ts';

const RELAY = 'https://relay.protocol0.org';

const SRC: { src: string; lang?: 'ts' | 'sh' }[] = [
  { src: 'npm install protocol0', lang: 'sh' },
  {
    src: `
import { ready, newKeyPair, publicOf, Copy } from 'protocol0'

await ready()
const bob = newKeyPair()
const cat = newKeyPair()

const relief = Copy.start({
  key: newKeyPair(),
  me: { name: 'Ann' },
  name: 'Flood Relief Network',
  founders: [
    { name: 'Bob', key: publicOf(bob) },
    { name: 'Cat', key: publicOf(cat) },
  ],
  pages: [{ id: 'fund', name: 'Relief fund', content: 'The fund holds $90,000.' }],
})`,
  },
  {
    src: `
const code = relief.propose({
  title: 'Send $40,000 to Hill End',
  change: { type: 'page', page: 'fund', content: 'The fund holds $50,000.' },
})`,
  },
  {
    src: `
import { HttpRelay, sync } from 'protocol0'

await sync(relief, [new HttpRelay('${RELAY}')])`,
  },
  {
    src: `
import { syncDirect } from 'protocol0'

const bobsCopy = Copy.load({ key: bob, items: relief.items() })
bobsCopy.sign(code)
syncDirect(relief, bobsCopy)
console.log(relief.view().proposals[0].status)`,
  },
];

const sections: Section[] = W.steps.map((s, i) => {
  const run = i === 0 ? undefined : 'quickstart';
  let html = para(s.text) + code(SRC[i].src, { lang: SRC[i].lang ?? 'ts', run });
  if (i === 4) html += output('quickstart', 'decided', W.outputLabel);
  if ('after' in s && s.after) html += para(s.after);
  if ('note' in s && s.note) html += para(s.note, 'docs-note');
  return { id: 'step-' + (i + 1), n: i + 1, title: s.title, html };
});

export default docsPage({ id: 'quickstart', sections, edit: '/edit/main/sites/src/pages/protocol0/docs/quickstart.ts' });
