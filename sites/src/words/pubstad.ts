// The words of pubstad.com. Yheu-Shen rewrites them later; the layout reads them from here.

/** The quiet label that stands in for the Windows download until config.json holds its address. */
export const windowsSoon = 'Windows comes soon';

export const layout = {
  siteName: 'Pubstad',
  nav: [
    { key: 'film', text: 'How it works', path: '/#film' },
    { key: 'rights', text: '6 rights', path: '/#rights' },
    { key: 'kits', text: 'What you get', path: '/#kits' },
    { key: 'pilot', text: 'Pilot', path: '/pilot/' },
    { key: 'limits', text: 'Limits', path: '/#limits' },
  ],
  navProtocol0: 'protocol0',
  download: 'Download',
  menu: 'Menu',
  skip: 'Skip to the content',
  footerColPubstad: 'Pubstad',
  footerColTrust: 'Trust',
  footerColProtocol0: 'protocol0',
  footerFilm: 'How it works',
  footerRights: '6 rights',
  footerKits: 'What you get',
  footerDownload: 'Download',
  footerLimits: 'What the code cannot do',
  footerPrivacy: 'Privacy',
  footerTests: 'Run the 17 tests',
  footerSecurity: 'Report a security problem',
  footerSite: 'protocol0.org',
  footerGithub: 'Code on GitHub',
  footerApps: 'Other apps',
  footerAbout: 'Pubstad is 1 of the apps that run protocol0. Yheu-Shen makes Pubstad and protocol0 as a research project.',
  footerWrite: 'Write to Yheu-Shen',
  socialTitle: 'Pubstad',
  socialLine: 'Community rights built into code',
};

// ----- Home
// Where protocol0 says something else than the board, these words follow protocol0.

