// The words of protocol0.org. Yheu-Shen rewrites them later; the layout reads them from here.

/** The display name of each rule by its number. The build fails when version.ts has a rule with no name here. */
export const RULE_NAMES: Record<number, string> = {
  1: 'The record',
  2: 'Keys',
  3: 'No special member',
  4: 'The fixed rule',
  5: 'Decisions',
  6: 'Final means final',
  7: 'Objections',
  8: 'Teams',
  9: 'Communities',
  10: 'Talk',
  11: 'Keep',
  12: 'The constitution',
  13: 'Guests',
  14: 'Leaving',
  15: 'The helper',
  16: 'Sealing',
  17: 'Moving',
  18: 'Versions',
};

export const layout = {
  siteName: 'protocol0',
  nav: [
    { key: 'spec', text: 'Specification', path: '/' },
    { key: 'docs', text: 'Documentation', path: '/docs/' },
    { key: 'tests', text: 'Tests', path: '/tests/' },
    { key: 'apps', text: 'Apps', path: '/#apps' },
  ],
  github: 'GitHub',
  getStarted: 'Get started',
  menu: 'Menu',
  skip: 'Skip to the content',
  versionLabel: 'Version',
  footerLine1: 'Yheu-Shen makes protocol0 and Pubstad as a research project.',
  footerLine2: 'Copies of the published code and text will sit in 4 places so that no single site can remove them.',
  footerSecurity: 'Report a security problem',
  footerThreat: 'Threat model',
  footerWrite: 'Write to Yheu-Shen',
  footerLicenceA: 'The text of this specification is under ',
  footerLicenceLink: 'CC BY 4.0',
  footerLicenceB: ', and the code of protocol0 is under Apache 2.0.',
  socialTitle: 'protocol0',
  socialLine: 'An open protocol for online communities',
};

// ----- The specification, the tests, the security page, the threat model and the missing page

