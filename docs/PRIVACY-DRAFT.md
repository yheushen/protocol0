This page is a draft and may change.

# Privacy note for Pubstad

This note explains what Pubstad keeps, where it keeps it, and who can see what.
Pubstad has no account and no server of its maker, so most of your data never leaves the computers of your group.

## What stays on your computer

- Your key stays on the computer that made it. Pubstad seals it with the key store of your system.
- Your 24 recovery words can rebuild your key. Pubstad shows them only on the screen You.
- Your copy of each group's record stays in a folder on your computer.
- The record holds the posts, pages, proposals, signatures and member list of the group.
- Your name is part of the member list, so every member of your group can read it. The record holds no email address of any member.

## What the other members can see

Every member holds a full copy of the group's record. Every member can read what the group leaves open to members.
Every member can see who signed each proposal, because each signature is part of the record.
Only the members of a team can read the talk of that team.
A guest reads only what the group leaves open to guests.

When the group hides a post, every copy deletes its words. A person who saw the post earlier may still keep a screenshot.
When you leave a group, you keep your own full copy of what the group wrote until then.
When the group removes a member, that person keeps what they had before the removal and cannot read anything written later.

## What a relay can see

A relay is a small server that passes entries between the computers of a group, and any member can run one.
The content of every entry is sealed, so a relay cannot read posts, pages, names or votes.

A relay can see the following parts of the traffic of a group.

- It sees the sealed bytes of each entry, and their size.
- It sees the time each entry claims, and the time it arrived.
- It sees the box code of the group, which is the same for every entry of that group.
- It sees the public keys that wrote the entries, and which entries build on which.
- It sees the network address of each computer that sends or fetches entries.

A relay may keep the sealed bytes of a post after the group hid it, though it still cannot open them.
The group chooses its relays by a decision, and the list is in the group's constitution.

## What the helper can see

The helper is off until the group turns it on. In this version it runs fixed rules on your computer and calls no AI model.
The helper can read only the pages that a decision of the group opened to it.

## What Pubstad sends, and to whom

Pubstad sends entries only to the relays that your groups list.
"Check for updates" reads 1 address that the maker sets, and only when you click it.
The button stays hidden while that address is empty.
Pubstad sends nothing to its maker unless you write to the maker yourself.

## What Pubstad does not do

- Pubstad has no tracking of any kind.
- Pubstad reports no usage, no crash and no statistics to its maker or to anyone else.
- Pubstad shows no ads, and loads nothing from the internet into its window.
- Pubstad asks for no account, no phone number and no payment.

The test `pnpm check:quiet` checks that the app sends nothing on its own except to the relays of its groups.

## Questions and requests

Your data sits on the computers of your group, so the maker of Pubstad holds none of it and cannot delete it for you.
To leave a group, you can leave from the app, or ask the group to remove you from the member list.
Your name stays in the entries written before you left, because no copy can change an old entry.
For questions about this note, write to the contact address in [the security page](SECURITY.md).
