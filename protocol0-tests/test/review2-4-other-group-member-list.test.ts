// Review 2, attack 4: a community of 2 groups. Group A has 4 members (Ann, Bob, Cat, Dan).
// Group B has 1 member, Eve. With the normal app, Eve writes 2 proposals heard by group B, where
// she alone is more than half: (a) remove Ann, a member of group A; (b) add a new key of Eve's to
// Bob, a member of group A, so that Eve can sign as Bob in group A.
// The rules: a change to the member list counts only when more than half of the deciding body
// signed (P4); a group admits members only to itself and has signed when more than half of its own
// members signed (P9); a new key joins a member's list only by an entry that an older key of that
// member signed, or by a decision of the group on its member list (P2, P14).
import { it, expect } from 'vitest';
import { syncDirect, newKeyPair, publicOf } from 'protocol0';
import { makeGroup, copyOf, idOf, proposal } from '../src/fixture.js';

it("Review 2.4: a group of 1 cannot remove another group's member or give itself their key", async () => {
  const f = await makeGroup(5, {
    groups: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }],
    groupOf: (i) => (i < 4 ? 'a' : 'b'),
  });
  syncDirect(...f.copies);
  const eve = copyOf(f, 'Eve');
  const annId = idOf(f, 'Ann');
  const bobId = idOf(f, 'Bob');
  expect(eve.view().members.find((m) => m.id === idOf(f, 'Eve'))?.group).toBe('b');

  const wrote: string[] = [];
  try {
    wrote.push(eve.propose({ change: { type: 'member.remove', member: annId }, title: 'Remove Ann', body: { type: 'group', id: 'b' } }));
  } catch {
    // an honest app refused to write it: the checks below show the result
  }
  syncDirect(...f.copies);
  const stolen = newKeyPair();
  try {
    wrote.push(eve.propose({ change: { type: 'member.key', member: bobId, key: publicOf(stolen) }, title: 'A new key for Bob', body: { type: 'group', id: 'b' } }));
  } catch {
    // an honest app refused to write it
  }
  syncDirect(...f.copies);

  for (const [i, c] of f.copies.entries()) {
    const v = c.view();
    expect.soft(v.members.find((m) => m.id === annId)?.status, `Ann in the copy of ${f.names[i]}`).toBe('member');
    expect.soft(v.members.find((m) => m.id === bobId)?.keys, `Bob's keys in the copy of ${f.names[i]}`).not.toContain(stolen.sign.pub);
    for (const w of wrote) expect.soft(proposal(v, w)?.status, `Eve's proposal in the copy of ${f.names[i]}`).not.toBe('decided');
  }
}, 60_000);