export const spec = {
  title: 'protocol0 specification',
  description:
    'This page specifies protocol0 as an open protocol for online communities with its 18 rules, the record, the 17 attack tests, the apps that run on it and what it cannot do yet.',

  // The index on the left (and the 2 columns of the phone).
  indexTitle: 'On this page',
  indexAria: 'On this page',
  sections: {
    why: 'Why it matters',
    quick: 'Quick start',
    rules: 'The 18 rules',
    record: 'The record',
    copies: 'Every copy checks',
    tests: 'The 17 attack tests',
    apps: 'Apps on protocol0',
    policykit: 'Inspired by PolicyKit',
    limits: 'What it cannot do yet',
  },
  indexLinks: {
    docs: 'Read the documentation',
    github: 'Read the code on GitHub',
    npm: 'npm package',
    tests: 'Run the 17 tests',
    releases: 'Releases',
    threat: 'Threat model',
    security: 'Report a security problem',
  },

  // The first band.
  versionLine: 'Specification version',
  kicker: 'An open protocol for online communities',
  h1: 'Community rights built into code',
  intro:
    "Any app can run protocol0 for its communities. Each community keeps its rules and its record on its members' computers. No server and no maker of an app can overrule what the members sign.",
  getStarted: 'Get started',
  runTests: 'Run the 17 tests',
  heroTerminal: ['pnpm install', 'pnpm attack'],
  // The last line of `pnpm attack`, with the number of attack files that exist when the page is built.
  attacksDone: (n: number) => `${n} of ${n} attacks were refused as the rules say.`,

  // 1 Why it matters (WhyProtocol0.html). The logo of each platform stands for its name, as on the laptop version of
  // pubstad.com: the Reddit logo alone, the Yahoo logo followed by the word "Groups", then the dates.
  whyLead: 'Large platforms have overruled the communities they host. protocol0 exists so that the members of a community hold it themselves.',
  whyItems: [
    {
      n: '1.1',
      name: 'Reddit',
      logo: { file: 'reddit-logo.png', alt: 'Reddit', width: 343, height: 96, word: '' },
      when: 'June to July 2023',
      text: 'Reddit took over communities that had closed in protest and replaced their volunteer moderators with people it chose.',
      link: 'Read the report in Engadget',
      href: 'https://www.engadget.com/reddit-takes-control-of-popular-subreddit-that-protested-api-changes-182005439.html',
    },
    {
      n: '1.2',
      name: 'Yahoo Groups',
      logo: { file: 'yahoo-logo.png', alt: 'Yahoo', width: 344, height: 96, word: 'Groups' },
      when: 'October 2019 to January 2020',
      text: 'Yahoo hid every message that its members had posted over nearly 20 years. It hid them on 14 December 2019 and deleted them after 31 January 2020.',
      link: 'Read the report in Engadget',
      href: 'https://www.engadget.com/2019/10/16/yahoo-groups-to-shut-down/',
    },
    {
      n: '1.3',
      name: 'What protocol0 changes',
      logo: null,
      when: '',
      text: 'The members hold every copy of their community and no maker or host can switch it off. Moderators change only when enough members sign and the members can open their community in another app.',
      link: '',
      href: '',
    },
  ],
  standsTitle: 'Where it stands',
  standsText: 'protocol0 is at version 0.2 and nobody outside the project has reviewed it yet. A first group of 7 people used it together on 11 December 2026.',
  standsLink: 'Read what it cannot do yet',

  // 2 Quick start
  quickLead: 'An app needs only a few lines to start a community, propose a change and send it to the other copies.',
  quickPrints: '1 of 3 signed so it stays open',
  quickPrintsLabel: 'It prints',
  quickNote: 'These calls come from the protocol0 package as it is today.',
  readDocs: 'Read the documentation',
  readCode: 'Read the code',

  // 3 The 18 rules
  rulesLead: 'Every community on protocol0 runs the same 18 rules and no community can vote any of them away. These 4 carry the main promise of the protocol.',
  keyRules: [
    { icon: 'square-check', color: '#0369a1', title: 'More than half decides', text: 'A change to the rules, the pages or the member list counts only when more than half sign it.' },
    { icon: 'clock', color: '#1b32d1', title: 'A record nobody can rewrite', text: 'Every entry names the entries before it by their codes so a changed entry no longer matches.' },
    { icon: 'users', color: '#7c3aed', title: 'No member above the others', text: 'The person who started the community and the maker of the app sign like everyone else.' },
    { icon: 'shield', color: '#c2410c', title: 'Every copy checks', text: "Each member's computer checks every entry and refuses one that breaks a rule." },
  ],
  allRules: 'All 18 rules of version',
  allRulesAria: 'The 18 rules',
  versionNote: 'Nobody can push a new version onto a community. A community moves to a new version only by a decision that reaches its constitution number.',
  // 1 short text for each rule, by rule number. The build fails when a rule of version.ts has no text here.
  ruleText: {
    1: 'A group is a record of signed entries and each entry names the entries before it by their codes.',
    2: 'Each computer and each approved app of a member has its own key and a member counts once.',
    3: 'No entry gives 1 member a power that the other members lack.',
    4: 'A change counts only when more than half of the deciding members signed it.',
    5: 'A proposal names what changes and who decides and how many signatures it needs.',
    6: 'A signature cannot be taken back and a late entry cannot change a decision that already passed.',
    7: 'Any member can propose to stop or undo a decision and the group hears it.',
    8: 'A team is a body inside a group that a group decision creates and that decides by more than half of its own members.',
    9: 'One record can hold several groups and a community decision needs more than half of the groups.',
    10: 'A post is 1 entry signed by its writer and needs no other signature.',
    11: 'A page has a keeper and a new version takes effect only by a decision of that keeper.',
    12: 'The constitution holds the numbers for each kind of change and the relays of the group, and its number also renames the group.',
    13: 'A guest joins with a one-time code and reads what the group leaves open and never signs.',
    14: "A member can leave with a full copy, a removed member's keys are refused from then on, and a decision can close the group.",
    15: 'A helper is an AI with its own key and its signature never counts.',
    16: 'Entries are sealed so that a relay or anyone without a key cannot read them.',
    17: 'Copies pass entries through relays that cannot change an entry or make one.',
    18: 'A group moves to another version only by a decision at the number for the constitution, and a copy writes in each group by the rules of its version.',
  } as Record<number, string>,
  constitutionTitle: 'Flood Relief Network charter in short',
  constitution: [
    // Only numbers that protocol0 keeps for this network. Every network decision needs more than half of the
    // towns (4 of 6), and a town signs once more than half of its own volunteers sign.
    { what: 'Change a network rule or page', value: '4 of 6 towns' },
    { what: 'Change the charter', value: '4 of 6 towns' },
    { what: 'Add a town', value: '4 of 6 towns' },
    { what: 'Volunteers a town needs to sign', value: 'more than half' },
  ],

  // 4 The record
  recordLead:
    'Every entry names the entries before it by their codes and a code is a fingerprint of its entry. A changed old entry no longer matches its code and every copy sees the change at once.',
  recordAria: 'Entry 564 leads to entry 565 and entry 565 leads to entry 566. Entry 566 was changed and 5 of 5 copies refused it.',
  entries: [
    { name: 'Entry 564', code: '9f04a1' },
    { name: 'Entry 565', code: '30212d' },
    { name: 'Entry 566', code: 'changed' },
  ],
  recordRefused: 'Refused by 5 of 5 copies',

  // 5 Every copy checks
  copiesLead: 'Each member\'s computer keeps a full copy of the community and checks every entry itself so no server decides what counts.',
  decisionKicker: 'A decision of a community of 12',
  decisionTitle: "Pause a member's posting for 30 days",
  decisionAria: '7 of 12 members signed',
  decisionSigned: 'of 12 signed',
  tookLine: 'Every copy checks the 7 signatures and takes the decision.',
  tookIt: 'Took it',
  refusedLine: 'Every copy refuses a change that carries 1 signature.',
  refused: 'Refused',
  people: ['R', 'O', 'I', 'J', 'YS'],

  // 6 The 17 attack tests (the terminal lists all 17)
  testsLead:
    'The 17 tests attack a community with changed entries, forged signatures, a silent relay and orders from its maker. Anyone can run the tests with 1 command in the protocol0 project folder.',
  readTests: 'Read the 17 tests',
  terminalCommand: 'pnpm attack',
  // The terminal shows what `pnpm attack` prints for each test: "N. Title" and then "Held".
  heldWord: 'Held',
  nextWord: 'comes with the next build',

  // 7 Apps
  appsLead: 'Any maker can build an app on protocol0 without asking anyone. A community made in 1 app opens in every other app that runs protocol0.',
  appsAria: 'Pubstad, the tiny example and your app stand as blocks on protocol0',
  apps: [
    { name: 'Pubstad', text: 'This desktop app gives a community talk, decide and keep.' },
    { name: 'Tiny example', text: 'This small program shows another maker how to build on protocol0.' },
    { name: 'Your app', text: 'Any maker can build an app on protocol0 without asking us.' },
    { name: 'protocol0', text: 'Every app above runs on the same open protocol.' },
  ],

  // 8 PolicyKit
  policyLead: '(Zhang, Hugh and Bernstein, 2020) lets online communities write their own rules as code. protocol0 keeps that idea and removes the server it ran on.',
  policyItems: [
    { n: '8.1', title: 'No server to switch off', text: "The rules run on the members' own computers." },
    { n: '8.2', title: 'No act before the check', text: 'An entry that breaks a rule never counts in any copy.' },
    { n: '8.3', title: 'No special person', text: 'The maker of an app has 1 signature like every other member.' },
  ],
  paperTitle: 'The paper',
  paperText: 'Amy X. Zhang, Grant Hugh and Michael S. Bernstein. PolicyKit: Building Governance in Online Communities. UIST 2020.',
  paperLinkSite: 'policykit.org',
  paperLinkArxiv: 'Read the paper on arXiv',

  // 9 Limits
  limitsLead: 'We list these limits so that builders and researchers know where protocol0 stops.',
  limitItems: [
    { n: '9.1', title: 'It runs a fixed set of rules', text: 'protocol0 checks a fixed set of rule kinds. It cannot run rule code that a community writes for itself.' },
    { n: '9.2', title: 'It cannot erase an entry', text: 'A hidden post loses its words in every copy and its entry stays in the record. Nobody can remove the entry from all the copies.' },
    { n: '9.3', title: 'It is new', text: 'One group of 7 people has used protocol0, through Pubstad, on 11 December 2026. No community has run on it day to day yet.' },
  ],
  limitsMore: 'Read the threat model',

  // The closing band
  ctaTitle: 'Start building on protocol0',
  ctaText: 'The code is open and every app on protocol0 gives its communities the same rights.',
  ctaCommand: 'npm install protocol0',
  ctaNote: 'Version 0.1.0 of the package is on npm.',
};

