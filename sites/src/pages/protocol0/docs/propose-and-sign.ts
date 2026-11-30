// protocol0.org documentation: Propose and sign. 1 program (run id 'sign').
import { code, output } from '../../../lib/html.ts';
import { docsPage, stepSections } from '../../../lib/docs.ts';
import { sign as W } from '../../../words/protocol0.ts';

const RUN = 'sign';

const BLOCKS = [
  `
import { ready, newKeyPair, publicOf, syncDirect, Copy } from 'protocol0'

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
  `
const code = relief.propose({
  title: 'Send $40,000 to Hill End',
  change: { type: 'page', page: 'fund', content: 'The fund holds $50,000.' },
})
const open = relief.view().proposals[0]
console.log(open.count + ' of ' + open.size + ' signed so it stays ' + open.status)`,
  `
const bobsCopy = Copy.load({ key: bob, items: relief.items() })
bobsCopy.sign(code)
syncDirect(relief, bobsCopy)
const done = relief.view().proposals[0]
console.log(done.count + ' of ' + done.size + ' signed so it is ' + done.status)`,
  `
const fund = relief.view().pages.find((p) => p.id === 'fund')
console.log(fund?.content)`,
];

const OUT = `1 of 3 signed so it stays open
2 of 3 signed so it is decided
The fund holds $50,000.`;

export default docsPage({
  id: 'sign',
  edit: '/edit/main/sites/src/pages/protocol0/docs/propose-and-sign.ts',
  sections: stepSections(W.steps, (i) => code(BLOCKS[i], { run: RUN }) + (i === 3 ? output(RUN, OUT) : '')),
});
