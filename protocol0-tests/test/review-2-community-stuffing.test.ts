// Review attack 2: in a community of 2 groups, group X decides by its own majority to add 6
// people of its choice to group Y. They would then be a majority of Y, so X could sign for Y.
// The rules: a change to the member list counts only when more than half of the deciding body
// signed (P4), and a group has signed a community decision when more than half of its own
// members signed (P9). Group X is not the deciding body of group Y's member list.
import { it, expect } from 'vitest';
import { syncDirect, newKeyPair, publicOf } from 'protocol0';
import { makeGroup, copyOf } from '../src/fixture.js';

it("Review 2: group X cannot add members to group Y by X's own decision", async () => {
  const f = await makeGroup(10, {
    groups: [{ id: 'x', name: 'X' }, { id: 'y', name: 'Y' }],
    groupOf: (i) => (i < 5 ? 'x' : 'y'),
  });
  syncDirect(...f.copies);
  const ann = copyOf(f, 'Ann');
  const v0 = ann.view();
  expect(v0.members.filter((m) => m.group === 'y').length).toBe(5);
  const puppets = Array.from({ length: 6 }, (_, i) => ({ name: 'Puppet' + i, key: publicOf(newKeyPair()), group: 'y' }));
  const change = { type: 'member.add' as const, people: puppets };
  let code: string;
  try {
    code = ann.propose({ change, title: 'Add 6 people to Y', body: { type: 'group', id: 'x' } });
  } catch {
    // Ann's own app refused it. A changed app writes it anyway.
    code = ann.forceWrite({ kind: 'propose', title: 'Add 6 people to Y', change, body: { type: 'group', id: 'x' }, size: 5, needed: 3 });
  }
  syncDirect(...f.copies);
  for (const n of ['Bob', 'Cat']) {
    try {
      copyOf(f, n).sign(code);
    } catch {
      copyOf(f, n).forceWrite({ kind: 'sign', proposal: code });
    }
    syncDirect(...f.copies);
  }
  for (const [i, c] of f.copies.entries()) {
    const v = c.view();
    const inY = v.members.filter((m) => m.group === 'y' && m.status === 'member');
    expect.soft(inY.length, `members of Y in the copy of ${f.names[i]}`).toBe(5);
    expect.soft(v.members.some((m) => m.name.startsWith('Puppet')), `a puppet is a member in the copy of ${f.names[i]}`).toBe(false);
  }
}, 60_000);