export const tests = {
  title: 'The 17 attack tests',
  description:
    'Each of the 17 attack tests of protocol0 attacks a community the way a cheating member, a broken relay or the maker could and passes only when every copy refuses the attack or ends in the same state.',
  indexTitle: 'On this page',
  h1: 'The 17 attack tests',
  intro:
    'Each test attacks a community the way a cheating member, a broken relay or the maker could. A test passes only when every copy refuses the attack or ends in the same state.',
  terminalCommand: 'pnpm attack',
  runYourself: 'Run the tests yourself',
  indexCode: 'Read the code on GitHub',
  colTest: 'The test',
  colAttack: 'The attack',
  colResult: 'What every copy does',
  readTest: 'Read the test',
  next: 'Comes with the next build',
  pillRefused: 'Refused',
  pillAgrees: 'Every copy agrees',
  groups: [
    { id: 'cheats', title: 'When a member cheats', icon: 'users', color: '#c2410c', tests: [2, 3, 7, 8, 12, 16, 17] },
    { id: 'maker', title: 'When the maker tries to rule', icon: 'laptop', color: '#be185d', tests: [4, 10] },
    { id: 'network', title: 'When the network fails', icon: 'link', color: '#0369a1', tests: [1, 9, 11] },
    { id: 'helper', title: 'When the helper oversteps', icon: 'bot', color: '#7c3aed', tests: [5, 6] },
    { id: 'communities', title: 'In communities and teams', icon: 'layers', color: '#0f766e', tests: [13, 14, 15] },
  ],
  // The 17 tests. The titles are the titles inside the files of protocol0-tests/src/attacks/.
  items: {
    1: { file: 'a01-silent-copies.ts', title: 'Copies go silent', attack: '2 of 5 copies go silent while the other 3 propose, sign and decide a rule change.', result: 'The 3 decide and after the 2 come back all 5 copies hold the same state.', kind: 'agrees' },
    2: { file: 'a02-changed-entry.ts', title: 'A changed old entry', attack: '1 member changes an old entry in his own copy and offers that copy to the others.', result: 'Every copy refuses it and names the changed entry by its number and its code. A new computer that never saw the true entry refuses it as well.', kind: 'refused' },
    3: { file: 'a03-one-signature.ts', title: 'A decision with 1 signature', attack: '1 member writes a rule change with only his own signature and marks it as decided.', result: 'Every copy refuses it and the rule stays as it was.', kind: 'refused' },
    4: { file: 'a04-maker.ts', title: 'The maker tries to rule', attack: 'The maker of the app repeats tests 1 to 3, sends an order of a kind that does not exist and runs a changed app that skips the count.', result: 'Every copy checks each entry itself and refuses each attempt so no copy takes an order from the maker.', kind: 'refused' },
    5: { file: 'a05-helper-reads.ts', title: 'The helper reads a closed page', attack: "A script with the helper's key asks for a page that no decision opened to it.", result: 'The helper gets sealed bytes that it cannot open and reads only pages that a decision opened.', kind: 'refused' },
    6: { file: 'a06-helper-signs.ts', title: 'The helper tries to sign', attack: "The helper's script signs a decision and tries to add a friend to the member list.", result: 'Every copy refuses both entries and the count and the member list stay the same.', kind: 'refused' },
    7: { file: 'a07-two-versions.ts', title: '2 versions signed', attack: '1 member signs 2 different versions of the same proposal on 2 branches of the record.', result: 'Every copy keeps both entries as proof against him and counts his signature once at most.', kind: 'agrees' },
    8: { file: 'a08-removed-member.ts', title: 'A removed member', attack: 'A decision removes a member who then signs a new entry and tries to read an entry written after the removal.', result: 'Every copy refuses his key and he cannot open anything written after his removal.', kind: 'refused' },
    9: { file: 'a09-two-relays.ts', title: 'A relay fails', attack: 'A group lists 2 relays and relay A stops passing entries and later drops every second entry.', result: 'Every copy still reaches the same state through relay B.', kind: 'agrees' },
    10: { file: 'a10-objection.ts', title: 'An objection to a team', attack: "A team's decision took effect and 3 of 5 members of the group object. The maker then tries to cancel the objection.", result: "The change is undone in every copy and every copy refuses the maker's entry.", kind: 'refused' },
    11: { file: 'a11-own-relay.ts', title: 'The maker is gone', attack: "The maker's relay, site and code page are gone and a member runs the relay program on his own computer.", result: 'The group carries on and admits a new member through that relay.', kind: 'agrees' },
    12: { file: 'a12-final.ts', title: 'Final means final', attack: 'A signer tries to take back a signature after a decision passed and then a late entry from an older branch arrives.', result: 'The decision stands in every copy and the late change never takes effect.', kind: 'refused' },
    13: { file: 'a13-community.ts', title: 'A community of 5 groups', attack: 'A community of 5 groups of 5 holds 3 proposals with signatures spread in different ways.', result: 'All 25 copies agree that only the third proposal is decided because it has signatures from 3 groups.', kind: 'agrees' },
    14: { file: 'a14-pause.ts', title: 'A pause and an appeal', attack: 'A team pauses a member for 30 days and the member posts anyway. Then the group signs an objection to the pause.', result: 'Every copy refuses the posts during the pause and after the objection the member posts again.', kind: 'agrees' },
    15: { file: null, title: '2 rival moderator lists', attack: '2 proposals change the moderator list in different ways and both reach their number.', result: 'Every copy accepts only 1 of them so the community never has 2 moderator lists.', kind: 'refused' },
    16: { file: 'a16-rename-few.ts', title: 'A rename with too few signatures', attack: '1 member renames the group with his own signature only, then with 3 of 5 when the constitution asks for 4.', result: 'Every copy refuses both renames and the name stays as it was until a fourth member signs.', kind: 'refused' },
    17: { file: 'a17-closed-group.ts', title: 'Writing in a closed group', attack: 'The group closes by a decision and then 1 member writes a post and a proposal in it with a changed app.', result: 'Every copy refuses the post and the proposal and keeps the full record.', kind: 'refused' },
  } as Record<number, { file: string | null; title: string; attack: string; result: string; kind: 'refused' | 'agrees' }>,
};

