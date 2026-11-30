// Review attack 5: 1 member writes a second "first entry" into the same record: it builds on
// nothing and claims time 0, so in the order (earlier time first) it would come before the real
// first entry. It names that member as the only founder.
// The rules (P1, Part 2): the first entry names the group and its founding members; the record id
// is the code of the first entry; no entry gives a member a power the others lack (P3).
import { it, expect } from 'vitest';
import { syncDirect } from 'protocol0';
import { makeGroup, copyOf, allSame } from '../src/fixture.js';

it('Review 5: a second first entry dated at time 0 does not re-found the group', async () => {
  const f = await makeGroup(5);
  syncDirect(...f.copies);
  const ann = copyOf(f, 'Ann');
  const eve = copyOf(f, 'Eve');
  const root = ann.id;
  const before = ann.view();
  const start = JSON.parse(ann.read(root)!) as Record<string, unknown>;
  const eveFounder = (start.founders as { name: string }[]).find((x) => x.name === 'Eve')!;
  const tries: string[] = [];
  for (const t of [0, 1]) {
    try {
      tries.push(eve.forceWrite({ ...start, name: "Eve's group", founders: [eveFounder] }, { prev: [], t }));
    } catch {
      // Eve's own store would not hold it.
    }
  }
  // A plain post that builds on nothing and claims time 0.
  try {
    tries.push(eve.forceWrite({ kind: 'post', subchat: 'general' }, { prev: [], t: 0, text: 'Before the start.' }));
  } catch {
    // not held
  }
  syncDirect(...f.copies);
  for (const [i, c] of f.copies.entries()) {
    const v = c.view();
    const who = f.names[i];
    expect.soft(c.id, `record id, copy of ${who}`).toBe(root);
    expect.soft(v.name, `name, copy of ${who}`).toBe(before.name);
    expect.soft(v.members.filter((m) => m.status === 'member').length, `members, copy of ${who}`).toBe(5);
    if (i !== 4) for (const code of tries) expect.soft(v.entries.find((e) => e.code === code)?.accepted ?? false, `forged entry accepted, copy of ${who}`).toBe(false);
  }
  expect.soft(allSame(f.copies), 'all copies agree').toBe(true);
}, 60_000);
