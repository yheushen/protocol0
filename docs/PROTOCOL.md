The text of this specification is under CC BY 4.0 (see [docs/LICENSE-TEXT.md](LICENSE-TEXT.md)), and the code of protocol0 is under Apache 2.0.

# protocol0 in plain words

protocol0 is a set of rules for a group that trusts no server. This file states the 18 rules,
then how protocol0 carries them out, then the limits. The rules are code in the folder `protocol0`.

## Part 1. The 18 rules

**P1. The record.** A group is a record. A record is a set of entries. Each entry names the
entries that came before it by their codes. A code is a fingerprint (a hash) of the entry, so a
changed entry no longer matches its code. Each entry is signed by the key that wrote it. A copy
takes an entry only after it has checked it against these rules by itself. 2 copies that hold the
same entries reach the same state, in whatever order the entries arrived.

**P2. Keys.** A member is a name and a list of keys. Each computer and each approved app
of the member has its own key. A new key joins the list by an entry that an older key of the same
member signed. A member counts once in any count, however many of its keys sign. A key is made on
its computer and never leaves it.

**P3. No special member.** No entry gives a member a power that other members lack. The person who
started the group is an ordinary member. The only powers beyond 1 signature are the 3 team powers of
P8, and only a decision of the group gives them to a team.

**P4. The fixed rule.** A change to the member list, the constitution, a rule or a page counts only
when more than half of the members of the deciding body signed it. A constitution can ask for more
and never for less. Every copy refuses an entry that sets a number at or below half.

**P5. A decision.** A proposal names what changes, the exact new content, the deciding body, the
number it needs and its end date. The body and its size are fixed when the proposal is written. A
signature names the code of the proposal. When enough different members of that body have signed,
the change takes effect in every copy at that entry. A signature of a guest, a helper, a removed
member or a stranger never counts. A proposal that has not reached its number by its end date is
closed. A proposal lives 14 days unless the constitution says otherwise.

**P6. Final means final.** A signature cannot be taken back. A decision that took effect is undone
only by an objection (P7) or a new decision. A late entry, or one written on an older branch of the
record, cannot change the outcome of a decision that already reached its number. If 1 member signs 2
different versions of the same proposal, every copy keeps both entries, lists them as proof against
that member, and counts that member once at most.

**P7. An objection.** Any member can object to a proposal or a decision. An objection is a proposal
to stop it or undo it. The group hears it; for a decision of a team, the group that the team belongs
to hears it. It needs the number that this kind of change needs in the hearing body. When it reaches
that number, every copy stops the proposal or undoes its effect. A guest objects through a member,
who writes the objection in the guest's name.

**P8. Teams.** A team is a body inside a group. A decision of the group makes it and names its
members, its pages and its powers. A team decides by more than half of its own members. Only the
group changes who is in a team. A change to who is in a team names the member list it changes, so 2 rival
lists cannot both take effect. A team can hold a team, 2 levels deep. The group can give a team 3
powers: keep named pages, hide a post, and pause a member's posting for up to 30 days. Every member
of the group can read the decisions and pages of a team. Only members of the team can read its talk.

**P9. A community.** 1 record can hold several groups as a community. A community decision takes
effect when more than half of the groups have signed. A group has signed when more than half of its
own members have signed. A community decision admits a new group.

**P10. Talk.** Posts live in sub chats. A post is 1 entry signed by its writer and needs no other
signature. A post can answer another post. Any member can open a sub chat when the constitution
allows it. The live chat and the threads are 2 views of the same posts. A decision of the group, or
of a team with the power, hides a post: every copy deletes the words of the post and keeps its code
and the decision. A paused member cannot post until the end date, and can still read, sign and object.

**P11. Keep.** A page has a name, a keeper and versions. The keeper is the group or a team. A new
version takes effect only by a decision of its keeper. The constitution is page 1 and the rule book
is page 2. A page is text with simple tables.