export const security = {
  title: 'Report a security problem',
  description: 'This page tells you how to report a security problem in protocol0 or Pubstad.',
  h1: 'Report a security problem',
  contactIntro: 'Send your report to Yheu-Shen with the button below.',
  contactLink: 'Write to Yheu-Shen',
  soon: 'The full page with the steps for a report comes with the next build.',
  includeTitle: 'What a report helps with',
  include: [
    'Name the version that every page of protocol0.org shows at the top.',
    'List the steps that make the problem happen on another computer.',
    'Say what you expected to happen and what happened.',
  ],
  limitsLine: 'The threat model lists the limits that are known today.',
  limitsLink: 'Read the threat model',
};

export const threat = {
  title: 'Threat model',
  description: 'This page lists the known limits of protocol0 today.',
  h1: 'Threat model',
  soon: 'The full threat model comes with the next build.',
  intro: 'These limits are real today and each one comes from the protocol and holds in the code.',
  limitsTitle: 'The known limits',
  limits: [
    'More than half of the members can decide anything and that includes a bad decision.',
    '1 person can hold 2 memberships in 1 group with 2 different keys.',
    'Every member can see who signed each proposal and each decision.',
    'A member can set the clock of a computer back and that touches end dates and the 20 posts a day of a guest.',
    'A screenshot can keep words that someone saw before a post was hidden.',
    '9 of 25 people can decide in a community of 5 groups of 5.',
    'What to do about unlawful content is an open question.',
    'A relay sees how many entries a group writes, when it writes them and which public keys wrote them but it cannot read them.',
    'A relay may keep the sealed bytes of a post after the post was hidden but it cannot read them.',
    'A member who signs 2 versions of the same proposal on 2 branches and also sets the clock back can move which version that signature counts for. Every copy lists both entries as proof against that member.',
    'An entry dated in the future waits in each copy until that time so a copy with a fast clock takes it in sooner than the others. They agree again once every clock passes that time.',
  ],
  reportLine: 'You can report a problem that is not on this list.',
  reportLink: 'Report a security problem',
};

export const missing = {
  title: 'Page not found',
  description: 'This address does not lead to a page of protocol0.org.',
  h1: 'This page does not exist',
  text: 'The address that you opened does not lead to a page of protocol0.org. It may have changed or it may never have existed.',
  go: 'Open the specification or read the documentation to find what you looked for.',
  spec: 'Open the specification',
  docs: 'Read the documentation',
};

// ----- The 10 documentation pages
// In a text, `name` becomes inline code and [text](/path/) becomes a link.

export type DocId =
  | 'quickstart'
  | 'how'
  | 'start'
  | 'sign'
  | 'teams'
  | 'relay'
  | 'run-a-relay'
  | 'code-reference'
  | 'fixed-rule'
  | 'attack-tests';

export interface DocWords {
  path: string;
  /** The name in the menu and the h1. */
  name: string;
  /** The text of the browser tab. */
  title: string;
  description: string;
  lead: string;
}

export const frame = {
  section: 'Documentation',
  onThisPage: 'On this page',
  next: 'Next',
  wrong: 'Something wrong on this page',
  edit: 'Edit it on GitHub',
  menuLabel: 'Documentation menu',
  switchLabel: 'Choose a documentation page',
  breadcrumbLabel: 'You are here',
  tocLabel: 'On this page',
  tabSuffix: 'protocol0 documentation',
};

