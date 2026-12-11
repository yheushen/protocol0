// Every word of Pubstad sits in this file. Yheu-Shen rewrites them himself.
// Each section belongs to 1 part of the app. Numbers come from the record and are passed in.

const n = (x: number) => x.toLocaleString('en-US');

const LABELS = new Set<unknown>();
/**
 * Marks a title, a label, a menu name or a button. These are not sentences, so the word check
 * (pnpm check:words) skips the sentence rules for them. Every word that is not marked is a sentence.
 * L works on a string, a list of strings or a function that returns words.
 */
export const L = <T>(x: T): T => {
  LABELS.add(x);
  if (Array.isArray(x)) for (const y of x) LABELS.add(y);
  return x;
};
/** True when a word was marked with L. */
export const isLabel = (x: unknown): boolean => LABELS.has(x);
/** The people of a team in a count: "Moderators team" gives "moderators". */
export const teamPeople = (name: string) => name.replace(/\s+(team|panel)$/i, '').toLowerCase();

export const words = {
  // ----- shell: the top of every screen, the menu, the tabs and shared parts
  shell: {
    app: L('Pubstad'),
    nav: { groups: L('Groups'), you: L('You'), apps: L('Apps') },
    tabs: {
      overview: L('Overview'),
      talk: L('Talk'),
      decide: L('Decide'),
      keep: L('Keep'),
      teams: L('Teams'),
      members: L('Members'),
      record: L('Record'),
      helper: L('Helper'),
      community: L('Community'),
    },
    kits: { talk: L('Talk kit'), decide: L('Decide kit'), keep: L('Keep kit'), empty: L('No kit') },
    side: {
      yourGroups: L('Your groups'),
      empty: 'Your communities will appear here once you start or join one.',
      allGroups: L('All groups'),
      newGroup: L('Start or join a group'),
      search: L('Search or jump to'),
      keyMac: L('Cmd K'),
      keyOther: L('Ctrl K'),
      keyWord: L('Key'),
      keyWhere: L((mac: boolean) => (mac ? 'on this Mac' : 'on this computer')),
      waiting: L((k: number) => `${n(k)} waiting for your signature`),
      openDecisions: L((k: number) => `${n(k)} open decisions`),
      // the example groups sit in their own part of the sidebar
      examples: L('Examples'),
      madeUp: L('Made up'),
    },
    // a group that a decision closed, and a group the user left (run 15)
    closed: {
      tag: L('Closed'),
      line: (no: number) => `Decision ${n(no)} closed this group. Members can still object to it in Decide.`,
      left: 'You left this group. You can read it and you write nothing here.',
    },
    // the band at the top of an example group
    exampleBand: {
      text: 'This is a made-up example group and its members are not real people.',
      back: L('Back to your groups'),
    },
    search: {
      placeholder: L('Search groups, decisions, members and sub chats'),
      kinds: { group: L('Group'), decision: L('Decision'), member: L('Member'), subchat: L('Sub chat') } as Record<string, string>,
      decision: L((no: number, title: string) => `Decision ${n(no)}. ${title}`),
      netDecision: L((no: number, title: string) => `Network decision ${n(no)}. ${title}`),
      none: 'No group, decision, member or sub chat matches these words.',
      hint: 'Press Enter to open the first result, or use the arrow keys to pick another.',
    },
    signed: {
      // after signing: what changed, from the record
      decided: (count: number, size: number, what: string) => `You signed and ${n(count)} of ${n(size)} have signed, so ${what} is decided.`,
      open: (count: number, size: number, needed: number) => `You signed and ${n(count)} of ${n(size)} have signed, and it needs ${n(needed)} signatures.`,
      groupsDecided: (groups: number, size: number, what: string) => `You signed and ${n(groups)} of ${n(size)} groups have signed, so ${what} is decided.`,
      groupsOpen: (groups: number, size: number, needed: number) => `You signed and ${n(groups)} of ${n(size)} groups have signed, and it needs ${n(needed)} groups.`,
      townsDecided: (towns: number, size: number, what: string) => `You signed and ${n(towns)} of ${n(size)} towns have signed, so ${what} is decided.`,
      townsOpen: (towns: number, size: number, needed: number) => `You signed and ${n(towns)} of ${n(size)} towns have signed, and it needs ${n(needed)} towns.`,
      what: {
        pause: L('the pause'),
        hide: L('the hiding of the post'),
        page: L('the change of the page'),
        constitution: L('the change of the constitution'),
        object: L('the objection'),
        'member.add': L('the new member'),
        'member.remove': L('the removal'),
        'team.create': L('the new team'),
        'team.members': L('the new member list of the team'),
      } as Record<string, string>,
      whatOther: L('the decision'),
      close: L('Close'),
    },
    goThere: L('Go there'),
    startAgain: L('Start again'),
    loading: L('Opening the record'),
    exampleSign: L('Example members sign'),
    onlyExample: L('Only in example groups'),
    groupCaption: (o: { members: number; teams: number; entries: number; version: string; code: string }) =>
      `A group of ${n(o.members)} members with ${n(o.teams)} teams and ${n(o.entries)} entries in its record. It runs protocol0 ${o.version} with the code ${o.code}.`,
    error: (msg: string) => `Every copy refused this because ${msg}.`,
    captions: {
      flood: (o: { tab: string; members: number; teams: number; groups: number; version: string; code: string }) =>
        o.tab === 'members'
          ? `${n(o.members)} volunteers in ${n(o.groups)} towns. Each volunteer signs in their own town.`
          : `A network of ${n(o.groups)} towns that runs protocol0 ${o.version} with the code ${o.code}.`,
      fishers: (o: { members: number }) => `A co-op of ${n(o.members)} fishing families who share 1 bay. It opens on talk.`,
      land: (o: { members: number }) => `A trust of ${n(o.members)} households who own land together. It opens on its pages.`,
      renters: (o: { members: number }) => `An online group of ${n(o.members)} renters in 1 city who met in this app. It opens on talk.`,
      scam: (o: { members: number }) => `A group of ${n(o.members)} members inside the Scam List network of 5 groups. It opens on a page.`,
      riders: (o: { members: number; teams: number }) => `An online group of ${n(o.members)} delivery riders in 1 city, with 12 moderators. It opens on talk.`,
    },
    // the line under the name of an example group, for 1 section: titles as on the boards
    tabCaptions: {
      flood: {
        decide: L((o: { groups: number }) => `Decisions of the ${n(o.groups)} towns`),
        keep: L(() => 'Pages of the network'),
        teams: L((o: { groups: number; teams: number }) => `${n(o.groups)} towns and ${n(o.teams)} teams with their own decisions`),
        helper: L(() => 'The helper of the network'),
      },
      fishers: { decide: L(() => 'Decisions of the co-op') },
      land: { decide: L(() => 'Decisions of the trust') },
    } as Record<string, Record<string, (o: { groups: number; teams: number }) => string>>,
    story: {
      step1: 'Step 1 of 8. Make your key.',
      step2: 'Step 2 of 8. Open the network Flood Relief Network.',
      step3: 'Step 3 of 8. Read the thread on money for Hill End in Talk.',
      step4: 'Step 4 of 8. Sign network decision 9 in Decide.',
      step5: (k: number) => `Step 5 of 8. Let ${k === 1 ? '1 more town' : `${k} more towns`} sign in Decide.`,
      step6: 'Step 6 of 8. See the changed page in Keep.',
      step7: 'Step 7 of 8. Find your signature in the Record.',
      step8: 'Step 8 of 8. Try to break the group in the Record.',
      done1: 'The story is done. Next, open the Riders Forum.',
      done2: 'The story is done. A member appeals in the Riders Forum.',
      done3: 'The story is done. Next, open the Renters Forum.',
    },
    // the line under Your groups, as on the board
    groupsCaption: (o: { groups: number; mac: boolean }) =>
      `${o.mac ? 'This Mac' : 'This computer'} holds ${o.groups === 1 ? '1 group' : `${n(o.groups)} groups`} and every app that runs protocol0 can open them.`,
    outsideTabs: { groups: L('Your groups'), startGroup: L('Start a group'), join: L('Join with a code'), you: L('You'), apps: L('Apps') },
    outsideTitles: {
      start: [L('Start on this computer'), 'Pubstad makes a key for you on this computer. No server holds an account, and you choose no password.'],
      groups: [L('Your groups'), 'Every protocol0 group on this computer is listed here, whichever app made it.'],
      startGroup: [L('Start a group'), "You need nobody's permission. The group can change each choice later by a decision."],
      join: [L('Join with a code'), 'A member of a group emailed you a code. You join as a guest with no vote.'],
      you: [L('You'), 'Your key lives on your computers and no server holds an account for you.'],
      apps: [L('Apps'), 'An app is a program that runs protocol0. A group is a record that these apps open.'],
    } as Record<string, [string, string]>,
    num: n,
  },

  // ----- Start, Your groups, Start a group, Join with a code, You, Apps
  outside: {
    open: L('Open'),
    // The 24 words, in the box that serves the first start and You
    words: {
      warning: 'Anyone who has these words can use your key, so never type them into a website or a chat.',
    },
    // First start
    start: {
      welcome: L('Welcome to Pubstad'),
      intro: 'Your key lives on this computer and no server holds an account for you. These 3 steps take about 2 minutes.',
      name: L('Your name'),
      // the grey hint in the empty name field, and the refusal when no name is typed
      namePlaceholder: L('Type your name'),
      needName: 'Type your name first, so the members of your groups know who you are.',
      note: 'The members of your groups see this name next to your key.',
      step1: L('Make your key'),
      step1Text: 'Pubstad makes a key on this computer and shows it to you as 24 words.',
      step1Done: (code: string) => `Your key is made on this computer and its short code is ${code}.`,
      make: L('Make my key'),
      step2: L('Write down the 24 words'),
      step2Text: 'The 24 words bring your key back if you ever lose this computer.',
      showWords: L('Show the words'),
      hideWords: L('Hide the words'),
      step3: L('Start a community or join one'),
      step3Text: 'You can start with a kit or join with a code that a member sends you.',
      startCommunity: L('Start a community'),
      join: L('Join with a code'),
      openExamples: L('Open the 6 example groups'),
      opening: L('Opening the 6 example groups'),
    },
    // Your groups
    groups: {
      // take a real group off this computer (run 15)
      remove: {
        button: L('Remove from this computer'),
        text: 'Your copy of this group leaves this computer. The other members keep theirs, and you stay on the member list unless you leave.',
        confirm: L('Yes remove it'),
        cancel: L('Cancel'),
        example: 'Example groups leave this computer from the page You, all 6 at once.',
      },
      none: 'No group is on this computer yet. Start a community, join one with a code, or open the example groups to look around.',
      forumCard: (members: number) => `An online group of ${n(members)} renters in 1 city`,
      floodCard: (members: number, towns: number) => `A network of ${n(towns)} town groups with ${n(members)} volunteers`,
      fishersCard: (members: number) => `A co-op of ${n(members)} fishing families who share 1 bay`,
      landCard: (members: number) => `A trust of ${n(members)} households who own land together`,
      scamCard: (members: number, groups: number) => `A group of ${n(members)} members inside a network of ${n(groups)} groups`,
      ridersCard: (members: number, mods: number) => `An online group of ${n(members)} delivery riders in 1 city, with ${n(mods)} moderators`,
      forumJoin: (o: { name: string; count: number; size: number; done: boolean }) =>
        o.done ? `${o.name} joined with ${n(o.count)} of ${n(o.size)} signatures.` : `${o.name} asks to join, and ${n(o.count)} of ${n(o.size)} members have signed.`,
      forumNoJoin: 'No one asks to join this forum at the moment.',
      forumLine: (o: { join: boolean; hide: boolean }) =>
        o.join && o.hide ? 'A join request and a post wait for your signature.' : o.join || o.hide ? '1 thing waits for your signature.' : 'Nothing waits for you, and the group talks.',
      floodLine: (o: { no: number; signed: number; size: number; decided: boolean; mine: boolean }) =>
        o.decided
          ? `Network decision ${n(o.no)} is decided with ${n(o.signed)} of ${n(o.size)} towns.`
          : `Network decision ${n(o.no)} has ${n(o.signed)} of ${n(o.size)} towns and ${o.mine ? 'your town has signed.' : 'your town is missing.'}`,
      floodNone: 'No network decision is open in this network.',
      decisionLine: (o: { no: number; count: number; needed: number; decided: boolean; mine: boolean }) =>
        o.decided
          ? `Decision ${n(o.no)} is decided with ${n(o.count)} signatures.`
          : `Decision ${n(o.no)} has ${n(o.count)} of the ${n(o.needed)} signatures it needs, and ${o.mine ? 'yours is 1 of them.' : 'yours is missing.'}`,
      decisionNone: 'No decision is open in this group at the moment.',
      netTop: L((no: number, title: string) => `Network decision ${n(no)}. ${title}.`),
      netShort: (o: { signed: number; groups: number; decided: boolean; mine: boolean }) =>
        o.decided
          ? `${n(o.signed)} of ${n(o.groups)} groups have signed, so the site is listed.`
          : `${n(o.signed)} of ${n(o.groups)} groups have signed, and ${o.mine ? 'yours is one of them.' : 'yours is missing.'}`,
      netNone: 'No network decision is open at the moment.',
      ridersTop: (o: { phase: 'pause' | 'appeal' | 'ended' | 'decided'; count: number; size: number }) =>
        o.phase === 'pause'
          ? `The moderators decide on a pause, and ${n(o.count)} of ${n(o.size)} have signed.`
          : o.phase === 'appeal'
            ? `A paused member appeals, and ${n(o.count)} of ${n(o.size)} members have signed.`
            : o.phase === 'ended'
              ? `The pause ended after an appeal to all ${n(o.size)} members.`
              : `The pause is decided with ${n(o.count)} of ${n(o.size)} signatures.`,
      ridersNoPause: 'No pause is open in this group.',
      ridersLine: (o: { phase: 'pause' | 'appeal' | 'ended' | 'decided'; mine: boolean }) =>
        o.phase === 'pause'
          ? `You are a moderator, and ${o.mine ? 'you have signed.' : 'your signature is missing.'}`
          : o.phase === 'appeal'
            ? 'The appeal is open in every sub chat.'
            : o.phase === 'ended'
              ? 'Nothing waits for you, and the group talks.'
              : 'The member can still appeal to all members.',
      waitHeading: L('Waiting for you'),
      // a list line of 4 words that the tests and the story read as it stands
      nothingWaits: L('Nothing waits for you.'),
      // the list of what waits, 1 line for each group, as on the board of Your groups
      waitFlood: L((no: number, more: number) => (more > 0 ? `Sign network decision ${n(no)} and ${n(more)} more` : `Sign network decision ${n(no)}`)),
      waitFishers: L('Sign the bay closure or object'),
      waitLand: L('Sign the sale of the north field or object'),
      waitForum: L((o: { join: string | null; hide: boolean }) =>
        o.join && o.hide ? `Let ${o.join} in and hide 1 post` : o.join ? `Let ${o.join} in` : 'Hide 1 post'),
      waitNet: L((no: number) => `Sign network decision ${n(no)}`),
      waitRiders: L((name: string) => `Sign the pause for ${name}`),
      otherHeading: L('Other groups'),
      examplesHeading: L('Examples'),
      otherKind: L((o: { members: number; kit: string | null; setting: string; role: string }) =>
        o.role === 'guest'
          ? `${o.members === 1 ? '1 member' : `${n(o.members)} members`}. You are a guest with no vote.`
          : `${o.members === 1 ? '1 member' : `${n(o.members)} members`}.${o.kit ? ` ${o.kit}.` : ''} ${o.setting}.${o.members === 1 ? ' You are the only member.' : ''}`),
      settings: { 'more than half': L('More than half'), everyone: L('Everyone'), '2 of every 3': L('2 of every 3') } as Record<string, string>,
    },
    // Start a group
    startGroup: {
      h2: L('1. Its constitution'),
      h2note: 'This is how many members sign a change. protocol0 accepts no number at or below half.',
      rules: [
        [L('half'), L('More than half')],
        [L('two'), L('2 of every 3')],
        [L('all'), L('Everyone')],
      ] as ['half' | 'two' | 'all', string][],
      rule: (members: number, signatures: number) => `With ${n(members)} members a change needs ${n(signatures)} signatures.`,
      h3: L('2. Who is in it'),
      h3note: 'You can start alone and invite people later with a code.',
      who: [
        [L('alone'), L('You alone for now'), 'From the second member on, you have 1 signature like everyone.'],
        [L('inside'), L('A group inside a community'), 'It counts as 1 group when the community decides.'],
      ] as ['alone' | 'inside', string, string][],
      nameLabel: L('Name of the group'),
      nameDefault: L('New group'),
      relaysLabel: L('Relay addresses'),
      relaysPlaceholder: L('relay.protocol0.org'),
      relaysNote: 'A relay passes entries between computers. Write 1 address on each line, or leave this empty to start without one.',
      start: L('Start this group'),
      note: 'The group starts with the sub chats General and Newcomers and the page Our list. The first entry is signed with your key.',
    },
    // The text of an invite: this sentence, then the code, then the relay addresses
    invite: {
      sentence: (group: string) => `You are invited to join ${group} in Pubstad. Open Join with a code and paste this whole text.`,
    },
    // Join with a code
    join: {
      placeholder: L('Paste the text of the invite or the code'),
      // the only thing about you that joining sends: a name, next to your key (no email)
      name: L('The name the group sees'),
      note: 'Each code works only once so a copied code cannot let in a second person.',
      ask: L('Ask to join'),
      cancel: L('Cancel'),
      // the pasted text had the code but no relay address, and no group answered
      noRelay: 'This text has the code but no relay address. Paste the whole invite, with the address on the line under the code.',
      doneTitle: (name: string) => `You are a guest of ${name}`,
      done1: 'You can read the group now. You can post after 1 member lets you in.',
      done2: (members: number) => `You cannot sign until more than half of the ${n(members)} members sign you in.`,
      back: L('Back to your groups'),
      guestHeading: L('What a guest can do'),
      guest: [
        [L('Read the group'), L('Yes, from the first minute')],
        [L('Post in Talk'), 'After 1 member lets the guest in'],
        [L('Sign a decision'), 'No, because a guest has no vote'],
        [L('Become a member'), 'By a decision of the group with more than half'],
      ] as [string, string][],
    },
    // You
    you: {
      // groups taken off this computer (run 15)
      removed: {
        heading: L('Removed groups'),
        none: 'No group has been removed from this computer.',
        back: L('Bring back'),
        when: L((day: string) => `Removed on ${day}`),
      },
      shortCode: L('Your key has the short code'),
      madeOn: (day: string) => `This computer made your key on ${day} and it never leaves your computers.`,
      computersHeading: L('Computers linked to your key'),
      now: L('Now'),
      computerKind: L((o: { kind: string; thisOne: boolean; day: string }) => (o.thisOne ? o.kind : `${o.kind}, linked on ${o.day}`)),
      link: L('Link another computer'),
      shownA: L('Type the code'),
      shownB: (minutes: number) => `on the other computer. The code works for ${n(minutes)} minutes.`,
      wordsHeading: L('Words on paper'),
      wordsNote: 'The 24 words are your key in words. Write them on paper in this order.',
      wordsButton: L('Show the words'),
      wordsHide: L('Hide the words'),
      restoreLabel: L('Restore a key from 24 words'),
      restoreNote: 'Type the 24 words with a space between them.',
      restoreButton: L('Restore'),
      restored: 'The key is restored on this computer.',
      loseHeading: L('If you lose this computer'),
      loseTown: (o: { town: string; needed: number; size: number }) =>
        `More than half of a group can sign your new key in. In ${o.town} that means ${n(o.needed)} of its ${n(o.size)} volunteers.`,
      groupsLine: L((k: number) => (k === 1 ? 'A member of 1 group' : `A member of ${n(k)} groups`)),
      loseGeneral: 'More than half of a group can sign your new key in. The number is more than half of its members.',
      lose2: 'A group of 1 needs a second computer or words on paper.',
      lose3: 'No server can reset your key because no server holds it.',
    },
    // Apps
    apps: {
      protocol: L((version: string) => `protocol0 ${version}`),
      itsCode: L('Its code is'),
      // both versions that this app runs (run 15)
      versions: L((list: string[]) => list.join(' and ')),
      forVersion: L((version: string) => `for ${version}`),
      and: L('and'),
      bothText: 'Pubstad runs both versions, and each group follows the version that its constitution names.',
      protocolText: 'The rules as code. Every app below runs this code.',
      pubstad: L('Pubstad 0.1'),
      thisApp: L('This app'),
      pubstadText: 'A program that runs protocol0. It adds 3 kits for a quick start.',
      groupRecord: L((members: number) => `A record with ${n(members)} members`),
      more: L((k: number) => `and ${n(k)} more groups`),
      approved: L((day: string) => `You approved it on ${day}`),
      appText: 'A program by another maker. It runs protocol0 and has no kits.',
      note1: 'A group is a record with no code of its own. Every app that runs protocol0 can open it, once you approve that app.',
      note2: 'An app that breaks a rule gets its entries refused by every other app.',
      runsHeading: L('What runs what'),
      runs: [
        [L('protocol0'), 'Code with the fixed rule. It does nothing until an app runs it.'],
        [L('An app'), 'A program that runs protocol0. Pubstad is 1 app, and Tiny example is another.'],
        [L('A group'), 'A record of signed entries. It holds no code.'],
        [L('A kit'), 'A starting setup that Pubstad gives to a new group.'],
      ] as [string, string][],
      approve: L('Approve another app'),
      shownA: L('Type the code'),
      shownB: 'in the other app. That app then gets its own key.',
    },
  },

  // ----- Overview, Decide, Members
  decide: {
    you: L('You'),
    // the words for the people of a body, by group (nouns that build the sentences below)
    group: { body: L('the group'), by: L('The group'), people: L('members'), person: L('member') },
    folk: {
      flood: { body: L('the network'), by: L('The network'), people: L('volunteers'), person: L('volunteer') },
      fishers: { body: L('the co-op'), by: L('The co-op'), people: L('families'), person: L('family') },
      land: { body: L('the trust'), by: L('The trust'), people: L('households'), person: L('household') },
    },
    bodyTeam: L((name: string) => `the ${name}`),
    byTeam: L((name: string) => `The ${name}`),
    // a day inside a sentence: "today" or "on 8 December"
    today: L('today'),
    yesterday: L('yesterday'),
    onDay: L((d: string) => `on ${d}`),
    overview: {
      members: L('Members'),
      membersNet: L('Volunteers'),
      memberLineNet: (o: { needed: number; size: number }) => `${n(o.needed)} of ${n(o.size)} towns decide for the network.`,
      needsNet: L((needed: number) => `The network needs ${n(needed)} towns`),
      mapHeadNet: L((k: number) => `The ${n(k)} towns of the network`),
      mapVolunteers: L((c: number) => `${n(c)} volunteers`),
      noteNet: (k: number) => `The charter, the relief fund and the list of towns stay with all ${n(k)} towns.`,
      proposeChange: L('Propose a change'),
      open: L('Open decisions'),
      waiting: L('Waiting for your signature'),
      entries: L('Entries in the record'),
      memberLine: (o: { needed: number; body: string }) =>
        `${o.needed === 1 ? '1 signature decides a change' : `${n(o.needed)} signatures decide a change`} for ${o.body}.`,
      nextEnds: (day: string) => `The next open decision ends ${day}.`,
      noneOpen: 'No decision is open in this group at the moment.',
      lastEntry: (when: string) => `The last entry was written ${when}.`,
      atTime: L((day: string, time: string) => `${day} at ${time}`),
      waitingLine: L((list: string) => `Decisions ${list}`),
      waitingNone: 'Nothing in this group waits for your signature.',
      and: L('and'),
      more: L((c: number) => `${n(c)} more`),
      openHead: L('Open decisions'),
      needs: L((by: string, needed: number) => `${by}, needs ${n(needed)}`),
      ofCount: L((c: number, s: number) => `${n(c)} of ${n(s)}`),
      barLabel: L((o: { count: number; size: number; needed: number }) => `${n(o.count)} of ${n(o.size)} have signed and ${n(o.needed)} are needed`),
      barHint: 'The thin mark on each bar shows the number of signatures it needs.',
      listNone: 'No decision is open in this group at the moment.',
      mapHead: L((name: string) => `${name} and its teams`),
      mapMembers: L((c: number) => `${n(c)} members`),
      teamCount: L((c: number) => (c === 1 ? '1 member' : `${n(c)} members`)),
      teamKeeps: L((pages: number) => (pages === 1 ? 'Keeps 1 page' : `Keeps ${n(pages)} pages`)),
      teamPowers: L('Hides posts and pauses members'),
      teamNothing: L('Keeps no page'),
      teamSigned: L((c: number, s: number) => `${n(c)} of ${n(s)} signed`),
      teamNote: (o: { size: number; people: string }) => `The constitution and the member list stay with all ${n(o.size)} ${o.people}.`,
      teamNoteNone: (o: { size: number; people: string }) => `This group has no team, so all ${n(o.size)} ${o.people} decide everything.`,
    },
    decide: {
      // the list on the left
      filters: {
        open: L((c: number) => `Open ${n(c)}`),
        decided: L((c: number) => `Decided ${n(c)}`),
        closed: L((c: number) => `Closed ${n(c)}`),
        objections: L((c: number) => `Objections ${n(c)}`),
      },
      itemDecision: L((no: number) => `Decision ${n(no)}`),
      itemDecisionTeam: L((no: number, team: string) => `Decision ${n(no)} of the ${team}`),
      itemDecisionTown: L((no: number, town: string) => `Decision ${n(no)} of ${town}`),
      itemObjection: L((no: number) => `Objection to decision ${n(no)}`),
      itemNet: L((no: number) => `Network decision ${n(no)}`),
      itemObjectionNet: L((no: number) => `Objection to network decision ${n(no)}`),
      // a network decision: the towns, each with its own squares
      kickerNetOpen: (o: { no: number; day: string }) => `Network decision ${n(o.no)}. It ends ${o.day}.`,
      kickerNetDecided: (o: { no: number; day: string }) => `Network decision ${n(o.no)}. It was decided ${o.day}.`,
      kickerNetClosed: (no: number) => `Network decision ${n(no)}. It is closed now.`,
      kickerNetObjOpen: (o: { no: number; day: string }) => `Objection to network decision ${n(o.no)}. It ends ${o.day}.`,
      kickerNetObjDecided: (o: { no: number; day: string }) => `Objection to network decision ${n(o.no)}. It was decided ${o.day}.`,
      kickerNetObjClosed: (no: number) => `Objection to network decision ${n(no)}. It is closed.`,
      netOf: (o: { size: number; needed: number; open: boolean; decided: boolean }) =>
        o.open
          ? `of ${n(o.size)} towns have signed and it needs ${n(o.needed)}.`
          : o.decided
            ? `of ${n(o.size)} towns have signed and it needed ${n(o.needed)}.`
            : `of ${n(o.size)} towns signed, and it needed ${n(o.needed)}.`,
      netLine: (o: { count: number; total: number; town: string; needed: number; size: number }) =>
        `${n(o.count)} of the ${n(o.total)} volunteers have signed so far. ${o.town} is your town and it signs once ${n(o.needed)} of its ${n(o.size)} volunteers agree.`,
      netLineSigned: (o: { count: number; total: number; town: string; signed: number; size: number }) =>
        `${n(o.count)} of the ${n(o.total)} volunteers have signed so far. ${o.town} is your town and it has signed with ${n(o.signed)} of its ${n(o.size)} volunteers.`,
      townSigned: L('The town signed'),
      townCount: L((c: number, s: number) => `${n(c)} of ${n(s)} volunteers`),
      signTown: L((town: string) => `Sign for ${town}`),
      moreTowns: L((k: number) => `Let ${n(k)} more ${k === 1 ? 'town' : 'towns'} sign`),
      legendVolunteer: L('Blue square: a volunteer signed'),
      legendFrame: L('Blue frame: the town signed'),
      whoNet: (k: number) => `Each of the ${n(k)} towns signs once after more than half of its own volunteers agree.`,
      whoObjectionNet: (k: number) => `Each of the ${n(k)} towns signs an objection to a network decision once more than half of its volunteers agree.`,
      objByNet: L((name: string, c: number, size: number) => `${name}, ${n(c)} of ${n(size)} towns signed`),
      itemOf: L((c: number, s: number) => `${n(c)} of ${n(s)}`),
      stateDecided: L((day: string) => `Decided ${day}`),
      stateClosed: L('Closed'),
      stateUndone: L('Undone'),
      listNone: 'No decision is in this list.',
      none: 'This group has no decision to show yet.',
      // the open decision
      legendSigned: L('Blue: signed'),
      legendNotYet: L('Empty: not yet'),
      legendNotSigned: L('Empty: not signed'),
      legendYou: L('Red outline: you'),
      kickerOpen: (o: { no: number; where: string; day: string }) => `Decision ${n(o.no)} of ${o.where}. It ends ${o.day}.`,
      kickerDecided: (o: { no: number; where: string; day: string }) => `Decision ${n(o.no)} of ${o.where}. It was decided ${o.day}.`,
      kickerClosed: (o: { no: number; where: string }) => `Decision ${n(o.no)} of ${o.where}. It is closed.`,
      kickerObjOpen: (o: { no: number; where: string; day: string }) => `Objection to decision ${n(o.no)} of ${o.where}. It ends ${o.day}.`,
      kickerObjDecided: (o: { no: number; where: string; day: string }) => `Objection to decision ${n(o.no)} of ${o.where}. It was decided ${o.day}.`,
      kickerObjClosed: (o: { no: number; where: string }) => `Objection to decision ${n(o.no)} of ${o.where}. It is closed.`,
      haveSigned: (o: { size: number; people: string; needed: number; open: boolean; decided: boolean }) =>
        o.open
          ? `of ${n(o.size)} ${o.people} have signed. It needs ${n(o.needed)}.`
          : o.decided
            ? `of ${n(o.size)} ${o.people} have signed and it needed ${n(o.needed)}.`
            : `of ${n(o.size)} ${o.people} signed, and it needed ${n(o.needed)}.`,
      lineOpenYours: (missing: number) => `${missing === 1 ? '1 more signature decides it' : `${n(missing)} more signatures decide it`}, and yours is 1 of them.`,
      lineOpenSigned: (missing: number) => `${missing === 1 ? '1 more signature decides it' : `${n(missing)} more signatures decide it`}, and you have signed.`,
      lineOpenOutside: (missing: number) => `${missing === 1 ? '1 more signature decides it' : `${n(missing)} more signatures decide it`}, and you do not sign here.`,
      lineClosed: {
        closed: 'It ended without enough signatures, so it is closed.',
        stopped: 'A signed objection stopped it, so it is closed.',
        undone: 'A signed objection undid this decision after it took effect.',
        'out-of-date': 'Another decision changed the same lines first, so this one is out of date and closed.',
        replaced: 'Another decision changed who is in the team first, so this one is replaced and closed.',
      } as Record<string, string>,
      lineClosedOther: (status: string) => `This decision is ${status}, so no signature counts now.`,
      pillDecided: L('Decided'),
      pillClosed: L('Closed'),
      pillUndone: L('Undone'),
      sign: L((no: number) => `Sign decision ${n(no)}`),
      signObjection: L('Sign this objection'),
      object: L('Object'),
      signed: L('You have signed'),
      openPage: L((page: string) => `Open the page ${page}`),
      openDecision: L((no: number) => `Open decision ${n(no)}`),
      more: L((c: number, people: string, person: string) => `Let ${n(c)} more ${c === 1 ? person : people} sign`),
      exampleNote: L('Only in example groups'),
      pickedSigned: (name: string) => `${name} has already signed this decision.`,
      pickedNot: (name: string) => `${name} has not yet signed this decision.`,
      pickedYouSigned: 'This square is you. You have signed.',
      pickedYouNot: 'This square is you. You have not signed yet.',
      // what it changes, who could sign, objections
      changesHead: L('What it changes'),
      changes: {
        page: (name: string) => `It changes the page ${name}. It changes no member.`,
        constitution: (o: { needed: number; size: number }) => `It changes the constitution, so it needs ${n(o.needed)} of ${n(o.size)} signatures.`,
        memberAdd: (names: string) => `It admits ${names} to the member list.`,
        memberRemove: (name: string) => `It removes ${name} from the member list.`,
        hide: 'It hides 1 post. Its words are gone from every copy.',
        pause: (name: string, days: number) => `It pauses ${name} for ${n(days)} days.`,
        team: 'It changes the teams of the group.',
        rename: (o: { needed: number; size: number }) => `It gives the group a new name, so it needs ${n(o.needed)} of ${n(o.size)} signatures.`,
        close: (o: { needed: number; size: number }) =>
          `It closes the group, so it needs ${n(o.needed)} of ${n(o.size)} signatures. Then the group takes no new entry except an objection to this decision.`,
        other: (type: string) => `It makes a change of the kind "${type}".`,
        // undid: the decision had passed before the objection reached its signatures, so it was undone, not stopped
        objection: (o: { no: number; needed: number; done: boolean; undid: boolean }) =>
          o.done
            ? o.undid
              ? `It undid decision ${n(o.no)} because ${n(o.needed)} signatures were reached.`
              : `It stopped decision ${n(o.no)} because ${n(o.needed)} signatures were reached.`
            : `It stops or undoes decision ${n(o.no)} when it reaches ${n(o.needed)} signatures.`,
        objectionNet: (o: { no: number; needed: number; done: boolean; undid: boolean }) =>
          o.done
            ? o.undid
              ? `It undid network decision ${n(o.no)} because ${n(o.needed)} towns signed it.`
              : `It stopped network decision ${n(o.no)} because ${n(o.needed)} towns signed it.`
            : `It stops or undoes network decision ${n(o.no)} when ${n(o.needed)} towns sign it.`,
      },
      // the post that a hide decision hides: where, who and when, and its words while the decision is open
      hidePost: {
        where: (o: { sub: string; who: string; day: string; time: string }) => `The post is in ${o.sub}. ${o.who} wrote it on ${o.day} at ${o.time}.`,
        wordsHead: L('The words of the post'),
        gone: 'The post is hidden, so its words show nowhere.',
        open: L((sub: string) => `Open the post in ${sub}`),
        missing: 'This copy does not hold the post.',
      },
      // what a page or constitution change would change, shown before anyone signs
      what: {
        proposed: L('Proposed text'),
        before: L('Before'),
        after: L('After'),
        empty: 'The proposed text of this page is empty.',
        // 1 line of a list, in the form of the example "A rule or a page. More than half before, 2 of every 3 after."
        line: L((label: string, before: string | null, after: string) =>
          before === null ? `${label}. It becomes ${after} after this decision.` : `${label}. ${before} before, ${after} after.`),
        label: {
          rulePage: L('A rule or a page'),
          constitution: L('The constitution'),
          memberList: L('The member list'),
          hidePost: L('Hiding a post or pausing a member'),
          subchats: L('Who opens a sub chat'),
          proposalDays: L('A proposal lasts'),
          guests: L('Guests'),
          relays: L('Relays'),
          protocol: L('Runs protocol0'),
          helperPages: L('Pages open to the helper'),
        } as Record<string, string>,
        half: L('More than half'),
        two: L('2 of every 3'),
        all: L('Everyone'),
        custom: L((num: number, den: number) => `${n(num)} of every ${n(den)}`),
        days: L((d: number) => `${n(d)} days`),
        none: L('none'),
        runs: L((version: string, code: string) => `version ${version} with code ${code}`),
        subchatsAny: L('any member'),
        subchatsDecision: L('a decision'),
        guestsValue: L((posts: number, open: boolean) => `${n(posts)} posts a day and ${open ? 'open sub chats only' : 'the whole group'}`),
      },
      done: {
        page: (name: string) => `The page ${name} has changed in the record.`,
        constitution: 'The constitution of the group has changed.',
        other: 'The change is now in the record.',
      },
      whoHead: L('Who could sign'),
      whoGroup: (o: { size: number; people: string }) => `All ${n(o.size)} ${o.people} can sign, and each has 1 signature.`,
      whoTeam: (o: { size: number; team: string }) => `Only the ${n(o.size)} members of the ${o.team} can sign here.`,
      // a group whose rules need more than more than half: 2 of 3 families, 3 of 4 households
      whoRule: (o: { num: number; den: number; people: string; body: string }) =>
        `A rule or a page needs ${n(o.num)} of every ${n(o.den)} ${o.people}, because ${o.body} wrote it that way.`,
      whoObjection: (o: { size: number; people: string }) => `All ${n(o.size)} ${o.people} can sign an objection, even when a team made the decision.`,
      objectionsHead: L((c: number) => (c === 0 ? 'No objections' : c === 1 ? '1 objection' : `${n(c)} objections`)),
      objBy: L((name: string, c: number, size: number) => `${name}, ${n(c)} of ${n(size)} signed`),
      reasonHead: L('Its reason'),
      yourObjection: L('Your objection'),
      file: L('File this objection'),
      objectionNote: (body: string) => `An objection asks ${body} to stop or undo a decision. It needs the same number of signatures.`,
      // the text that waits in the field of an objection, by example group and decision
      myObjection: {
        flood: {
          9: 'Old Quay flooded too and needs money for its own repairs.',
          10: 'Some towns have no room to store 400 sandbags.',
          11: 'A higher limit gives the treasurers too much room.',
        },
        fishers: { 14: 'Some families live from summer nets and need more time.' },
        land: { 6: 'Once the field is sold, the trust cannot get it back.' },
      } as Record<string, Record<number, string>>,
      exampleObjection: 'We should talk about this together before it takes effect.',
      myObjectionOther: 'I ask for more time to talk about this decision.',
      unknownPage: L('a page'),
    },
    members: {
      // leave the group (run 15)
      leave: {
        head: L('Leave this group'),
        button: L('Leave this group'),
        text: 'You stop being a member of this group. Your copy stays on this computer, so you can still read it.',
        confirm: L('Yes leave the group'),
        cancel: L('Cancel'),
        left: 'You left this group. You can read it and you write nothing here.',
      },
      countLine: (o: { name: string; count: number; people: string; person: string }) =>
        `${o.name} has ${n(o.count)} ${o.people}, and each ${o.person} holds 1 signature.`,
      invite: L('Invite with a code'),
      founder: L('Founder'),
      oneSignature: L('1 signature'),
      noTeam: L('No team'),
      you: L('You'),
      moreMembers: L((c: number) => `${n(c)} more members`),
      fewer: L('Show fewer members'),
      guestsHead: L((c: number) => (c === 0 ? 'No guest is waiting' : c === 1 ? '1 guest is waiting' : `${n(c)} guests are waiting`)),
      noGuests: 'No guest waits at the door of this group.',
      guestAsked: L((day: string) => `Asked to join ${day}`),
      guestAskedTown: L((town: string, day: string) => `Asked to join ${town} ${day}`),
      guestNeedsTown: (o: { name: string; needed: number; size: number; town: string }) => `Letting ${o.name} in needs ${n(o.needed)} of the ${n(o.size)} volunteers of ${o.town}.`,
      guestCountTown: (o: { count: number; size: number; town: string }) => `${n(o.count)} of the ${n(o.size)} volunteers of ${o.town} have signed so far.`,
      oneSignatureTown: L('1 signature in the town'),
      removeHeadNet: L('Removing a volunteer'),
      removeTextNet:
        'A removal needs more than half of the volunteers of their town. The removed volunteer keeps what was written before the removal and cannot read anything after it.',
      guestLetIn: 'A member let this guest post.',
      guestReads: 'This guest can read but cannot post yet.',
      guestNeeds: (o: { name: string; needed: number; body: string }) => `Letting ${o.name} in needs ${n(o.needed)} signatures of ${o.body}.`,
      guestCount: (o: { count: number; size: number; people: string }) => `${n(o.count)} of ${n(o.size)} ${o.people} have signed so far.`,
      guestYouSigned: 'You have signed to let this guest in.',
      signLetIn: L((name: string) => `Sign to let ${name} in`),
      propose: L((name: string) => `Propose ${name} as a member`),
      letIn: L('Let in to post'),
      admitTitle: L((name: string) => `Admit ${name}`),
      codeHead: L('Your code'),
      codeLine: 'Email this code to the person you invite. The code works once.',
      copy: L('Copy a text for your mail program'),
      copied: 'The text is copied. Paste it into a new mail.',
      mailText: (o: { group: string; code: string }) =>
        `Hello,\n\nI invite you to the group ${o.group} in Pubstad. Open Pubstad, choose "Join with a code" and paste the code below.\n\n${o.code}\n\nThe code works once.`,
      removeHead: L('Removing a member'),
      removeText: (o: { needed: number; body: string }) =>
        `A removal needs ${n(o.needed)} signatures of ${o.body}. The removed member keeps what was written before the removal and cannot read anything after it.`,
    },
  },

  // ----- Talk with threads, chat, sub chats, closed teams, and the cards
  talk: {
    you: L('You'),
    someone: L('A member'),
    today: L('Today'),
    // The column of sub chats
    threads: L('Threads'),
    chat: L('Chat'),
    subchats: L('Sub chats'),
    closedSubchats: L('Closed sub chats'),
    newSub: L('New sub chat'),
    openSub: L('New sub chat'),
    closedLabel: L((name: string, k: number) => `${name} ${n(k)} members, and you are 1`),
    noSubchats: 'This group has no sub chats yet.',
    movingName: L('Moving out'),
    movingOpen: 'The sub chat Moving out is open. Nobody signed anything.',
    // New sub chat in a real group: a name field and a button
    newSubName: L('Name of the sub chat'),
    newSubMake: L('Open the sub chat'),
    newSubCancel: L('Cancel'),
    newSubOpened: (name: string) => `The sub chat ${name} is open. Nobody signed anything.`,
    // The head of a sub chat
    kickerOf: L((group: string) => `Sub chat of the ${group}`),
    kickerInside: L((parent: string) => `Sub chat inside ${parent}`),
    kickerClosed: (k: number) => `Closed sub chat with ${n(k)} members, and you are 1 of them`,
    threadKicker: (group: string, posts: number) => `Thread in ${group} with ${n(posts)} ${posts === 1 ? 'post' : 'posts'}`,
    about: L('About this group'),
    // Flood Relief Network: threads and chat
    postsCount: L((k: number) => `${n(k)} ${k === 1 ? 'post' : 'posts'}.`),
    becameDecision: (no: number) => `This post became decision ${no} of the group.`,
    becameDecisionNet: (no: number) => `This thread became network decision ${no} of the towns.`,
    lastPost: (date: string) => `The last post is from ${date}.`,
    noPostsYet: 'No one has written a post here yet.',
    helperLabel: L('AI with no vote'),
    threadHidden: (no: number | null, count: number, size: number) =>
      no === null ? 'A decision of the group hid this post.' : `This post is hidden by decision ${no}, and ${n(count)} of ${n(size)} members signed it.`,
    threadBecame: (no: number) => `This thread became decision ${no} of the group.`,
    threadBecameNet: (no: number) => `This thread became network decision ${no} of the towns.`,
    openDecision: L((no: number) => `Open decision ${no}`),
    openDecisionNet: L((no: number) => `Open network decision ${no}`),
    propose: L('Propose a change from this thread'),
    // the title and the rule that a thread of an example group proposes
    fromThread: {
      flood: {
        title: L('Fill sandbags in Northgate every Saturday from October to March'),
        rule: L('Volunteers fill sandbags in Northgate every Saturday from October to March.'),
      },
    } as Record<string, { title: string; rule: string }>,
    ruleBy: L((no: number) => `Added by decision ${no}`),
    ruleByNet: L((no: number) => `Added by network decision ${no}`),
    chatWhere: L((title: string) => `in ${title}`),
    chatHidden: (no: number | null) => (no === null ? 'A decision of the group hid this post.' : `This post is hidden by decision ${no}.`),
    chatSideHead: 'Chat and threads hold the same posts',
    chatSideText: 'Chat shows the newest posts of the group in the order of time. A thread shows the posts on 1 subject.',
    noThreads: 'This group has no threads yet.',
    earlier: L('Show earlier posts'),
    // The posts and the field
    yourPost: L((sub: string) => `Write to ${sub}`),
    post: L('Post'),
    posted: 'Your post is now in the record.',
    forumPosted: 'Your post is in this sub chat.',
    empty: 'No posts yet. You opened this sub chat, and nobody had to sign.',
    // The pinned cards of a sub chat
    pinGroup: L((name: string) => `Decision of ${name}`),
    pinTeam: L((team: string) => `Decision of the ${team}`),
    pinNet: L((no: number) => `Network decision ${no}`),
    signedLineTowns: (count: number, size: number, need: number) => `${n(count)} of ${n(size)} towns have signed, and it needs ${n(need)}.`,
    pinJoin: L('A guest asks to join'),
    pinAppeal: L('An appeal to all members'),
    endsOn: L((date: string) => `Ends on ${date}`),
    decided: L('Decided'),
    signButton: L('Sign'),
    signedLine: (count: number, size: number, need: number, who: string) => `${n(count)} of ${n(size)} ${who} have signed, and it needs ${n(need)}.`,
    youSigned: 'You have signed, and the record keeps your signature.',
    joinAsks: L((name: string) => `${name} asks to join`),
    joinInvited: (by: string) => `${by} invited them with a code.`,
    joinSigned: 'You have signed, and the record keeps your signature.',
    joinLine: (count: number, size: number, need: number) => `${n(count)} of ${n(size)} members have signed, and it needs ${n(need)}.`,
    joinSign: L((name: string) => `Let ${name} in`),
    joinMore: L((k: number) => `Let ${n(k)} more ${k === 1 ? 'member' : 'members'} sign`),
    joinDone: L((name: string) => `${name} is a member now`),
    joinDoneLine: (count: number, size: number, total: number) => `${n(count)} of ${n(size)} members signed, and the group has ${n(total)} members.`,
    hideLine: (count: number, size: number, need: number, who: string) => `${n(count)} of ${n(size)} ${who} have signed to hide this post. It needs ${n(need)}.`,
    hideButton: L('Hide this post'),
    hiddenLine: (count: number, size: number, who: string) => `Hidden by ${n(count)} of ${n(size)} ${who}. Its words are gone from every copy.`,
    hiddenPlain: 'This post is hidden. Its words are gone from every copy.',
    members: L('members'),
    pauseHint: (name: string) => `The moderators also decide on a pause for ${name}.`,
    openTeam: L((name: string) => `Open the sub chat ${name}`),
    pauseHead: L((name: string, days: number) => `Pause ${name}'s posting for ${n(days)} days`),
    pauseWhy: 'Rule 3 forbids home addresses, and this is his third post with one.',
    pauseLine: (count: number, size: number, need: number, who: string) => `${n(count)} of ${n(size)} ${who} have signed, and it needs ${n(need)}.`,
    pauseSign: L('Sign the pause'),
    pauseDone: L((name: string, days: number) => `${name} cannot post for ${n(days)} days`),
    pauseDoneLine: (count: number, size: number, who: string) => `${n(count)} of ${n(size)} ${who} signed the pause.`,
    pauseDoneTail: (name: string) => `${name} can still read, and can appeal to all members.`,
    appealHead: L((name: string) => `${name} appeals the pause`),
    appealReason: (name: string, reason: string) => `${name} gave this reason for the appeal, "${reason}"`,
    appealYouSigned: 'You have signed to end it.',
    appealLine: (count: number, size: number, need: number) => `${n(count)} of ${n(size)} members have signed to end the pause, and it needs ${n(need)}.`,
    appealSign: L('Sign to end the pause'),
    appealMore: L((k: number) => `Let ${n(k)} more ${k === 1 ? 'member' : 'members'} sign`),
    appealDone: L('The pause ended after the appeal'),
    appealDoneLine: (count: number, size: number, name: string) => `${n(count)} of ${n(size)} members signed, so ${name} can post again. Both decisions stay in the record.`,
    // C2: how the moderators were chosen
    modsHead: L('How the moderators were chosen'),
    modsSigned: (count: number, size: number, need: number, date: string) => `${n(count)} of ${n(size)} members signed on ${date}, and it needed ${n(need)}.`,
    modsWho1: (people: string, k: number, need: number) => `The ${n(k)} ${people} sign to hide a post or to pause a member, and ${n(need)} of them decide it.`,
    modsWho2: (size: number, need: number) => `All ${n(size)} members sign an appeal against a pause, and ${n(need)} of them end it.`,
    // The box "About this group"
    thisGroup: L('This group'),
    membersHead: L('Members'),
    memberLine: (k: number) => `${n(k)} members who met in this app`,
    constitutionHead: L('Its constitution'),
    constitutionHalf: (need: number, size: number) => `More than half sign a change, so ${n(need)} of ${n(size)}`,
    constitutionOther: (need: number, size: number) => `A change needs ${n(need)} of ${n(size)} signatures`,
    decidedHead: L('How often it decided'),
    decidedLine: L((k: number) => `${n(k)} ${k === 1 ? 'time' : 'times'}`),
    newSubHead: L('A new sub chat'),
    newSubLine: 'Any member opens one, and nobody signs',
    moderatorsHead: L('Its moderators'),
    moderatorsLine: (k: number, need: number) => `${n(k)} members are moderators, and you are 1. ${n(need)} moderators can hide a post or pause a member for up to 30 days.`,
    appealHeadBox: L('An appeal'),
    appealBoxLine: (need: number) => `It goes to all members, and ${n(need)} signatures end a pause`,
    // Controls on a post
    answer: L('Answer'),
    answering: (name: string) => `You are writing an answer to ${name}.`,
    cancelAnswer: L('Cancel'),
    proposeHide: L('Propose to hide'),
    proposePause: L('Propose a pause'),
    hideTitle: L((sub: string) => `Hide a post in ${sub}`),
    pauseTitle: L((name: string) => `Pause ${name} for 30 days`),
    proposedHide: 'You proposed to hide this post. The card under the post waits for signatures.',
    proposedPause: (name: string, team: string) => `You proposed a pause for ${name}. It waits for signatures in the sub chat ${team}.`,
    // The text that waits in the field of a sub chat
    draftOther: L('Thank you. That helps me.'),
    draftsThreads: {
      money: L('I will sign once the treasurers post the first bills.'),
      sandbags: L('I can fill sandbags in Northgate on Saturdays.'),
      welcome: L('Welcome. The next meeting is in the store room on Friday.'),
    } as Record<string, string>,
    draftsRiders: {
      general: L('I will be there.'),
      roads: L('Thanks for the warning.'),
      flooded: L('Thanks for the warning.'),
      pay: L('Mine dropped as well.'),
      newcomers: L('Welcome to the forum.'),
      team: L('I agree with a pause.'),
    } as Record<string, string>,
  },

  // ----- Keep, Teams, the community tab
  keep: {
    onlyExample: L('Only in example groups'),
    noPages: 'This group holds no page that this copy can show.',
    noKey: 'This copy holds no key for this page, so it cannot show the words.',
    version: L((v: number) => `This is version ${n(v)}.`),
    // the line under each page name in the list: who changed it, or who keeps it
    listLine: {
      decision: L((no: number) => `Changed by decision ${n(no)}`),
      teamKeeps: L((team: string) => `Kept by the ${team}`),
      community: L('Kept by the community'),
      networkDecision: L((no: number) => `Changed by network decision ${n(no)}`),
      ownGroup: L((group: string) => `Kept by ${group}`),
      first: L('Written when the group began'),
    },
    // the small line above the title of a page
    caption: {
      group: (o: { who: string; needed: number; version: string }) => `A page of ${o.who}. It changes only by a decision with ${n(o.needed)} signatures. ${o.version}`,
      constitution: (o: { who: string; needed: number; version: string }) =>
        `The constitution of ${o.who}. It changes only by a decision with ${n(o.needed)} signatures. ${o.version}`,
      team: (o: { team: string; group: string; needed: number; size: number; version: string }) =>
        `A page of the ${o.team} inside ${o.group}. A decision with ${n(o.needed)} of ${n(o.size)} signatures of the team changes it. ${o.version}`,
      community: (o: { name: string; needed: number; size: number; version: string }) =>
        `A page of the community around ${o.name}. A decision of ${n(o.needed)} of ${n(o.size)} groups changes it. ${o.version}`,
      ownGroup: (o: { group: string; needed: number; size: number; version: string }) =>
        `A page of ${o.group}. A decision with ${n(o.needed)} of ${n(o.size)} signatures of this group changes it. ${o.version}`,
      network: (o: { needed: number; size: number; version: string }) =>
        `A page of the network. It changes only by a network decision that ${n(o.needed)} of the ${n(o.size)} towns sign. ${o.version}`,
      charter: (o: { needed: number; size: number; version: string }) =>
        `The charter of the network. It changes only by a network decision that ${n(o.needed)} of the ${n(o.size)} towns sign. ${o.version}`,
    },
    constitutionTitle: L((name: string) => `Constitution of ${name}`),
    // a network calls its constitution the charter
    charterName: L('The charter'),
    charterTitle: L((name: string) => `The charter of ${name}`),
    // the buttons under a page and its history
    propose: L('Propose a change to this page'),
    seeVersions: L('See every version'),
    fewerVersions: L('Show the newest versions only'),
    history: {
      head: L('How this page changed'),
      row: L((o: { label: string; title: string }) => `${o.label}. ${o.title}`),
      decision: L((no: number) => `Decision ${n(no)}`),
      teamDecision: L((no: number, team: string) => `Decision ${n(no)} of the ${team}`),
      networkDecision: L((no: number) => `Network decision ${n(no)}`),
      first: L('The first version of this page'),
      other: L((i: number) => `Version ${n(i)}`),
      signed: L((count: number, size: number) => `${n(count)} of ${n(size)} signed`),
      signedTowns: L((count: number, size: number) => `${n(count)} of ${n(size)} towns signed`),
    },
    // the waiting box under a page
    waiting: {
      fund: L('An entry is waiting for signatures'),
      schedule: L('A new schedule is waiting for signatures'),
      other: L('A change is waiting for signatures'),
      paidOut: L((entry: string, amount: string) => `${entry}, paid out ${amount}`),
      paidIn: L((entry: string, amount: string) => `${entry}, paid in ${amount}`),
      groupCount: (o: { count: number; size: number; who: string }) => `${n(o.count)} of ${n(o.size)} ${o.who} have signed.`,
      teamCount: (o: { count: number; size: number; team: string; needed: number }) =>
        `${n(o.count)} of ${n(o.size)} members of the ${o.team} have signed. It needs ${n(o.needed)}.`,
      openDecision: L((no: number) => `Open decision ${n(no)}`),
      openNet: L((no: number) => `Open network decision ${n(no)}`),
      netCount: (o: { count: number; size: number; needed: number }) => `${n(o.count)} of ${n(o.size)} towns have signed, and it needs ${n(o.needed)}.`,
      constitutionNet: (o: { no: number; article: string | null; count: number; size: number; needed: number }) =>
        `Network decision ${n(o.no)} would change ${o.article ?? 'the charter'}. ${n(o.count)} of ${n(o.size)} towns have signed, and it needs ${n(o.needed)}.`,
      openTeam: L((team: string) => `Open the ${team}`),
      constitution: (o: { no: number; article: string | null; count: number; size: number; needed: number; who: string }) =>
        `Decision ${n(o.no)} would change ${o.article ?? 'the constitution'}. ${n(o.count)} of ${n(o.size)} ${o.who} have signed, and it needs ${n(o.needed)}.`,
    },
    members: L('members'),
    // the grey line after a decision changed the page
    changed: {
      fund: (o: { no: number; computers: number }) => `Decision ${n(o.no)} added the last entry. All ${n(o.computers)} computers changed the page in the same way.`,
      fundNet: (o: { no: number; computers: number }) =>
        `Network decision ${n(o.no)} added the last entry. All ${n(o.computers)} computers of your town changed the page in the same way.`,
      schedule: (o: { label: string; computers: number }) => `${o.label} changed this page. All ${n(o.computers)} computers hold the new schedule.`,
      page: (o: { label: string; computers: number }) => `${o.label} changed this page. All ${n(o.computers)} computers hold the new page.`,
      decision: L((no: number) => `Decision ${n(no)}`),
      teamDecision: L((no: number, team: string) => `Decision ${n(no)} of the ${team}`),
    },
    fixed: {
      title: L('The fixed rule above this page'),
      inProtocol: L('In protocol0'),
      inProtocolValue: 'More than half signs any change to the rules or the member list.',
      whoChangesRule: L('Who can change that rule'),
      whoChangesRuleValue: 'Nobody can change it, and no vote can.',
      whoChangesPage: L('Who can change this page'),
      whoChangesPageValue: (needed: number, size: number) => `Only a decision with ${n(needed)} of ${n(size)} signatures can change it.`,
      whoChangesCharter: (needed: number, size: number) => `Only a network decision that ${n(needed)} of the ${n(size)} towns sign can change it.`,
    },
    // the list page of a keep group (Scam List Central)
    list: {
      heading: L('The list'),
      takenOff: L('Taken off'),
      none: 'Nothing is on the list yet.',
      waiting: L('An entry is waiting for signatures'),
      count: (o: { count: number; size: number; needed: number; mine: boolean }) =>
        `${n(o.count)} of ${n(o.size)} members have signed, and it needs ${n(o.needed)}.${o.mine ? '' : ' Yours is missing.'}`,
      sign: L('Sign this entry'),
      listed: (o: { count: number; size: number; groups: number | null; groupSize: number }) =>
        `Your signature is one of ${n(o.count)} of ${n(o.size)} on this entry.` +
        (o.groups === null ? '' : ` It also counts for your group in the network, where ${n(o.groups)} of ${n(o.groupSize)} groups have signed.`),
      openNetwork: L('Open the network'),
    },
    // teams
    teams: {
      head: L((k: number) => `${n(k)} team${k === 1 ? '' : 's'} with their own decisions`),
      none: 'This group has no teams, so the whole group takes every decision.',
      members: L((k: number) => `${n(k)} members`),
      youAre: L('You are a member'),
      youAreNot: L('You are not a member'),
      cardLine: L((o: { pages: string[]; powers: string[] }) => {
        const parts = [...(o.pages.length ? [`Keeps ${o.pages.join(' and ')}`] : []), ...o.powers];
        return parts.length ? parts.join(', ') : 'Keeps no page';
      }),
      power: { 'keep-pages': L(''), 'hide-post': L('hides posts'), 'pause-member': L('pauses members') } as Record<string, string>,
      open: L('Open'),
      back: L('All teams'),
      note: (who: string) => `A new team needs a decision of ${who}. Any member can object to a team decision and more than half of ${who} can undo it.`,
      // a network: its towns and its teams (board FlagTeams)
      noteNet: (needed: number, size: number) =>
        `A new town needs a network decision that ${n(needed)} of the ${n(size)} towns sign. A new team needs a decision of 1 town, and that town hears an objection to a team decision.`,
      volunteers: L((k: number) => `${n(k)} volunteers`),
      townLines: {
        hillend: L('Hit hardest when the river broke its bank'),
        millane: L('Cooks for the 3 shelters'),
        northgate: L('Runs the store room for the network'),
        riverside: L('Your town that fills the sandbags'),
        oldquay: L('Keeps the 2 boats of the network'),
        elmbridge: L('Drives supplies to the hill farms'),
      } as Record<string, string>,
      teamLines: {
        treasurers: L('Pays out only what the network decides'),
        boats: L('Runs the rota for the 2 boats'),
      } as Record<string, string>,
      townKicker: (o: { size: number; needed: number; mine: boolean }) =>
        `A town of the network with ${n(o.size)} volunteers. It signs a network decision once ${n(o.needed)} of them agree.${o.mine ? ' It is your town.' : ''}`,
      townNetSigned: (o: { no: number; count: number; size: number }) => `The town signed network decision ${n(o.no)} with ${n(o.count)} of its ${n(o.size)} volunteers.`,
      townNetOpen: (o: { no: number; count: number; size: number; needed: number }) =>
        `${n(o.count)} of its ${n(o.size)} volunteers have signed network decision ${n(o.no)}, and the town signs at ${n(o.needed)}.`,
      townDecisions: L('Decisions of this town'),
      townNone: 'This town has no decision of its own in the record yet.',
      kicker: (o: { group: string; members: number; mine: boolean }) =>
        `A team inside ${o.group} with ${n(o.members)} members. ${o.mine ? 'You are a member.' : 'You are not a member.'}`,
      keepsPages: (names: string[]) => (names.length === 0 ? 'This team keeps no page of its own.' : `This team keeps the page${names.length === 1 ? '' : 's'} ${names.join(' and ')}.`),
      decision: L((o: { no: number; team: string }) => `Decision ${n(o.no)} of the ${o.team}`),
      noDecision: L('No decision is open'),
      noDecisionTitle: L('Nothing waits in this team'),
      line: (o: { count: number; size: number; needed: number; status: string }) =>
        o.status === 'open'
          ? `${n(o.count)} of ${n(o.size)} members have signed. It needs ${n(o.needed)}.`
          : o.status === 'decided'
            ? `${n(o.count)} of ${n(o.size)} members have signed. It needed ${n(o.needed)}, so it is decided.`
            : o.status === 'replaced'
              ? `${n(o.count)} of ${n(o.size)} members have signed. It needed ${n(o.needed)}, and a later decision on who is in this team replaced it, so it never takes effect.`
              : `${n(o.count)} of ${n(o.size)} members have signed. It needed ${n(o.needed)}, and it is ${o.status}.`,
      status: { open: 'open', decided: 'decided', closed: 'closed', stopped: 'stopped', undone: 'undone', 'out-of-date': 'out of date', replaced: 'replaced' } as Record<string, string>,
      sign: L((no: number) => `Sign decision ${n(no)}`),
      more: L((missing: number) => `Let ${n(missing)} more member${missing === 1 ? '' : 's'} sign`),
      openPage: L((name: string) => `Open the page ${name}`),
      notMember: 'You are not a member of this team, so you cannot sign here. You can read its pages, and you can object to its decisions.',
      // the proposals of a team, with the word replaced in plain words
      listHead: L('Proposals of this team'),
      listRow: L((o: { no: number; title: string }) => `Decision ${n(o.no)}. ${o.title}`),
      listRowGroup: L((o: { no: number; title: string }) => `Group decision ${n(o.no)}. ${o.title}`),
      listStatus: (o: { status: string; count: number; size: number; needed: number }) =>
        o.status === 'open'
          ? `Open, with ${n(o.count)} of ${n(o.size)} signatures. It needs ${n(o.needed)}.`
          : o.status === 'decided'
            ? `Decided, with ${n(o.count)} of ${n(o.size)} signatures.`
            : o.status === 'replaced'
              ? `Replaced. A later decision changed who is in this team, so this proposal never takes effect.`
              : `${o.status.charAt(0).toUpperCase()}${o.status.slice(1)}, with ${n(o.count)} of ${n(o.size)} signatures.`,
      versionLine: (code: string) =>
        `The member list of this team is at version ${code}. When a decision changes who is in the team, every older open proposal on its members is replaced.`,
      // how a team was chosen (the Moderators team of the Riders Forum)
      chosenHead: L('How this team was chosen'),
      chosenDecision: L((o: { no: number; title: string }) => `Decision ${n(o.no)}. ${o.title}`),
      chosenSigned: (o: { count: number; size: number; needed: number }) => `${n(o.count)} of ${n(o.size)} members signed it, and it needed ${n(o.needed)}.`,
      chosenNames: L('The people it chose'),
      whoSignsChoice: (o: { needed: number; size: number }) => `The members of the group sign who is in the team. This choice needed ${n(o.needed)} of ${n(o.size)} signatures.`,
      whoSignsWork: (o: { team: string; needed: number; size: number; powers: string[] }) =>
        `The ${o.team} signs what it decides${o.powers.length ? ` when it ${o.powers.join(' and ')}` : ''}. A team decision needs ${n(o.needed)} of its ${n(o.size)} members.`,
      decides: L('What a team decides'),
      ownPages: L('Its own pages'),
      keepsLine: L((team: string, pages: string[]) => `The ${team} keeps ${pages.length === 0 ? 'no page' : pages.map((p) => p.charAt(0).toLowerCase() + p.slice(1)).join(' and ')}`),
      ownNumber: L('With its own number'),
      numberLine: L((needed: number, size: number) => `${n(needed)} of its ${n(size)} members sign a change`),
      stays: L((network: boolean) => (network ? 'What stays with the network' : 'What stays with the group')),
      charter: L('The charter'),
      reliefFund: L('The relief fund'),
      townMembers: L('Each town admits and removes its own volunteers'),
      needsTowns: L((needed: number, size: number) => `It needs ${n(needed)} of ${n(size)} towns`),
      constitution: L('The constitution'),
      memberList: L('The member list'),
      fund: L('The fund'),
      needs: L((needed: number, size: number) => `It needs ${n(needed)} of ${n(size)} signatures`),
    },
    // propose a new version of a page, add a page
    edit: {
      button: L('Propose a new version'),
      title: L((name: string) => `New version of ${name}`),
      heading: L((name: string) => `A new version of ${name}`),
      note: 'Write the whole page. A line that starts with a bar is a row of a table, and the first row is its head.',
      propose: L('Propose this version'),
      cancel: L('Cancel'),
    },
    add: {
      button: L('Add a page'),
      heading: L('Add a page'),
      name: L('Name of the page'),
      content: L('The words of the page'),
      title: L((name: string) => `Add the page ${name}`),
      propose: L('Propose this page'),
      needName: 'Give the page a name before you propose it.',
    },
    // the settings of a group, shown on the constitution page, and the form that changes them
    con: {
      settingsTitle: L('The numbers and settings now'),
      rulePage: L('A rule or a page'),
      constitution: L('The constitution'),
      memberList: L('The member list'),
      hidePost: L('Hiding a post or pausing a member'),
      lifetime: L('A proposal lasts'),
      days: L((d: number) => `${n(d)} days`),
      relays: L('Relays'),
      noRelays: L('none'),
      runs: L('Runs protocol0'),
      runsLine: L((version: string, code: string) => `version ${version}, code ${code}`),
      helperPages: L('Pages open to the helper'),
      noHelperPages: L('none'),
      choice: {
        half: L('More than half'),
        two: L('2 of every 3'),
        all: L('Everyone'),
      } as Record<string, string>,
      custom: L((num: number, den: number) => `${n(num)} of every ${n(den)}`),
      townsNumber: L((needed: number, size: number) => `${n(needed)} of the ${n(size)} towns`),
      groupsNumber: L((needed: number, size: number) => `${n(needed)} of the ${n(size)} groups`),
      number: L((choice: string, needed: number, size: number) => `${choice} (${n(needed)} of ${n(size)})`),
      edit: L('Propose a change of the constitution'),
      formTitle: L('Change the constitution'),
      relaysField: L('Relay addresses, separated by commas'),
      version: L('Version of protocol0'),
      code: L('Code of that version'),
      propose: L('Propose this change'),
      title: 'Change the constitution',
      nothing: 'Nothing is changed yet, so there is nothing to propose.',
      cancel: L('Cancel'),
      // rename and close by decision, protocol0 0.2 (run 15)
      rename: {
        button: L('Propose a new name'),
        head: L('A new name for the group'),
        field: L('New name'),
        hint: L('Up to 60 characters'),
        send: L('Propose this name'),
        title: L((name: string) => `Rename the group to ${name}`),
        need: 'Type a new name of 1 to 60 characters first.',
        same: 'The group already has this name, so there is nothing to propose.',
      },
      close: {
        button: L('Propose to close the group'),
        line: 'Once it passes nobody writes here except to object, and every member keeps the full record.',
        confirm: L('Yes propose to close it'),
        title: L('Close the group'),
      },
      move: {
        line: 'This group runs protocol0 0.1, so it first moves to protocol0 0.2 before it can rename or close.',
        button: L('Propose the move to protocol0 0.2'),
        title: L('Move to protocol0 0.2'),
      },
    },
    // make a team
    make: {
      button: L('Propose a new team'),
      heading: L('Propose a new team'),
      name: L('Name of the team'),
      members: L('Members of the team'),
      pages: L('Pages the team keeps'),
      powers: L('What the team may do'),
      power: { 'keep-pages': L('Keep pages'), 'hide-post': L('Hide a post'), 'pause-member': L('Pause a member') } as Record<string, string>,
      you: L('You'),
      title: L((name: string) => `Make the ${name}`),
      propose: L('Propose this team'),
      needName: 'Give the team a name before you propose it.',
      needMembers: 'Pick at least 1 member for the team.',
      cancel: L('Cancel'),
    },
    // the community tab
    network: {
      kicker: L((no: number) => `Network decision ${n(no)}`),
      none: 'This group is not part of a community.',
      noDecision: 'No network decision is open at this time.',
      open: (o: { signed: number; size: number; missing: number; mine: boolean }) =>
        `${n(o.signed)} of ${n(o.size)} groups have signed. ` +
        (o.missing > 0
          ? `Your group needs ${n(o.missing)} more signature${o.missing === 1 ? '' : 's'}${o.mine ? '.' : ', and yours is missing.'}`
          : 'Your group has signed.'),
      decided: (o: { signed: number; size: number; listed: boolean }) =>
        `${n(o.signed)} of ${n(o.size)} groups have signed, so ${o.listed ? 'the site is on the shared list' : 'it is decided'}.`,
      other: (o: { signed: number; size: number; status: string }) => `${n(o.signed)} of ${n(o.size)} groups have signed. It is ${o.status}.`,
      yourGroup: L((name: string) => `${name} (your group)`),
      tile: L((o: { count: number; size: number; signed: boolean }) => `${n(o.count)} of ${n(o.size)}. ${o.signed ? 'Signed.' : 'Not yet.'}`),
      sign: L('Sign in your group'),
      done: (o: { count: number; size: number; groups: number; groupSize: number }) =>
        `Your signature is one of ${n(o.count)} of ${n(o.size)} in your group. ${n(o.groups)} of the ${n(o.groupSize)} groups have signed.`,
      howTitle: L('How the count works'),
      inGroup: L('Inside a group'),
      inGroupLine: (needed: number, size: number) => `Each group decides by its own number. Your group needs ${n(needed)} of ${n(size)}.`,
      inNetwork: L('In the network'),
      inNetworkLine: (needed: number, size: number) => `The decision counts when ${n(needed)} of the ${n(size)} groups have signed.`,
      limit: L('The limit'),
      limitLine: (few: number, people: number) => `${n(few)} of the ${n(people)} people can pass a network decision.`,
    },
  },

  // ----- Record with "Try to break this group", Helper
  record: {
    tabs: { newest: L('Newest entries'), tests: L('Try to break this group') },
    head: L((entries: number) => `The record of ${n(entries)} entries`),
    columns: { no: L('No.'), what: L('What'), by: L('By'), code: L('Code'), builds: L('Builds on') },
    you: L('You'),
    // The words for each kind of entry. A decision is named by its body: the group, a team or the community.
    decision: L((no: number) => `decision ${no}`),
    teamDecision: L((no: number, team: string) => `decision ${no} of the ${team}`),
    networkDecision: L((no: number) => `network decision ${no}`),
    signatureOn: L((what: string) => `Signature on ${what}`),
    proposalFor: L((what: string) => `Proposal for ${what}`),
    objectionTo: L((what: string) => `Objection to ${what}`),
    pageChanged: L((page: string) => `Page ${page} changed`),
    constitutionChanged: L('Constitution changed'),
    membersChanged: L('Member list changed'),
    tookEffect: L((what: string) => `Change of ${what} took effect`),
    postIn: L('Post in Talk'),
    kinds: {
      'first entry': L('First entry'),
      post: L('Post in Talk'),
      'sub chat': L('Sub chat opened'),
      proposal: L('Proposal'),
      signature: L('Signature'),
      invite: L('Invite'),
      'join as guest': L('Guest joined'),
      'let a guest in': L('Guest let in'),
      'keys for members': L('Keys for members'),
      leave: L('Member left'),
      'link offer': L('Link offer'),
      'new key linked': L('New key linked'),
      'helper answer': L('Helper answer'),
      'helper draft': L('Helper draft'),
      sealed: L('Sealed entry'),
    } as Record<string, string>,
    // a refused entry in the table and the chain of the newest entries
    refusedMark: L('Refused'),
    refusedWhy: (reason: string) => `This copy refused this entry because ${reason.replace(/[.\s]+$/, '')}.`,
    checksHead: L('Every copy checks every entry'),
    checked: (checked: number, refused: number) =>
      `This copy checked ${n(checked)} entries. It refused ${n(refused)} ${refused === 1 ? 'entry' : 'entries'} and kept the rest.`,
    codesLine: 'Each entry carries the code of the entry before it. A changed entry no longer matches its code.',
    noEntries: 'The record of this group holds no entries yet.',
    // Try to break this group
    testsHead: L('Pick an attack'),
    testsLead: 'Each attack sends a wrong entry to copies of this group.',
    testButtons: {
      old: L('Change an old entry'),
      one: L('Pass a decision with 1 signature'),
      removed: L('Sign with the key of a removed member'),
      maker: L('Switch the group off as the maker of Pubstad'),
    },
    waiting: 'The copies are checking the wrong entry. This takes a few seconds.',
    none: 'Pick an attack on the left. The answer of the copies shows here.',
    refusedBy: L((by: number, of: number) => `Refused by ${n(by)} of ${n(of)} copies`),
    refused: L('Refused'),
    notRefused: L('Not refused'),
    cannotRun: 'This test cannot run on this computer.',
    whatCopiesDid: L('What each copy did'),
    oldText: (o: { entry: string | null; code: string | null; by: number; of: number }) =>
      `${o.entry && o.code ? `Entry ${o.entry} no longer matches its code ${o.code}.` : 'A changed entry no longer matches its code.'} ${n(o.by)} of ${n(o.of)} copies refuse the change and name the computer that sent it.`,
    oneText: (o: { needed: number | null; by: number; of: number }) =>
      `${o.needed ? `A decision needs ${n(o.needed)} signatures` : 'A decision needs more signatures'}, and this entry carries 1. Every app counts the signatures itself. ${n(o.by)} of ${n(o.of)} copies refuse it.`,
    removedText: (o: { name: string | null; decision: string | null; entries: number | null; by: number; of: number }) =>
      `The key of ${o.name ?? 'this person'} left the member list${o.decision ? ` with ${o.decision}` : ''}. ${o.entries ? `${n(o.entries)} ${o.entries === 1 ? 'entry' : 'entries'} signed with it ${o.entries === 1 ? 'is' : 'are'} refused. ` : ''}${n(o.by)} of ${n(o.of)} copies refuse entries signed with it.`,
    makerText: (o: { by: number; of: number }) =>
      `No copy takes orders from the maker of Pubstad. The app has no off switch, and the record stays on ${n(o.of)} copies. ${n(o.by)} of ${n(o.of)} copies refused the order.`,
    otherText: (o: { by: number; of: number }) => `${n(o.by)} of ${n(o.of)} copies refused the wrong entry.`,
    protocolTestsLead: (tests: number) => `These 4 attacks belong to the ${n(tests)} tests of protocol0 and anyone can run all ${n(tests)} with`,
    protocolTestsCommand: L('pnpm attack'),
    // Helper (board 13). The helper is on only while a decision of the group has opened pages to it.
    helperHeadOff: L((name: string) => `The helper is off for ${name}`),
    helperHeadOn: L((name: string) => `The helper is on for ${name}`),
    helperTurnOn: (needed: number, who: string) => `Turning it on needs a decision of ${who} with ${n(needed)} signatures.`,
    helperTurnOnNet: (needed: number, size: number) => `Turning it on needs a network decision that ${n(needed)} of the ${n(size)} towns sign.`,
    helperOnLine: (o: { no: number | null; pages: number }) =>
      `${o.no ? `Decision ${n(o.no)} of the group` : 'A decision of the group'} opened ${n(o.pages)} page${o.pages === 1 ? '' : 's'} to it.`,
    helperOnLineNet: (o: { no: number; pages: number }) => `Network decision ${n(o.no)} opened ${n(o.pages)} page${o.pages === 1 ? '' : 's'} to it.`,
    helperWaitingNet: (o: { no: number; signed: number; size: number; needed: number }) =>
      `Network decision ${n(o.no)} would turn it on. ${n(o.signed)} of ${n(o.size)} towns have signed, and it needs ${n(o.needed)}.`,
    helperWaiting: (o: { no: number; count: number; size: number; needed: number }) =>
      `Decision ${n(o.no)} would turn it on. ${n(o.count)} of ${n(o.size)} have signed, and it needs ${n(o.needed)}.`,
    helperOpenDecision: L((no: number) => `Open decision ${n(no)}`),
    helperPropose: L('Propose to turn it on'),
    helperProposeTitle: L('Turn the helper on'),
    helperRefusedPropose: (msg: string) => `Every copy refused the proposal of the helper. ${msg}`,
    canHead: L('What the helper can do'),
    can: {
      read: L('Read the pages that a decision opened to it'),
      sum: L('Sum up a long sub chat for you'),
      draft: L('Draft a proposal for you to check'),
      sign: L('Sign a decision or change the member list'),
      readClosed: L('Read a page that no decision opened'),
    },
    keyLine: 'The helper holds its own key with no signature. Test 5 and test 6 check that every copy refuses it when it oversteps.',
    pagesOpenHead: L('Pages open to the helper'),
    pagesWouldHead: L('Pages that turning it on opens'),
    pagesClosed: (names: string, k: number) => `The ${k === 1 ? 'page' : 'pages'} ${names} ${k === 1 ? 'stays' : 'stay'} closed to the helper.`,
    pagesNone: 'No page is open to the helper.',
    askHead: L('Ask the helper'),
    ask: {
      change: L((no: number) => `What does decision ${no} change`),
      changeNet: L((no: number) => `What does network decision ${no} change`),
      thread: L((name: string) => `Sum up the thread on ${name}`),
      needs: L((no: number) => `What does decision ${no} need`),
      needsNet: L((no: number) => `What does network decision ${no} need`),
    },
    floodThread: L('the money for Hill End'),
    noModel: 'No AI model runs here. The helper answers from the record with fixed rules.',
    tryHead: L('Try it'),
    trySign: L((no: number) => `Let the helper sign decision ${no}`),
    helperRefused: (by: number, of: number) =>
      `Refused by ${n(by)} of ${n(of)} copies. The helper has no signature, so no copy counts its entry.`,
    helperNotRefused: (by: number, of: number) => `Refused by ${n(by)} of ${n(of)} copies.`,
    helperReason: (r: string) => `The copies gave "${r}" as the reason.`,
    askWaiting: 'The helper is reading the record.',
    tryWaiting: 'The copies are checking the helper entry. This takes a few seconds.',
    trySkipped: 'There is no decision to sign yet.',
    who: { group: L('the group') },
  },

  // ----- the Settings panel inside You (the shell owns this section)
  settings: {
    title: L('Settings'),
    contactTitle: L('Write to Yheu-Shen'),
    contactLine: 'Questions, ideas and security problems go to this address of the project.',
    contactCopy: L('Copy the address'),
    contactCopied: L('Copied'),
  },

  // ----- the first start with no example groups, and removing the example groups (D1)
  fresh: {
    title: L('Example groups'),
    openText: 'The 6 example groups are made-up communities in their own folder, so you can look around before you start your own.',
    open: L('Open the 6 example groups'),
    opening: L('Opening the 6 example groups'),
    removeText: 'The 6 example groups sit in their own folder, and removing them keeps your own groups and your key.',
    remove: L('Remove the example groups'),
  },

  // ----- notifications (D3)
  notify: {
    title: L('Notifications'),
    toggle: L('Show system notifications'),
    help: 'A notification names the group and the kind of event and never shows the words of a post.',
    own: 'Your own actions never send you a notification.',
    waiting: (k: number) => (k === 1 ? 'A decision waits for your signature.' : `${n(k)} decisions wait for your signature.`),
    tookEffect: (k: number) => (k === 1 ? 'A decision that you signed took effect.' : `${n(k)} decisions that you signed took effect.`),
    answer: (k: number) => (k === 1 ? 'Someone answered one of your posts.' : `${n(k)} answers to your posts arrived.`),
  },

  // ----- the study kit (D6)
  study: {
    button: L('Export study counts'),
    lead: 'The file holds counts for each week and nothing else. It holds no words of posts and no names.',
    saved: (path: string) => `The counts are saved in the file ${path}.`,
    failed: (msg: string) => `The counts could not be saved. ${msg}`,
    columns: { week: L('week'), proposals: L('proposals'), signatures: L('signatures'), objections: L('objections'), posts: L('posts'), joins: L('joins'), hides: L('hides'), pauses: L('pauses') },
  },

  // ----- check for updates (E2)
  updates: {
    title: L('Check for updates'),
    button: L('Check for updates'),
    checking: L('Checking'),
    intro: 'Pubstad looks for a newer version only when you click this button, and it sends nothing about you.',
    newer: (latest: string, current: string) => `Version ${latest} of Pubstad is out, and this computer runs version ${current}.`,
    upToDate: (current: string) => `This computer runs version ${current}, and no newer version is out.`,
    getIt: 'Pubstad downloads and installs nothing by itself, so you fetch the new version from this address.',
    copy: L('Copy the address'),
    copied: L('Copied'),
    protocolNote: 'An update of the app never changes the version of protocol0 that a group runs, because that needs a decision of the group.',
    noAddress: 'No address for updates is set in this build, so there is nothing to check.',
    failed: 'The address for updates did not answer, so nothing was checked. Try again later.',
    unreadable: 'The address for updates answered with something this app cannot read, so nothing was checked.',
    unsafe: 'The address for updates is not a safe address, so nothing was checked.',
  },

  // ----- the built-in helper brain (main process)
  helper: {
    noModel: 'No AI model runs here. The helper answers from the record with fixed rules.',
    off: 'The helper is off for this group. A decision of the group has to open pages to it before it answers.',
    unknown: 'I answer from the record only. Ask about a decision by its number, or about a thread by its subject.',
    noDecision: (no: number) => `The record holds no decision ${no}.`,
    changes: (o: { no: number; title: string; what: string; count: number; size: number; needed: number; status: string }) =>
      `Decision ${o.no}, "${o.title}", ${o.what} It has ${n(o.count)} of ${n(o.size)} signatures and needs ${n(o.needed)}. It is ${o.status}.`,
    needs: (o: { no: number; needed: number; size: number; count: number; left: number; ends: string; kind: string }) =>
      `Decision ${o.no} changes ${o.kind}, so it needs ${n(o.needed)} of ${n(o.size)} signatures. ${n(o.count)} have signed, so ${n(o.left)} more are needed. It ends on ${o.ends}.`,
    thread: (o: { name: string; posts: number; writers: number; first: string; last: string; hidden: number }) =>
      `The thread "${o.name}" holds ${n(o.posts)} posts by ${n(o.writers)} writers, from ${o.first} to ${o.last}.${o.hidden ? ` ${n(o.hidden)} post${o.hidden === 1 ? ' is' : 's are'} hidden.` : ''}`,
    noThread: 'The record holds no thread on that subject.',
    whatPage: L((name: string, content: string) => `changes the page ${name} to the words "${content}".`),
    whatConstitution: L('changes the constitution.'),
    whatMemberAdd: L((names: string) => `admits ${names}.`),
    whatMemberRemove: L((name: string) => `removes ${name}.`),
    whatOther: (type: string) => `makes a change of the kind "${type}".`,
    kindConstitution: L('the constitution'),
    kindMembers: L('the member list'),
    kindPage: 'a page',
    kindOther: L('the group'),
    status: { open: L('open'), decided: L('decided'), closed: L('closed'), stopped: L('stopped'), undone: L('undone'), 'out-of-date': L('out of date'), replaced: L('replaced') } as Record<string, string>,
  },

  // ----- the kits (main process): what a new group starts with
  kits: {
    general: L('General'),
    newcomers: L('Newcomers'),
    keepPage: L('Our list'),
    keepPageText: 'Nothing is on the list yet.',
    rules: 'No rules yet. A rule is added by a decision.',
    // a number of the constitution, in the words of its text
    constitutionNumber: (kind: string, num: number, den: number) =>
      kind === 'more-than' && 2 * num === den
        ? 'more than half of the members'
        : kind === 'at-least' && num === den
          ? 'every member'
          : kind === 'at-least'
            ? `at least ${n(num)} of every ${n(den)} members`
            : `more than ${n(num)} of every ${n(den)} members`,
    // the constitution of a real group, written with the numbers it uses. Article 2 names the number of a rule or a page,
    // and 1 short sentence each for the member list and for hiding when they have a number of their own.
    // Article 3 names the number of the constitution.
    constitution: (o: { rule: string; change: string; member: string; hide: string; days: number }) => {
      const member = o.member === o.rule ? '' : ` A change to the member list needs ${o.member}.`;
      const hide = o.hide === o.rule ? '' : ` Hiding a post or pausing a member needs ${o.hide}.`;
      return `Article 1. Members. Every member has 1 signature.\nArticle 2. Decisions. A rule or a page needs ${o.rule}.${member}${hide} A proposal ends after ${n(o.days)} days.\nArticle 3. Changes to this constitution. A change needs ${o.change}. protocol0 accepts no number at or below half.`;
    },
  },
};

export type Words = typeof words;

type KitNumber = { kind: string; num: number; den: number };
/** The constitution text of a real group, with the 4 numbers and the lifetime it uses. */
export function constitutionText(o: { rulePage: KitNumber; constitution: KitNumber; memberList: KitNumber; hidePost: KitNumber; days: number }): string {
  const say = (t: KitNumber) => words.kits.constitutionNumber(t.kind, t.num, t.den);
  return words.kits.constitution({ rule: say(o.rulePage), change: say(o.constitution), member: say(o.memberList), hide: say(o.hidePost), days: o.days });
}