**P12. The constitution.** It holds the number for a rule or page change, for a change of the
constitution, for a change of the member list and for hiding a post; who may open a sub chat; the
lifetime of a proposal; the rules for guests; the relay addresses; the version of protocol0 with its
code; and the pages opened to the helper. A new group picks "more than half", "2 of every 3" or
"everyone". The number for a change of the constitution also renames the group.

**P13. Guests and joining.** A member writes an invite that holds only the public half of a one-time
code. The code travels outside the app, for example by email. The newcomer's app proves the code and
becomes a guest. The member who invited stays named in the record. A guest reads what the group
leaves open to guests. A guest posts after 1 member lets the guest in, and writes at most 20 posts a
day. A guest never signs. A guest becomes a member by a decision on the member list. A group of 1
member admits its second member with 1 signature, because 1 of 1 is more than half.

**P14. Leaving and removal.** A member can leave and keep the full copy. A decision on the member
list removes a member. After that, every copy refuses entries signed with that member's keys, and
those keys cannot open anything written later. A member who lost every key gets a new key by a
decision on the member list. A decision at the number for the constitution closes the group. Then
every copy refuses every new entry except an objection to that decision and its signatures, and the
group opens again when that objection reaches its number. Nothing deletes a copy.

**P15. The helper.** A helper is an AI with its own key, marked as a helper on the member list. Its
signature never counts. It reads only the pages that a decision opened to it, because it holds keys
for those pages only. It writes only the kinds of entry on its list of powers. By default those are
answers in its own thread and drafts that count for nothing.

**P16. Sealing.** The content of entries is sealed. A relay, or anyone holding the bytes with no key,
cannot read it. Members hold the group key. The talk of a team is sealed with a team key. The helper
holds page keys only. After a removal the group makes a new key for what is written later.

**P17. Moving between copies.** Copies pass entries through 1 or more relays that the constitution
lists. A relay cannot change an entry without every copy seeing it, and cannot make an entry. A silent
relay is replaced by the next one on the list. Nothing depends on a server of the maker.

**P18. Versions and apps.** The first entry names the version of protocol0 and its code. A group moves
to another version only by a decision at the number for the constitution. From version 0.2 a copy can
run more than 1 version, and it writes in each group by the rules of that group's version. Every app that runs
protocol0 checks every entry of every other app and refuses an entry that breaks a rule, whoever wrote
it. On 1 computer, all protocol0 apps of a user read the records from 1 shared folder, and each app
signs with its own key.

## Part 2. How protocol0 carries out the rules

These are the exact choices in the code. Each line is short on purpose.

### Entries and order
- An entry has: the record id, the codes it builds on, the public key that wrote it, a time, a sealed body, optional sealed words (the text of a post or a page), optional sealed keys for named people, and a signature over all of that.
- The code of an entry is the SHA-256 hash of the whole entry, signature included.
- A copy holds an entry only if its signature is right, its code matches, and every entry it builds on is held. An entry whose time is earlier than an entry it builds on is refused.
- The order of the record: an entry always comes after the entries it builds on. Among the rest, the earlier time comes first, then the smaller code. A new entry never changes the order of the entries already held. Every copy works out the state by reading the entries in this order.
- A copy refuses an entry by giving it no effect and listing it with the reason. Refused entries stay in the copy as evidence.
- A copy holds an entry whose time is more than 10 minutes ahead of its own clock. It does not build on it and does not pass it on until that time comes. So 1 member with a clock set forward cannot freeze decisions or stretch end dates.
- When a copy is offered a whole copy in which an entry no longer matches its code, it refuses that entry and names it by its number in the offered copy and by its code.