export const home = {
  title: 'Pubstad - Community rights built into code',
  description:
    'Pubstad is a desktop app where a community writes its own rules and keeps its own record. It runs on protocol0 so a change counts only when more than half of the members signed it.',

  hero: {
    line: 'Community rights built into code',
    title: 'Run any community by rules only its members can change',
    lead: 'Anyone can start a community and its members write the rules together. Nothing changes until enough members sign and no founder or maker of Pubstad can overrule them.',
    mac: 'Download for Mac',
    windows: 'Download for Windows',
    hint: 'Pubstad is free and open and any maker can build another app on protocol0.',
  },

  film: {
    label: 'A short film of Pubstad in use, with captions',
    // 1 caption for each scene in the order of the film (the talk scene has 2). The caption of the still frame (the decision card) is the 4th one.
    captions: [
      { title: 'Anyone can start a community', text: 'Each card is 1 community on this Mac and any app that runs protocol0 can open it.' },
      { title: 'A community can hold groups that decide for themselves', text: 'Flood Relief Network joins 6 towns and each town signs once more than half of its volunteers agree.' },
      { title: 'Members propose and the community decides', text: "A moderator proposes to pause Finn for posting a customer's home address." },
      { title: 'Nothing passes until enough members sign', text: "7 of the 12 moderators signed so the team's own rule decides the pause." },
      { title: 'Every member can appeal to the whole community', text: 'Finn appealed his pause and 151 of the 300 riders signed to end it.' },
      { title: 'The makers of Pubstad cannot rewrite the record either', text: 'A forged change reached 5 copies of the group and every copy refused it.' },
      { title: 'No company holds your account', text: 'Your key lives on your own computer so no server can lock you out.' },
      { title: 'A community outlives its app and that includes ours', text: 'If Pubstad closed tomorrow Riders Forum would stay whole on the computers of its 300 riders.' },
      { title: 'Members open their community in another app', text: 'The 300 riders open Riders Forum in another app that runs protocol0 with every decision still in place.' },
    ],
  },

  // The part of WhyPubstad.html and WhyPubstadPhone.html. Each case shows the logo of its platform
  // in colour. The logo takes the place of the name (Yahoo with the word "Groups" after it): on a laptop in the head
  // of the card with the dates at the right, on a phone in the line under the title before the dates.
  why: {
    title: 'A platform can take a community away from its members',
    lead: '2 real cases show what happens when the company behind a platform overrules the members of a community.',
    cases: [
      {
        name: 'Reddit',
        logo: { file: 'reddit-logo.png', alt: 'Reddit', width: 343, height: 96, word: '' },
        when: 'June to July 2023',
        title: 'The company replaced the moderators',
        text: 'Reddit took over communities that had closed in protest and replaced their volunteer moderators with people it chose.',
        link: 'Read the report in Engadget',
        href: 'https://www.engadget.com/reddit-takes-control-of-popular-subreddit-that-protested-api-changes-182005439.html',
        art: ['Moderators the members had', 'Moderators that Reddit chose'],
      },
      {
        name: 'Yahoo Groups',
        logo: { file: 'yahoo-logo.png', alt: 'Yahoo', width: 344, height: 96, word: 'Groups' },
        when: 'October 2019 to January 2020',
        title: 'The company deleted every message',
        text: 'Yahoo hid every message that its members had posted over nearly 20 years. It hid them on 14 December 2019 and deleted them after 31 January 2020.',
        link: 'Read the report in Engadget',
        href: 'https://www.engadget.com/2019/10/16/yahoo-groups-to-shut-down/',
        art: ['Messages from 2001 to 2019', 'Yahoo deleted all of them'],
      },
    ],
    gone: 'The host app is gone',
    copies: '5 members still hold full copies',
    p0Title: 'On protocol0',
    p0Text: 'The members hold every copy of their community and no maker or host can switch it off. Moderators change only when enough members sign and the members can open their community in another app.',
    standsLabel: 'Where it stands.',
    stands: 'protocol0 is at version 0.2 and nobody outside the project has reviewed it yet. A first group of 7 people used it together on 11 December 2026.',
  },

  // The first group, right after the part that holds "Where it stands". Only what the record of that group shows.
  firstGroup: {
    title: 'The first group',
    lead: 'On 11 December 2026, 7 people used Pubstad together for the first time, each on their own Mac or Windows laptop.',
    items: [
      { title: 'Joined by decision', text: '6 people joined, each admitted by a decision of the members.' },
      { title: '4 of 7 decide', text: 'A plan and a money rule passed when 4 of the 7 signed.' },
      { title: 'The founder alone', text: 'In a test, the person who started the group proposed alone to delete the rule. It stayed at 1 of 7.' },
      { title: 'An objection', text: 'A member objected. When 4 of 7 signed the objection, the rule was undone on every computer.' },
      { title: 'A cheat refused', text: 'A second app tried to make its own rule with 1 signature. Every copy refused it.' },
      { title: 'A new name', text: 'The group renamed itself by a decision of 4 of 7.' },
    ],
  },

  rights: {
    title: '6 rights every community gets',
    lead: "Every member's computer checks these 6 rights on every entry so no single person can break them.",
    items: [
      {
        title: 'Anyone can start a community',
        text: 'One person can start a community and its members open teams inside it by a decision.',
      },
      {
        title: 'The members write the rules',
        text: 'Each community writes its own constitution and sets how many signatures each kind of decision needs.',
      },
      {
        title: 'Nothing changes until enough members sign',
        text: 'A rule, a page or the member list changes only when it reaches the signatures the rules ask for.',
      },
      {
        title: 'Nobody stands above the members',
        text: 'The founder, the moderators and any maker admitted as a member each hold 1 signature like everyone else.',
      },
      {
        title: 'Nobody can rewrite the record',
        text: 'Every entry names the codes of the entries before it so a changed entry stands out at once.',
      },
      {
        title: 'Members can appeal and can leave',
        text: 'Any member can appeal to the whole community and can open the group in another app that runs protocol0.',
      },
    ],
  },

  apps: {
    title: 'Pubstad is 1 app on protocol0',
    lead: 'The 6 rights come from protocol0 so any maker can build another app with the same rights. A community made in Pubstad opens in those apps too.',
    button: 'Build on protocol0',
    drawingLabel: 'Pubstad, the tiny example and your app stand as blocks on protocol0',
    // The same 4 labels stand inside the drawing on a wide screen and in a list on a phone.
    labels: [
      { title: 'Pubstad', text: 'This desktop app gives a community talk, decide and keep.' },
      { title: 'Tiny example', text: 'This small program shows another maker how to build on protocol0.' },
      { title: 'Your app', text: 'Any maker can build an app on protocol0 without asking us.' },
      { title: 'protocol0', text: 'Every app above runs on the same open protocol.' },
    ],
  },

  kits: {
    title: 'Every group comes ready',
    lead: 'Every group starts with talk, decide and keep. It opens with the sub chats General and Newcomers and the page Our list.',
    items: [
      { title: 'Talk', text: 'Members talk in sub chats and in smaller sub chats inside them.' },
      { title: 'Decide', text: 'Members propose and sign decisions and each square shows 1 member.' },
      { title: 'Keep', text: 'Members keep pages that change only by a decision of the group.' },
    ],
  },

  pilot: {
    title: 'Join the pilot',
    lead: "Pubstad is a research project that starts with a small pilot. The pilot tests whether communities decide well when every member's computer holds their rules.",
    ask: 'Ask to join the pilot',
    consent: 'Read the consent form',
    meansTitle: 'What joining means',
    means: [
      'A group of 5 to 10 people uses Pubstad for 4 weeks.',
      "Only the computers of your group's members can read your messages and decisions and a relay sees only sealed entries.",
      'The study counts only numbers such as how many decisions passed and never reads what anyone wrote.',
      'You can stop at any time and keep your community.',
    ],
    note: 'You read and sign a consent form before anything starts.',
  },

  limits: {
    title: 'What the code cannot do',
    lead: 'We list these limits so that you know where people still have to judge.',
    more: 'Read every limit of protocol0 on protocol0.org',
    items: [
      {
        title: 'It cannot judge a post',
        text: 'The code checks only how the group made a decision. People still decide what a post means and whether it breaks a rule.',
      },
      {
        title: 'It cannot take back what people read',
        text: 'When the group hides a post every copy deletes its words. A person who already read the post can still keep a screenshot of it.',
      },
      {
        title: 'It cannot vouch for its own updates',
        text: 'Each new version of Pubstad is code written by its makers. Copies on other versions still refuse any entry that breaks the rules.',
      },
    ],
  },

  closing: {
    title: 'Community rights built into code',
    lead: "Pubstad runs on protocol0 so these rights hold on every member's computer and in every app.",
    mac: 'Download for Mac',
    windows: 'Download for Windows',
    note: 'Version 0.1 of Pubstad is free and its code is open to read.',
  },
};

