# protocol0 and Pubstad

protocol0 is a set of rules for a group that trusts no server.
A group is a record of signed entries, and every member holds a full copy of it.
A change counts only when more than half of the members of the deciding body signed it.
Every copy checks every entry by itself, so no server and no maker of an app can decide for the group.

Pubstad is a desktop app for Mac and Windows that runs protocol0.
It gives a group a place to talk, decide, keep its pages and invite new members.
Pubstad holds no rule of its own, so any other app that runs protocol0 checks the same rules.

## The 6 folders

| Folder | What it holds |
|---|---|
| `protocol0` | The rules as a TypeScript library, which knows nothing about Pubstad. |
| `protocol0-tests` | The 17 attack tests, the 10 attacks of 2 fresh reviews, and the border check. |
| `pubstad` | The Electron app, which runs protocol0 and adds the screens. |
| `tiny-example` | A second small command line app, which proves that 2 apps can share 1 record. |
| `relay` | A small server that passes sealed entries between computers and does nothing else. |
| `docs` | The protocol, the tests, the threat model and the security page. |

## How to run the tests

You need Node 20 or later and pnpm. Run these 4 commands in the project folder, one after the other.

    pnpm install --frozen-lockfile
    pnpm test
    pnpm attack
    pnpm check:border

- `pnpm test` runs every test of every package, and prints 1 line for each attack test.
- `pnpm attack` prints a plain table of the 17 attacks, with what was tried and what every copy did.
- `pnpm check:border` checks that protocol0 uses no code from the other folders.

Each attack builds real copies of a group, with real keys, on your own computer, and no server takes part.

## Where the docs are

- [The protocol in plain words](docs/PROTOCOL.md) states the 18 rules, how the code carries them out, and the limits.
- [The attack tests](docs/TESTS.md) describe each attack and what every copy must do.
- [The threat model](docs/THREAT-MODEL.md) lists who could attack a group and what stops them.
- [The security page](docs/SECURITY.md) explains how to report a security problem.
- [The privacy note](docs/PRIVACY-DRAFT.md) explains what stays on your computer and what a relay can see.
- [The library on npm](protocol0/README.md) shows how another app can use protocol0.

## The licence

All the code of this repository is under the Apache License 2.0, in the file [LICENSE](LICENSE).
The text of the specification (`docs/PROTOCOL.md` and the specification page of protocol0.org) is under CC BY 4.0, as [docs/LICENSE-TEXT.md](docs/LICENSE-TEXT.md) says.