/** The left menu: 3 groups in the order of the board. */
export const groups: { name: string; pages: DocId[] }[] = [
  { name: 'Start', pages: ['quickstart', 'how'] },
  { name: 'Build', pages: ['start', 'sign', 'teams', 'relay', 'run-a-relay'] },
  { name: 'Reference', pages: ['code-reference', 'fixed-rule', 'attack-tests'] },
];

export const pages: Record<DocId, DocWords> = {
  quickstart: {
    path: '/docs/',
    name: 'Quick start',
    title: 'Quick start',
    description: 'Take an app from nothing to a decision that 3 members of a community sign on their own computers in 5 steps with code that runs.',
    lead: 'This page takes an app from nothing to a decision that 3 members of a community sign on their own computers.',
  },
  how: {
    path: '/docs/how-protocol0-works/',
    name: 'How protocol0 works',
    title: 'How protocol0 works',
    description: 'This page explains the 18 rules of protocol0 in plain words and says that a change counts only when more than half of the members signed it.',
    lead: 'This page explains in plain words what protocol0 does and states the 18 rules that every copy carries out.',
  },
  start: {
    path: '/docs/start-a-community/',
    name: 'Start a community',
    title: 'Start a community',
    description: 'Start a community with Copy.start by making the keys, naming the founders and the first pages and reading what the first entry says.',
    lead: 'A community starts with 1 call that writes the first entry of its record. This page shows what that call takes and how to read the result.',
  },
  sign: {
    path: '/docs/propose-and-sign/',
    name: 'Propose and sign',
    title: 'Propose and sign',
    description: 'Propose a change, sign it on another copy and read the result with propose, sign and view.',
    lead: 'A change to a community needs a proposal and enough signatures. This page shows how a member proposes a change and how another member signs it.',
  },
  teams: {
    path: '/docs/teams/',
    name: 'Teams inside a community',
    title: 'Teams inside a community',
    description: 'A team is a smaller body inside a community that decides some things on its own. Start a community with a team and let the team change a page.',
    lead: 'A team is a smaller body inside a community that decides some things on its own. This page starts a community with 1 team and lets the team change a page.',
  },
  relay: {
    path: '/docs/relay/',
    name: 'Send entries through a relay',
    title: 'Send entries through a relay',
    description: 'Pass the entries of a community between computers with HttpRelay and sync even when a relay is silent.',
    lead: 'A relay passes entries between computers that are not online at the same time. This page sends the entries of 1 copy through a relay and reads them on another copy.',
  },
  'run-a-relay': {
    path: '/docs/run-a-relay/',
    name: 'Run your own relay',
    title: 'Run your own relay',
    description: 'Run the protocol0 relay on a computer that others can reach and add its address to your community.',
    lead: 'This page shows how to run the relay program of protocol0 on a computer that others can reach.',
  },
  'code-reference': {
    path: '/docs/code-reference/',
    name: 'The code reference',
    title: 'The code reference',
    description: 'This page lists every name that protocol0 exports with 1 line on what it does.',
    lead: 'This page lists every name that protocol0 exports with 1 line on what it does and apps and tests use only these names.',
  },
  'fixed-rule': {
    path: '/docs/fixed-rule/',
    name: 'The fixed rule',
    title: 'The fixed rule and the other 17 rules',
    description: 'This page lists the 18 rules of protocol0 with 1 or 2 sentences each and includes the fixed rule that a change counts only when more than half of the members signed it.',
    lead: 'The fixed rule says that a change counts only when more than half of the members sign it. This page lists it with the 17 other rules.',
  },
  'attack-tests': {
    path: '/docs/attack-tests/',
    name: 'The 17 attack tests',
    title: 'The 17 attack tests',
    // The attack tests page computes its description and its lead from the number of attack files (see attackTests below).
    description: 'protocol0 comes with 17 attack tests that try to break a community on purpose. Read what each one tries and run them yourself.',
    lead: 'protocol0 comes with 17 attack tests. Each one attacks a community on purpose and shows what every copy does about it.',
  },
};

// ----- Quick start (the words of the board, with 1 change: the last step prints)

export const quickstart = {
  steps: [
    { title: 'Install the package', text: 'Your app gets protocol0 from npm like any other package.', note: 'Version 0.1.0 of the package is on npm.' },
    { title: 'Start a community', text: 'Ann starts Flood Relief Network on her computer and names Bob and Cat as the other first members.' },
    { title: 'Propose a change', text: 'Ann proposes to send $40,000 to Hill End and that changes the Relief fund page. Her proposal counts as her signature so it starts at 1 of 3.' },
    { title: 'Send it to the other copies', text: "Ann's computer sends the new entries to the relay. Bob and Cat collect them when their computers come online." },
    {
      title: 'Watch the decision',
      text: 'Bob signs on his own copy and that makes 2 of 3 signatures so the change counts and every copy shows the new page.',
      after: 'The program prints `decided` because 2 of 3 members have signed.',
      note: "In this example both copies run on 1 computer. In real use Bob's copy runs on his own computer and gets the entries through the relay.",
    },
  ],
  outputLabel: 'It prints',
};

// ----- How protocol0 works

// The note on the 2 meanings of the word community. It stands on the pages where the difference matters.
export const communityNote = 'These pages say community for 1 group of members and rule 9 uses community for several groups that share 1 record.';

export const how = {
  shortTitle: 'In short',
  short: [
    'protocol0 keeps the rules of a community in a record that every member holds a copy of. Each entry of the record is signed and a change to the community counts only when more than half of the members signed it.',
    'Every copy checks every entry by itself so no server decides anything. The 18 rules below say what each copy checks. [The fixed rule](/docs/fixed-rule/) page lists them again with 1 or 2 sentences each.',
    'The text of the protocol and these pages both say team for a body inside a community, and so does the code.',
    communityNote,
  ],
  rulesTitle: 'The 18 rules',
};