// ----- Download, Join the pilot, Privacy and the missing page

export const download = {
  title: 'Download Pubstad',
  description: 'Download Pubstad 0.1 for Mac or Windows, open it past the first-time warning and check that nobody changed the file.',
  h1: 'Download Pubstad',
  lead: 'Version 0.1 is free for Mac and Windows. Your communities and your key stay on your own computer.',
  mac: {
    name: 'Mac',
    text: 'The file holds version 0.1 of Pubstad for Mac.',
    button: 'Download for Mac',
    file: 'Pubstad-0.1.3-mac.zip',
  },
  windows: {
    name: 'Windows',
    text: 'The file holds version 0.1 of Pubstad for Windows.',
    button: 'Download for Windows',
    file: 'Pubstad-Setup-0.1.3.exe',
  },
  fileName: 'File name',
  fileCode: 'Code of the file',
  codeLater: 'Comes when this file is released',
  phoneNote: 'Pubstad runs on a Mac or a Windows computer and not on a phone. Copy the link and open it on your computer to download Pubstad there.',
  copyLink: 'Copy the link',
  copied: 'Copied',
  first: {
    h2: 'Open Pubstad the first time',
    lead: 'Pubstad is new and not yet signed by Apple or Microsoft so your computer asks you to confirm once.',
    macH3: 'On a Mac',
    macSteps: [
      'Open the zip file you downloaded and drag Pubstad into Applications.',
      'Double-click Pubstad and click Done when your Mac says that it cannot check the app.',
      'Open System Settings and then Privacy and Security.',
      'Scroll down and click Open Anyway beside the line about Pubstad.',
      'Type your Mac password so that Pubstad opens and your Mac remembers the choice.',
    ],
    macNote: 'These steps happen once and shrink to 1 click when Apple signs Pubstad.',
    winH3: 'On Windows',
    winSteps: [
      'Open the installer file that you downloaded from this page.',
      'Click More info when Windows shows a blue box called Windows protected your PC.',
      'Click Run anyway and then follow the steps of the installer.',
    ],
    winNote: 'Windows shows this box for new apps that it does not know yet.',
  },
  check: {
    h2: 'Check your download',
    lead: 'Each file has a code that the commands on this page calculate on your own computer. When the result matches the code of the file on this page, nobody changed the file on the way.',
    later: 'Each card shows the code of its file once that file is released.',
    macCaption: 'On a Mac',
    winCaption: 'On Windows',
  },
  other: {
    h2: 'Other ways to get Pubstad',
    building: 'The first release is not published yet so for now you get Pubstad by building it from the code.',
    build: 'Build it yourself from the code on GitHub',
    earlier: 'See every earlier version',
    changed: 'Read what changed in each version',
  },
};

