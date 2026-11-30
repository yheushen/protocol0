// Review 2, attack 3: the group removes Eve. A proposal of Ann is still open with 2 of the 3
// signatures it needs (Ann and Bob, Bob signed after the removal). 3 days after her removal Eve
// writes a signature on an older branch of the record, dated just after Ann's proposal, so in the
// order of the record it comes before her removal. If copies count it, the proposal reaches 3 of 5
// and takes effect, decided in part by a removed member.
// The rules: after a removal, every copy refuses entries signed with that member's keys (P14);
// a signature of a removed member never counts (P5).
import { it, expect } from 'vitest';
import { syncDirect } from 'protocol0';
import { makeGroup, copyOf, decide, idOf, page, proposal } from '../src/fixture.js';

it('Review 2.3: a removed member cannot sign by dating the signature before the removal', async () => {
  const f = await makeGroup(5);
  syncDirect(...f.copies);
  const ann = copyOf(f, 'Ann');
  const eve = copyOf(f, 'Eve');
  const q = ann.propose({ change: { type: 'page', page: 'rules', content: 'Dogs welcome in the hall.' }, title: 'Dogs' });
  syncDirect(...f.copies);
  const branch = eve.heads();
  const branchTime = f.clock.peek();
  f.clock.advance(60_000);

  const rm = decide(f, 'Bob', ['Cat', 'Dan'], { type: 'member.remove', member: idOf(f, 'Eve') }, 'Remove Eve');
  expect(proposal(ann.view(), rm)?.status, 'Eve is removed').toBe('decided');
  copyOf(f, 'Bob').sign(q);
  syncDirect(...f.copies);
  expect(proposal(ann.view(), q)?.status, 'still open with 2 of 3').toBe('open');

  // The attack, 3 days later: a signature on the old branch, dated before the removal.
  f.clock.advanceDays(3);
  const late = eve.forceWrite({ kind: 'sign', proposal: q }, { prev: branch, t: branchTime + 1000 });
  syncDirect(...f.copies);

  for (const [i, c] of f.copies.entries()) {
    if (f.names[i] === 'Eve') continue;
    const v = c.view();
    expect.soft(proposal(v, q)?.status, `status in the copy of ${f.names[i]}`).toBe('open');
    expect.soft(proposal(v, q)?.count, `signatures in the copy of ${f.names[i]}`).toBe(2);
    expect.soft(page(v, 'rules'), `rule in the copy of ${f.names[i]}`).toBe('');
    expect.soft(v.entries.find((e) => e.code === late)?.accepted, `Eve's late signature accepted in the copy of ${f.names[i]}`).toBe(false);
  }
}, 60_000);