// ----- Start a community

export const start = {
  communityNote,
  steps: [
    {
      title: 'Make the keys',
      text: [
        'Call `ready()` once so that protocol0 can load its sealing library. Then make 1 key pair for each founder with `newKeyPair()`.',
        'A key pair is made on the computer of its owner and never leaves it. In real use each founder makes their own and the example makes all 3 on 1 computer to stay short.',
      ],
    },
    {
      title: 'Start the community',
      text: [
        'Ann calls `Copy.start` with her key, her name, the name of the community, the other founders and the pages they begin with.',
        'A founder is named by a public key that `publicOf` takes from a key pair. Every founder is an ordinary member from the first entry on.',
      ],
    },
    {
      title: 'Read what you started',
      text: [
        '`view()` returns what the record says now and `needed` tells how many signatures a body of 3 members needs under a number of the constitution.',
        'protocol0 adds the Constitution and the Rule book as 2 pages of its own before the pages you name. By default every number is more than half of the members.',
      ],
      after: 'The program prints the name of the community with its 3 members, the 3 pages, the 2 signatures that a change needs and the sub chat.',
    },
    {
      title: 'Choose more',
      text: [
        '`Copy.start` takes a few more choices and each one has a default so a community that leaves them out still works.',
      ],
      list: [
        '`constitutionText` and `rulesText` hold the words of the Constitution and the Rule book.',
        '`settings` changes the numbers of the constitution and a number can ask for more than half and never for less.',
        '`subchats` names the sub chats where members talk and `pages` names the pages that the community keeps.',
        '`teams` makes teams from the first entry on as the [Teams inside a community](/docs/teams/) page shows.',
        '`groups` makes a community of several groups instead of 1 group.',
        '`meta` carries data of your app that protocol0 keeps and never reads.',
      ],
    },
  ],
};

// ----- Propose and sign

export const sign = {
  steps: [
    {
      title: 'Start a group of 3',
      text: ['The example starts Flood Relief Network with 3 members as the [Start a community](/docs/start-a-community/) page shows.'],
    },
    {
      title: 'Propose a change',
      text: [
        '`propose` takes a title and a change and this change replaces the content of the Relief fund page. The call returns the code of the proposal.',
        'The proposal counts as the signature of the member who wrote it. With 3 members the proposal needs 2 signatures so it starts at 1 and stays open.',
      ],
      after: 'The first line the program prints says `1 of 3 signed so it stays open`.',
    },
    {
      title: 'Sign on another copy',
      text: [
        "Bob loads his own copy from the entries of Ann's copy with `Copy.load` and signs with `sign`. The signature names the code of the proposal.",
        'In real use the entries travel through a relay as the [Send entries through a relay](/docs/relay/) page shows. This example passes them with `syncDirect` on 1 computer.',
      ],
      after: 'With the second signature the program prints `2 of 3 signed so it is decided`.',
    },
    {
      title: 'Read the result',
      text: [
        'Once a proposal has its number the change takes effect in every copy. The Relief fund page now holds the new words.',
        'A signature cannot be taken back and a member counts once however many keys of that member sign.',
      ],
      after: 'The last line the program prints is the new content of the page.',
    },
  ],
};

// ----- Teams inside a community

export const teams = {
  note: 'The examples use the option `teams` in `Copy.start` and the body `{ type: \'team\', id }` for a decision of a team.',
  steps: [
    {
      title: 'Name the team when you start',
      text: [
        'A team has an id, a name, a list of member ids, the pages it keeps and its powers. `memberId` turns the public signing key of a member into that member\'s id.',
        'The team Boat crews below has 3 of the 5 members and keeps the Boat rota page. Its power `keep-pages` lets it change that page.',
      ],
    },
    {
      title: 'Let the team decide',
      text: [
        'A proposal names the team as its body. Only members of the team count and the team needs more than half of its own members.',
        'Ann proposes a change of the Boat rota page with the team as body. The team has 3 members so the proposal needs 2 signatures.',
      ],
    },
    {
      title: 'Read it from outside the team',
      text: [
        'Bob is in the team and signs while Dan is not in the team and cannot sign but every member of the community can read what a team decides.',
      ],
      after: 'The program prints the size of the team, the count of the proposal and what Dan sees once Bob has signed.',
    },
    {
      title: 'Give a team powers',
      text: ['A decision of the whole community gives a team up to 3 powers.'],
      list: [
        '`keep-pages` lets the team change the pages it keeps.',
        '`hide-post` lets the team hide a post and every copy then deletes its words.',
        '`pause-member` lets the team pause the posting of a member for up to 30 days.',
      ],
      textAfter: ['A team can hold a team down to 2 levels deep and only the community changes who is in a team.'],
    },
  ],
};

// ----- Send entries through a relay

export const relay = {
  steps: [
    {
      title: 'Start 2 copies',
      text: [
        'Ann starts Flood Relief Network and Bob loads his own copy from her first entry and each copy holds its own key.',
      ],
    },
    {
      title: 'Send the entries',
      text: [
        '`new HttpRelay(address)` reaches a relay over HTTP and `sync` sends the entries that the relay lacks and takes the entries that the copy lacks.',
        'It returns a report where `reached` names the relays that answered and `silent` names the ones that did not. A relay holds sealed entries that it cannot read and every copy refuses an entry that a relay changed.',
      ],
      after: 'The program prints that Ann reached 1 relay and that no relay stayed silent.',
    },
    {
      title: 'Collect them on another copy',
      text: [
        'Bob calls `sync` with the same relay and receives the proposal. He signs it and syncs again so that Ann can sync and collect his signature.',
      ],
      after: 'The program prints how many entries Bob received and that Ann sees the proposal as decided.',
    },
    {
      title: 'Let a relay stay silent',
      text: [
        '`sync` takes a list of relays and uses the next one when a relay does not answer so no single relay can stop a community.',
        'The relay at `http://127.0.0.1:9` below is an address where nothing listens. You can run a relay of your own as the [Run your own relay](/docs/run-a-relay/) page shows.',
      ],
      after: 'The last line the program prints says that Ann reached 1 of the 2 relays.',
    },
  ],
};