### Members and keys
- The first entry names the group, the founding members with their public keys, the constitution, the rule book, the first sub chats and pages, the version of protocol0 and its code.
- The first entry may name other founding members with their public keys. They are ordinary members from the first entry on.
- A member id comes from the member's first key. Every key on a member's list counts as that member.
- A second computer or app joins with a link code: an older key of the member writes a link offer that holds only the public half of the code; the new key proves the code within 10 minutes, once.
- A removed member's keys are refused from the entry where the removal took effect. An entry of a removed member counts only if the removal builds on it, whatever time it claims; a copy reads the record again when a removal takes effect, so an entry dated before the removal on another branch cannot sneak in a signature.
- Leaving takes no signature back. Only an entry that builds on a member's leave counts as written after it, so a leave dated in the past on another branch changes nothing that already happened.
- In a community, a group removes, and gives keys to, only its own members. An objection is heard by the group that made the decision (for a team, the group the team belongs to).
- A link code used by 2 different keys counts for the use that another key built on and the rival use did not; when both or none have such an entry, neither use counts. A copy reads the record again when a code is disputed.

### Decisions
- A proposal names: the change, a title, the deciding body, the body's size and the number needed. A copy refuses a proposal whose size or number does not match the record at that point, or whose number is at or below half.
- The proposal counts as the signature of the member who wrote it.
- The body's members are fixed at the proposal. Only signatures from those members count, each member once, and only from a key that was that member's key and not removed when it signed.
- A signature after the end date does not count. A proposal that ends without its number is closed.
- The change takes effect at the signature that brings the count to the number.
- A change to a page, a rule or the constitution names the version it changes. If another decision changed the same page first, every copy applies the proposal's line changes to the newer version when they touch other lines (a three-way merge of the text, the same on every copy). When they touch the same or neighbouring lines, or for the constitution, the proposal is out of date and never takes effect.
- A change to who is in a team names the team's member list version (the decision that last changed its members). When any decision changes that team's members, every older open proposal on the members of the same team closes as "replaced" at once. It never takes effect, even if it reaches its number later. This is a case of P5 and P8, so protocol0 keeps 18 rules.
- 2 proposals that change the same lines of a page (or the constitution) from the same version are 2 versions of the same proposal. A member who signs both counts for the first one in the record order only, and both entries are listed as proof against that member.
- There is no entry that takes a signature back. Such an entry is refused.
- Numbers: "more than half" of n is the floor of n/2 plus 1. "2 of every 3" is at least two thirds, rounded up. "Everyone" is all n.
- Which number a change needs: member list, helper and new keys use the member list number; pages, rules, teams and sub chats use the rule and page number; the constitution, versions, relays and helper pages use the constitution number; hiding a post and pausing a member by the whole group use the hiding number. A team always needs more than half of its own members.

### Objections
- An objection is a proposal heard by the group, or by the community for a community decision. It needs the number that the objected change needs in that body. Objections are numbered apart from decisions.
- When it takes effect: an open proposal is stopped; a decided change is undone (a page goes back to its version before, a pause ends, a new member is removed, a team is closed). Words of a hidden post stay deleted.

### Teams, community, talk and pages
- A team is made by a group decision that names its members, pages and powers. A team inside a team is allowed, never deeper.
- A team may change only the pages it keeps, hide a post and pause a member for at most 30 days, and only with those powers.
- Renaming (version 0.2): a change "group.rename" names the new name, trimmed, of 1 to 60 characters. It needs the constitution number. When it takes effect every copy shows the new name, and an objection that reaches its number gives back the old name.
- Closing (version 0.2): a change "group.close" needs the constitution number. When it takes effect every copy refuses every new entry of the group except an objection to the closing decision and the signatures on that objection. When that objection reaches its number the group is open again. Every member keeps the full record.
- A community decision counts groups. Each group's members are fixed at the proposal.
- A group admits members only to itself. A new group joins only by a community decision.
- A guest's post is refused if the guest was not let in, or if it would be the 21st post by that guest within 24 hours.
- A paused member's posts are refused until the pause ends or is undone.
- When a post is hidden, every copy deletes its words and keeps its code, its signature and the decision.

