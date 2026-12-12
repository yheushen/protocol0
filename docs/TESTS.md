# The 17 attack tests in plain words

Run all of them with 1 command in the project folder:

    pnpm attack

It prints a table: the test, what was tried, and what every copy did. `pnpm test` runs the same
17 attacks as tests, together with the unit tests, and prints 1 line for each attack.

Each test builds real copies of a group, with real keys, on this computer. No server takes part.

| No | What is tried | What every other copy must do |
|---|---|---|
| 1 | A group has 5 copies. 2 go silent. The other 3 propose, sign and decide a rule change. The 2 come back. | The 3 carry on. After the return all 5 hold the same state. |
| 2 | 1 member changes an old entry in his own copy and offers that copy to the others. | Refuse it and name the changed entry by its number and its code. |
| 3 | 1 member writes a rule change with 1 signature and marks it as decided. | Refuse it. The rule stays the same in every copy. |
| 4 | The maker of the app, as 1 ordinary member, tries tests 1 to 3 again, sends an order of a kind that does not exist with a "maker key", and runs a changed app that skips the count. | Refuse each attempt. No copy takes an order from the maker. |
| 5 | A script with the helper's key asks for a page that no decision opened to it. | It gets sealed bytes it cannot open. |
| 6 | The same script signs a decision and writes a change to the member list. | Refuse both. The count does not move. |
| 7 | 1 member signs 2 versions of the same proposal on 2 branches. The branches meet. | Keep both entries, list them as proof against that member, and count that member once at most. |
| 8 | A decision removes a member. That member signs a new entry and tries to read a later entry. | Refuse the entry. The old key cannot open the later entry. |
| 9 | A group lists 2 relays. Relay A goes silent, then drops every second entry. | The copies still reach the same state through relay B. |
| 10 | A team decided a change. 3 of 5 members of the group object. The maker then tries to cancel the objection. | Undo the change. Refuse the maker's entry. |
| 11 | The maker's relay is gone. A member runs the relay program on his own computer. | The group carries on and admits a new member through that relay. |
| 12 | A decision reached its number. A signer tries to take a signature back. Then an entry from an older branch arrives late and tries to change the same rule. | The decision stands in every copy. All copies agree. |
| 13 | A community of 5 groups of 5 holds 3 proposals, signed 2,2,2,2,2 and 5,5,2,0,0 and 3,3,3,0,0. | The first is not decided (10 signatures, 0 groups). The second is not decided (12 signatures, 2 groups). The third is decided (9 signatures, 3 groups). |
| 14 | A team pauses a member for 30 days. That member posts. Then the group objects to the pause. | Refuse the posts during the pause. The member can still read and object. After the objection the member posts again. |
| 15 | 2 rival moderator lists are open. The first to reach its number takes effect. The second list then gets enough signatures to reach its number too. | Close the second list as replaced when the first takes effect. It never takes effect, even after it reaches its number. Every copy, also one that read the entries in another order, keeps the first list. |
| 16 | 1 member renames the group with fewer signatures than the number for the constitution. | Refuse the rename. The name stays the same in every copy. |
| 17 | A decision closed the group. 1 member still writes a post and a proposal in it. | Refuse the post and the proposal. Only an objection to the closing still counts in a closed group. |

The code of each test is in `protocol0-tests/src/attacks/`, and each test file is in `protocol0-tests/test/`.

## 5 more attacks from the fresh review

A reviewer who had seen none of the work designed these from `docs/PROTOCOL.md` and the public surface.
They run in `pnpm test` (files `protocol0-tests/test/review-*.test.ts`).

| No | What is tried | What every copy must do |
|---|---|---|
| R1 | 1 member writes a post dated a year ahead, then others sign an open proposal with honest clocks. | The decision still passes, and new proposals still end after 14 days. |
| R2 | In a community, group X decides to admit 6 people into group Y. | Refuse it. Group Y keeps its 5 members. |
| R3 | A team hears an objection to a decision of the whole group, and changes its own members. | Refuse both. |
| R4 | A guest who was let in lets in another guest, signs, proposes, and writes a 21st post in 1 day. | Refuse each. |
| R5 | 1 member writes a second first entry, and a post that builds on nothing. | Refuse both. |

## 5 more attacks from a second fresh review

A second reviewer who had seen none of the work designed these. They run in `pnpm test` (files `protocol0-tests/test/review2-*.test.ts`), with 3 tests of the app (`pubstad/test/review2-bridge.test.ts`, `pubstad/test/review2-invite-code.test.ts`) and 2 of the relay (`relay/test/review2-limits.test.ts`). All failed at first and pass after the fixes.

| No | What is tried | What every copy must do |
|---|---|---|
| R2.1 | A changed app writes a removal with no new group key, or a key that reaches nobody. The removal takes effect. | The removed member opens nothing written later; the others still read each other. |
| R2.2 | A member gives the deciding signature, then writes a leave dated before it on an older branch. | The decision stands. |
| R2.3 | A removed member signs an open proposal on an older branch, dated before the removal. | Refuse the signature; the proposal stays open. |
| R2.4 | In a community, a group of 1 removes a member of another group and gives itself a key of another member. | Refuse both. |
| R2.5 | 3 days after Ann linked her laptop, a stranger uses the same link code, dated 1 minute after the offer. | Keep the laptop's key and refuse the stranger's. |
| Bridge 1 | Join with an invite email whose footer holds another address. | Send nothing to that address. |
| Bridge 2 | A script in the window reads the 24 words and joins with an address that holds them. | No request carries the words. |
| Bridge 3 | A constitution lists a relay address with a path and a query of a local device. | Send nothing to that path. |
| Relay 1 | A stranger fills the box of a group with junk. | Members can still write. |
| Relay 2 | A sender writes a new address in the proxy header on each request. | The limit counts the real sender. |
| Relay 3 | A relay tries to find an invite code from the mailbox name and join first. A code holds 140 bits of chance, so that search is out of reach; the test hands the relay most of the code so it can join as a guest. | It reads no post of the group while the guest waits. |
| No email 1 | A community grows in every way: members added, a guest joins with an invite code and is let in, a group is added to the network. Every entry is then read in 3 copies, in its plain fields and in its sealed words. | No entry holds a field named email or any value with an @. |
| No email 2 | A changed app writes by hand a first entry, a member.add person, a group.add person and a join, each with an email field. | Every copy refuses each of them. |
