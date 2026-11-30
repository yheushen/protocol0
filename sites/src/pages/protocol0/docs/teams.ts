// protocol0.org documentation: Teams inside a community. 1 program (run id 'teams').
// The words say team, and so does the code: teams and { type: 'team', id }.
import { code, output } from '../../../lib/html.ts';
import { docsPage, stepSections, para } from '../../../lib/docs.ts';
import { teams as W } from '../../../words/protocol0.ts';

const RUN = 'teams';

const BLOCKS = [
  `
import { ready, newKeyPair, publicOf, memberId } from 'protocol0'
import { syncDirect, Copy, type KeyPair } from 'protocol0'

await ready()
const [ann, bob, cat, dan, eve] = [1, 2, 3, 4, 5].map(() => newKeyPair())
const id = (key: KeyPair) => memberId(publicOf(key).sign)

const relief = Copy.start({
  key: ann,
  me: { name: 'Ann' },
  name: 'Flood Relief Network',
  founders: [
    { name: 'Bob', key: publicOf(bob) },
    { name: 'Cat', key: publicOf(cat) },
    { name: 'Dan', key: publicOf(dan) },
    { name: 'Eve', key: publicOf(eve) },
  ],
  pages: [{ id: 'rota', name: 'Boat rota', content: 'Crew 1 takes the boat on Monday.' }],
  teams: [
    {
      id: 'boats',
      name: 'Boat crews',
      members: [id(ann), id(bob), id(cat)],
      pages: ['rota'],
      powers: ['keep-pages'],
    },
  ],
})
const team = relief.view().teams[0]
console.log(team.name + ' has ' + team.members.length + ' of 5 members')`,
  `
const code = relief.propose({
  title: 'Boat rota for this week',
  change: { type: 'page', page: 'rota', content: 'Crew 2 takes the boat on Monday.' },
  body: { type: 'team', id: 'boats' },
})
const open = relief.view().proposals[0]
const signed = open.count + ' of ' + open.size + ' team members signed'
console.log(signed + ' and ' + open.needed + ' are needed')`,
  `
const bobsCopy = Copy.load({ key: bob, items: relief.items() })
const dansCopy = Copy.load({ key: dan, items: relief.items() })
bobsCopy.sign(code)
syncDirect(relief, bobsCopy, dansCopy)

const seen = dansCopy.view()
const rota = seen.pages.find((p) => p.id === 'rota')
const status = seen.proposals[0].status
console.log('Dan is outside the team and sees the proposal as ' + status)
console.log('Dan reads ' + rota?.content)`,
];

const OUT = `Boat crews has 3 of 5 members
1 of 3 team members signed and 2 are needed
Dan is outside the team and sees the proposal as decided
Dan reads Crew 2 takes the boat on Monday.`;

const sections = stepSections(W.steps, (i) => (i < 3 ? code(BLOCKS[i], { run: RUN }) + (i === 2 ? output(RUN, OUT) : '') : ''));

export default docsPage({
  id: 'teams',
  edit: '/edit/main/sites/src/pages/protocol0/docs/teams.ts',
  intro: para(W.note, 'docs-intro'),
  sections,
});
