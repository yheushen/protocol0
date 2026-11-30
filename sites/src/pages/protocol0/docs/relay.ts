// protocol0.org documentation: Send entries through a relay. 1 program (run id 'relay').
// The check swaps the address https://relay.protocol0.org for a relay it starts on this Mac.
import { code, output } from '../../../lib/html.ts';
import { docsPage, stepSections } from '../../../lib/docs.ts';
import { relay as W } from '../../../words/protocol0.ts';

const RUN = 'relay';

const BLOCKS = [
  `
import { ready, newKeyPair, publicOf, HttpRelay, sync, Copy } from 'protocol0'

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
})
const bobsCopy = Copy.load({ key: bob, items: relief.items() })`,
  `
const relay = new HttpRelay('https://relay.protocol0.org')
const code = relief.propose({
  title: 'Send $40,000 to Hill End',
  change: { type: 'page', page: 'fund', content: 'The fund holds $50,000.' },
})

const sent = await sync(relief, [relay])
const reached = sent.reached.length
console.log('Ann reached ' + reached + ' relay and ' + sent.silent.length + ' stayed silent')`,
  `
const got = await sync(bobsCopy, [relay])
console.log('Bob received ' + got.received + ' entry from the relay')

bobsCopy.sign(code)
await sync(bobsCopy, [relay])
await sync(relief, [relay])
console.log('Ann sees the proposal as ' + relief.view().proposals[0].status)`,
  `
const off = new HttpRelay('http://127.0.0.1:9')
const both = await sync(relief, [relay, off])
console.log('Ann reached ' + both.reached.length + ' of 2 relays')`,
];

const OUT = `Ann reached 1 relay and 0 stayed silent
Bob received 1 entry from the relay
Ann sees the proposal as decided
Ann reached 1 of 2 relays`;

export default docsPage({
  id: 'relay',
  edit: '/edit/main/sites/src/pages/protocol0/docs/relay.ts',
  sections: stepSections(W.steps, (i) => code(BLOCKS[i], { run: RUN }) + (i === 3 ? output(RUN, OUT) : '')),
});
