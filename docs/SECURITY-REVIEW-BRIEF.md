# Brief for an outside security reviewer

Thank you for reviewing protocol0 and Pubstad. This brief tells you what to read, how to run the tests, and where to look hardest.
Please report what you find as [the security page](SECURITY.md) describes.

## What the project claims

protocol0 is a library of group rules. A group is a record of signed entries that every member holds in full.
Every copy checks every entry by itself against 18 rules, so no server and no maker of an app can decide for the group.
The central claim is rule P4: a change counts only when more than half of the members of the deciding body signed it.
Pubstad is an Electron desktop app that runs protocol0 and holds no rule of its own.

## What to read, in this order

1. `docs/PROTOCOL.md` states the 18 rules (part 1), the exact choices of the code (part 2) and the stated limits (part 3).
2. `docs/THREAT-MODEL.md` lists the attackers, what each could try, and the rule or test that answers it.
3. `docs/TESTS.md` describes the 15 attack tests and the 5 attacks of an earlier fresh review (R1 to R5).
4. `protocol0/src/index.ts` is the whole public surface. Apps and tests use only what it exports.
5. The tests `protocol0-tests/test/review-*.test.ts` and `review2-*.test.ts` hold the findings of the earlier reviews, and each test shows what became of its finding.

## How to run the tests

You need Node 20 or later and pnpm. The project was built and tested with pnpm 12.23.0.

    pnpm install --frozen-lockfile
    pnpm test
    pnpm attack
    pnpm check:border

- `pnpm test` runs every unit test of every package, and prints 1 line for each attack test.
- `pnpm attack` prints a plain table of the 15 attacks. Its last line says how many were refused as the rules say.
- `pnpm check:border` fails when protocol0 uses code from outside its folder, or when an app reaches past its package entry.

Each attack builds real copies of a group, with real keys, on 1 computer. No network and no server take part in any test.
The tests use a clock they control and a key store in a plain file, never the key store of the system.

## Where to look hardest

| Place | Why it matters |
|---|---|
| `protocol0/src/state.ts`, the reducer | It turns the ordered record into the state of the group. Every count, threshold, team power, objection, pause and "replaced" status is decided here. A bug here breaks P4 to P14 in every copy at once. |
| `protocol0/src/copy.ts`, the copy | It takes entries in, orders them, holds future-dated entries, writes new entries and shares keys after decisions. Look at `receive`, `propose`, `sign`, `shareKeys` and the join and link flows. |
| `protocol0/src/crypto.ts`, sealing | It signs with Ed25519, hashes with SHA-256, and seals with libsodium secretbox and sealed boxes. Look at key derivation from seeds and codes, and at what stays outside the seal. |
| `protocol0/src/record.ts` and `protocol0/src/merge.ts` | The record checks the shape, code and signature of each entry. The merge applies two page changes to the same page as a three-way line merge, which has to give the same result in every copy. |
| `pubstad/src/main/` and `pubstad/src/preload/`, the bridge | The window is sandboxed and talks to the main process through 1 named channel. Check that the window cannot reach a key, call a name outside the list, load remote content, or act on a group without the user. `main.ts`, `service.ts` and `keystore.ts` matter most. |
| `relay/src/index.ts`, the relay | The relay stores opaque items per box and gives them back. Check its limits on size and names, what it writes to disk, and whether a client can harm other boxes or the server. |

## Attacks worth trying

- Feed 2 copies the same entries in different orders and look for a different state.
- Make a signature count for a body that its member did not belong to when the proposal was written.
- Move any count with the key of a removed member, a guest or the helper.
- Make a team act beyond its 3 powers, or change its own members.
- Change the outcome of a decided proposal with a clock set forward or back.
- Make 2 rival proposals on the same page or the same team both take effect.
- Make the window of Pubstad read a secret key or the recovery words without the user asking.

## What the project already knows

The stated limits are in part 3 of `docs/PROTOCOL.md`, and the limits of the app are at the end of `docs/THREAT-MODEL.md`.
A finding inside those limits is still useful if it shows a worse effect than the text admits.

## What the project asks of you

- Please write each attack as a test that fails, in the style of `protocol0-tests/test/`.
- Please do not use real groups, real keys or real people in your tests.
- Please keep a finding private until the project has had a chance to fix it.