export const pilot = {
  title: 'Join the pilot',
  description: 'Pubstad starts with a small pilot of 5 to 10 people for 4 weeks. Read what joining means and the consent form before you ask to join.',
  h1: 'Join the pilot',
  lead: 'Pubstad is a research project that starts with a small pilot. The pilot tests whether communities decide well when every member\'s computer holds their rules.',
  ask: 'Ask to join the pilot',
  readForm: 'Read the consent form',
  joinH2: 'What joining means',
  points: [
    { icon: 'users', color: '#7c3aed', text: 'A group of 5 to 10 people uses Pubstad for 4 weeks.' },
    { icon: 'lock', color: '#0f766e', text: "Only the computers of your group's members can read your messages and decisions and a relay sees only sealed entries." },
    { icon: 'layout-grid', color: '#1b32d1', text: 'The study counts only numbers such as how many decisions passed and never reads what anyone wrote.' },
    { icon: 'shield', color: '#0369a1', text: 'You can stop at any time and keep your community.' },
  ],
  before: 'You read and sign a consent form before anything starts.',
  consentH2: 'The consent form',
  consentLater: 'The consent form comes with the next build. The pilot starts only after you have read and signed the consent form.',
};

export const privacy = {
  title: 'Privacy',
  description: 'When you visit pubstad.com the site loads nothing from another site, sets no cookies and has no tracking.',
  h1: 'Privacy',
  later: 'The full privacy page comes with the next build. These facts about this site are already true.',
  factsH2: 'What this site does with your visit',
  facts: [
    'This site loads nothing from another site so no outside company sees that you visited.',
    'This site sets no cookies in your browser.',
    'This site has no tracking and no analytics so nobody counts or follows your visits.',
  ],
  appH2: 'What the app keeps',
  app: [
    'Pubstad keeps your key and your communities on your own computer.',
    'A relay that passes entries between computers sees how many entries a group writes, when they are written and which public keys wrote them but cannot read them.',
  ],
};

export const missing = {
  title: 'Page not found',
  description: 'This address on pubstad.com does not lead to a page.',
  h1: 'This page does not exist',
  text: 'The address you opened does not lead to a page on pubstad.com. It may have changed or the link may have a typing mistake.',
  home: 'Go to the home page',
  download: 'Go to the download page',
};
