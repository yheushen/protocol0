# protocol0

protocol0 is a TypeScript library of rules for a group that trusts no server.
A group is a record of signed entries, and each member's computer holds a full copy.
A change counts only when more than half of the members of the deciding body signed it.
Each copy checks every entry by itself against the same 18 rules, and refuses an entry that breaks one.

The rules are written out in plain words in `docs/PROTOCOL.md` of the project.
Pubstad, a desktop app, runs protocol0, and any other app can run it too.

## Install

    npm install protocol0

If that name is taken when the library is published, it goes out as `@protocol0/core` instead.
The library runs on Node 20 or later and uses Ed25519 signatures, SHA-256 and libsodium.

## A small example

This example makes a group of 3 people, with a team of moderators, and decides 1 rule change.
Every copy lives in the same program here, but in real use each copy runs on its own computer.

```ts
import { ready, newKeyPair, publicOf, memberId, Copy, syncDirect } from 'protocol0';

await ready();

// Each person makes a key on their own computer. The key never leaves it.
const ana = newKeyPair();
const ben = newKeyPair();
const cy = newKeyPair();

// Ana starts the group. Ben and Cy are founding members, named by their public keys.
const anaCopy = Copy.start({
  key: ana,
  me: { name: 'Ana' },
  name: 'Garden club',
  founders: [
    { name: 'Ben', key: publicOf(ben) },
    { name: 'Cy', key: publicOf(cy) },
  ],
  subchats: [{ name: 'General' }],
  teams: [
    {
      id: 'mods',
      name: 'Moderators',
      members: [memberId(ana.sign.pub), memberId(ben.sign.pub)],
      pages: [],
      powers: ['hide-post'],
    },
  ],
});

// Ben and Cy load their own copies from the same entries.
const benCopy = Copy.load({ key: ben, items: anaCopy.items() });
const cyCopy = Copy.load({ key: cy, items: anaCopy.items() });

// Ana proposes a new rule book. Her proposal counts as her signature, so 1 of 3 have signed.
const proposal = anaCopy.propose({
  change: { type: 'page', page: 'rules', content: 'We meet on Sundays.' },
  title: 'Meet on Sundays',
});
syncDirect(anaCopy, benCopy, cyCopy);

// Ben signs. 2 of 3 is more than half, so the change takes effect in every copy.
benCopy.sign(proposal);
syncDirect(anaCopy, benCopy, cyCopy);

const decision = cyCopy.view().proposals.find((p) => p.code === proposal);
console.log(decision?.status, decision?.count, 'of', decision?.size); // decided 2 of 3
console.log(cyCopy.readPage('rules').content); // We meet on Sundays.
```

The option of `Copy.start` that names the teams is `teams`. A team decides by more than half of its own members, and only the group changes who is in it.

## The main parts

| Name | What it does |
|---|---|
| `ready()` | Loads the crypto library, and an app calls it once before anything else. |
| `newKeyPair()` and `publicOf(key)` | Make a key for 1 computer, and give its public half. |
| `memberId(publicSigningKey)` | Gives the id of the member whose first key this is. |
| `Copy.start(options)` | Starts a new group and writes its first entry. |
| `Copy.load({ key, items })` | Builds a copy from entries, for example from disk or from another copy. |
| `copy.propose({ change, title })` | Writes a proposal, which counts as the signature of its writer. |
| `copy.sign(proposalCode)` | Signs a proposal, and nobody can take that signature back later. |
| `copy.view()` | Gives the state of the group, worked out from the record. |
| `syncDirect(...copies)` | Passes entries between copies in the same program, which tests use. |
| `sync(copy, transports)` | Passes entries through relays (`HttpRelay`) or a shared folder (`FolderStore`). |

Everything the library offers is exported from its entry point, and apps use nothing else.

## Tests

The project holds 15 attack tests that try to break the rules, such as a decision with too few signatures.
Run them from the project folder with `pnpm attack`, which prints a plain table of every attack.

## Licence

protocol0 is under the Apache License 2.0, in the file `LICENSE` of this package.
The text of the specification of protocol0 is under CC BY 4.0.