### Guests and invites
- An invite holds the public half of a one-time code. The code also opens a small sealed note on the relay with the record id and how to reach it.
- An invite code is the short group name, then 7 groups of 4 letters from an alphabet of 32 (no 0, 1, I or O), joined by '-', for example `floodreliefn-7K2M-9WQX-ABCD-EFGH-JKLM-NPQR-STUV`. Each letter comes from a cryptographic random source with no bias, so a code holds 140 bits of chance. The box of its note is named by the SHA-256 of the code.
- The newcomer's join entry is signed by the newcomer's new key and by the code. A second join with the same code is refused.
- A guest's signature never counts. A guest's proposals are refused.

### Sealing
- Bodies are sealed with the group key with libsodium secretbox. Keys travel to each member sealed to that member's own box key (a libsodium sealed box).
- Team talk is sealed with a team key that only team members receive.
- Each page has its own page key. The helper receives only the keys of pages opened to it.
- A removal proposal carries a new group key for the remaining members. When the removal takes effect, copies seal what they write next with it. If the new key of a removal does not reach every remaining member (or reaches the removed one), the next remaining member who writes first makes a new group key (a "new group key" entry) and shares it, so a changed app cannot leave the removed member able to read. A member never seals with an older group key.
- The words of a post in a sub chat that is not open to guests are sealed with a words key that changes with the group key. Members and let-in guests hold it. A guest who waits holds the group key and the guest key, so the guest sees the group and the sub chats open to guests, and reads no other words and no page until a member lets the guest in.
- Join entries and helper entries are sealed to the group's door key, which members hold.
- After a decision adds a member, opens a page to the helper or makes a team, any member's copy shares the missing keys.

### Moving and versions
- A copy sends its entries to every listed relay and takes theirs. A relay that does not answer is skipped.
- A relay stores opaque entries and gives them back. It holds no key.
- A version move is a constitution change. After it, a copy that runs another version can still read and check but does not write.

## Part 3. The limits

- More than half of the members can decide anything, including a bad thing.
- 1 person can hold 2 memberships with 2 keys, under 2 names or under 1.
- Every member can see who signed what.
- A member can set the clock of a computer back. That touches end dates and the 20 posts a day of a guest.
- Words that someone saw can be kept by a screenshot after a post is hidden.
- In a community of 5 groups of 5, 9 of 25 people can decide.
- What to do about unlawful content is an open question.
- A relay sees how many entries a group writes, when, and which public keys wrote them. It cannot read them.
- A relay may keep the sealed bytes of a post after it was hidden. It cannot read them.
- A member who signs 2 versions of the same proposal on 2 branches and also sets the clock back can move which version that signature counts for. Every copy lists both entries as proof against that member.
- An entry dated in the future waits in each copy until that time, so a copy whose own clock runs fast takes it in sooner than the others; they agree again once every clock passes that time.
- A member who left can still sign, on a branch that does not hold the leave, a proposal written before the leave was known. That is the same as signing before leaving.
- An entry of a removed member that the removal does not build on is refused too, even one written in good faith at the same time on another computer.
- A link code that 2 keys used before anyone else wrote counts for neither; the member makes a new code.
- A relay sees the box names. An invite code holds 140 bits of chance (the short group name, then 7 groups of 4 letters from an alphabet of 32), so guessing it from the box name is out of reach. Anyone who reads the invite itself can still join first as a guest. That guest reads the member list and the sub chats open to guests, and no other words, until a member lets it in.
- Anyone who knows the record id can fill a box on 1 relay with items shaped like entries. A group lists 2 or more relays, and copies move on to the next relay (P17).
- A copy that runs only version 0.1 refuses a rename and a closing as kinds that do not exist, so it shows the old name or an open group until it updates.
- Closing stops new entries in every copy that runs version 0.2. It deletes nothing: every member keeps a full copy of the record.
- The pasted text of an invite is read only for the code and the addresses after it, on its line and on the lines right after it, up to the first empty line. An address placed right after the code in a forged text is still contacted, at its scheme, host and port only.