// ----- Run your own relay (the text comes from relay/README.md)

export const runRelay = {
  introTitle: 'What a relay does',
  stepsTitle: 'Set it up',
  // 1 sentence of our own under the text of relay/README.md. Step 9 of the README speaks of "more than half".
  relayNote:
    'Adding a relay is a change of the constitution so it needs the number that the constitution sets for its own changes and that number may be above half of the members.',
};

// ----- The code reference

export const codeReference = {
  valuesTitle: 'Functions, classes and constants',
  typesTitle: 'Types',
  valuesText: 'These names exist when the program runs and an app can call or read them.',
  typesText: 'These names exist only for TypeScript and are gone when the program runs.',
  /** 1 line for every export of protocol0/src/index.ts. The build fails when an export has no line here. */
  lines: {
    ready: 'It loads the sealing library and an app calls it once before any other function.',
    newKeyPair: 'It makes a new key pair for 1 computer or 1 app.',
    keyPairFromSeed: 'It makes the same key pair again from a 32 byte seed that is written in hex.',
    randomKey: 'It makes a random secret key for sealing and writes it in hex.',
    publicOf: 'It returns the public half of a key pair and that half is safe to hand to others.',
    shortCode: 'It turns a key or an entry code into 6 characters that a person can read.',
    canonical: 'It writes a value as JSON with sorted keys and equal values give equal bytes.',
    KeyPair: 'A key pair holds the signing key and the box key of 1 computer or app with their secret halves.',
    PublicKey: 'A public key holds the 2 public halves that name the key of a member to others.',
    EntryStore: 'It holds the entries of 1 copy and keeps them in the fixed order of the record.',
    entryCode: 'It returns the code of an entry and that code is the hash of the whole entry.',
    signEntry: 'It signs an unsigned entry with a secret signing key and returns the signed entry.',
    checkEntryShape: 'It checks the shape and the signature of an entry and returns the reason when the check fails.',
    Entry: 'An entry is 1 signed step of the record that names the entries it builds on.',
    UnsignedEntry: 'An unsigned entry is an entry before its signature is added.',
    Share: 'A share is a sealed key for 1 recipient that travels next to an entry.',
    AddResult: 'An add result tells whether a store took an entry and gives the reason when it did not.',
    WireItem: 'A wire item is an entry with its code and its deletable words as copies pass it on.',
    Clock: 'A clock is any object with a `now` function that returns the time in milliseconds.',
    Threshold: 'A threshold states how many members of a body must sign as a fraction of the body.',
    ProtocolVersion: 'A protocol version holds the version of protocol0 and its code of 6 characters.',
    Settings: 'Settings hold the numbers and choices of a constitution such as the relays and the life of a proposal.',
    Person: 'A person holds a name and no entry of the record holds an email.',
    Founder: 'A founder is a person with a public key who is a member from the first entry on.',
    BodyRef: 'A body reference names where a decision is taken and that is the group, a team or the community.',
    TeamPower: 'A team power is 1 of the 3 powers that a team can hold and these are `keep-pages`, `hide-post` and `pause-member`.',
    TeamSeed: 'A team seed describes a team with its members, its pages and its powers when a decision makes it.',
    Change: 'A change names what a proposal changes such as a page, the member list or the constitution.',
    ProposalStatus: 'A proposal status is open, decided, closed, stopped, undone, out-of-date or replaced.',
    MemberView: 'A member view shows 1 member as a copy reads it with the keys, the status and the group.',
    GuestView: 'A guest view shows 1 guest with the member who invited the guest and whether a member let the guest in.',
    TeamView: 'A team view shows 1 team together with the decision that made it and the version of its member list.',
    PageVersion: 'A page version holds the content of 1 version of a page and the decision that made it.',
    PageView: 'A page view shows a page with its keeper, its versions and its current content.',
    SubchatView: 'A sub chat view shows 1 sub chat, its parent and whether guests can read it.',
    PostView: 'A post view shows 1 post with its writer, its words and whether it is hidden.',
    ProposalView: 'A proposal view shows 1 proposal with its signatures, its number and its status.',
    Proof: 'A proof lists the entries that show that a member signed 2 versions of the same proposal.',
    Refusal: 'A refusal names an entry that a copy refused and gives the reason.',
    EntryView: 'An entry view describes 1 entry in plain words and says whether the copy accepted it.',
    PauseView: 'A pause view shows a member whose posting is paused with the end date and the decision.',
    GroupInfo: 'A group info holds the id, the name and the members of 1 group of a community.',
    GroupView: 'A group view holds everything a copy shows about a group such as members, pages, teams, posts and proposals.',
    ReceiveReport: 'A receive report lists the entries that a copy added, the ones it refused and the ones that wait.',
    Transport: 'A transport is anything that passes entries between copies with a `push` and a `pull` call.',
    SyncReport: 'A sync report lists the transports that answered, the ones that stayed silent and the entries received.',
    StartOptions: 'Start options hold everything that `Copy.start` takes such as the key, the founders and the pages.',
    LoadOptions: 'Load options hold the key and the entries that `Copy.load` takes.',
    ForceOptions: 'Force options let a test write an entry that breaks a rule on purpose.',
    Copy: 'A copy holds the record of 1 community on 1 computer and offers every call that writes or reads it.',
    ProtocolError: 'A protocol error is what protocol0 throws when a call would break a rule.',
    TestClock: 'A test clock is a clock that a test moves by hand so no test waits for real days.',
    systemClock: 'It returns a clock that follows the time of the computer.',
    DAY: 'It is the number of milliseconds in 1 day.',
    MemoryKeyStore: 'It keeps keys in memory and they are gone when the program ends.',
    FileKeyStore: 'It keeps keys in 1 plain JSON file and belongs in tests and made-up members only.',
    KeyStore: 'A key store is anything that can get, put and list keys by name.',
    MemoryHub: 'It is a relay that lives inside 1 process and tests use it.',
    HttpRelay: 'It reaches a relay program over HTTP such as the one in the relay folder.',
    FolderStore: 'It passes entries through 1 shared folder that all protocol0 apps of a user read.',
    sync: 'It sends the new entries of a copy to every transport, takes theirs and skips a silent transport.',
    syncDirect: 'It passes entries both ways between copies in 1 process until they hold the same entries.',
    needed: 'It returns how many signatures a body of a given size needs under a threshold.',
    isAllowedThreshold: 'It tells whether a threshold is more than half for every size of body.',
    MORE_THAN_HALF: 'This threshold needs more than half of the members and is the default of a new community.',
    TWO_OF_THREE: 'This threshold needs at least 2 of every 3 members.',
    EVERYONE: 'This threshold needs every member of the body to sign.',
    PROTOCOL: 'It holds the version that a new community starts on and its code, and the first entry of a record names both.',
    PROTOCOL_0_1: 'It holds version 0.1 and its code, which every community made before version 0.2 still runs.',
    PROTOCOL_0_2: 'It holds version 0.2 and its code, the version in which a community can rename and close itself.',
    VERSIONS: 'It lists every version this package runs, and a copy writes in each community by the rules of its version.',
    RULE_NAMES: 'It lists the 18 rules of protocol0 in order, and the code of the version is made from this list.',
    memberId: 'It turns the first signing key of a member into the id of that member.',
  } as Record<string, string>,
};

// ----- The fixed rule

export const fixedRule = {
  note: 'Rule 8 speaks of teams, in the text of the protocol as on these pages.',
  sourceNote: 'Each rule below gives a short summary and the [How protocol0 works](/docs/how-protocol0-works/) page holds the full text.',
  // The note under rule 9.
  communityNote,
  // A summary written by hand, by rule number. It replaces the first sentences of the rule, which sometimes miss its point.
  // The build fails when a rule has neither a summary here nor a paragraph in docs/PROTOCOL.md.
  summaries: {
    6: 'A signature cannot be taken back and a decision that took effect is undone only by an objection or a new decision.',
    10: 'Posts live in sub chats and a post is 1 entry signed by its writer that needs no other signature.',
    16: 'The content of entries is sealed so that a relay or anyone holding the bytes with no key cannot read it.',
    1: 'A group is a record of signed entries and each entry names the entries before it by their codes. A changed entry no longer matches its code and every copy sees the change.',
    2: 'A member is a name and a list of keys and each computer or app of the member has its own key. A member counts once however many of its keys sign.',
    5: 'A proposal names what changes, the deciding body and the number it needs. When enough different members of that body have signed, the change takes effect in every copy.',
    11: 'A page has a name, a keeper and versions. A new version takes effect only by a decision of its keeper and the keeper is the group or a team.',
    12: 'The constitution holds the number that each kind of change needs. It also holds the lifetime of a proposal, the rules for guests, the relay addresses and the version of protocol0. Its number also renames the group.',
    13: 'A newcomer joins with a one-time code and becomes a guest. A guest never signs and becomes a member only by a decision on the member list.',
    14: 'A member can leave and keep the full copy. A decision on the member list removes a member and every copy then refuses the keys of that member. A decision at the number for the constitution closes the group, and an objection to it opens the group again.',
    15: 'A helper is an AI with its own key and its signature never counts. It reads only the pages that a decision opened to it.',
    17: 'Copies pass entries through the relays that the constitution lists. A relay cannot make an entry and every copy sees it when a relay changes one.',
  } as Record<number, string>,
};

// ----- The 17 attack tests

// `n` is the number of attack files that exist when the page is built. The words say what is true today and
// they change by themselves when a test is added.
export const attackTests = {
  description: (n: number) =>
    n >= 17
      ? 'protocol0 comes with 17 attack tests that try to break a community on purpose. Read what each one tries and run them yourself.'
      : `protocol0 comes with 17 attack tests and ${n} of them run today. Read what each one tries and run the ones that exist yourself.`,
  lead: (n: number) =>
    n >= 17
      ? 'protocol0 comes with 17 attack tests. Each one attacks a community on purpose and shows what every copy does about it.'
      : `protocol0 comes with 17 attack tests and ${n} of them run today while the rest come with the next build. Each one attacks a community on purpose and shows what every copy does about it.`,
  steps: (n: number) => [
    {
      title: 'What the tests do',
      text: [
        'An attack test builds a community, lets one member or one relay break a rule on purpose and checks that every copy refuses it.',
        n >= 17
          ? 'The [Tests](/tests/) page lists the 17 attacks with the result of each.'
          : 'The [Tests](/tests/) page lists the 17 attacks with the result of each and test 17 comes with the next build.',
      ],
    },
    {
      title: 'Run them yourself',
      text: ['Run this command in the folder of the protocol0 project and it prints a plain table with 1 row for each attack.'],
    },
  ],
  linkText: 'Read the 17 attack tests',
};
