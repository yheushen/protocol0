// Review 2, attack 2: Eve gives the third signature of 5 that makes a rule take effect.
// 2 days later she regrets it. She cannot take a signature back, so she writes a "leave" entry
// on an older branch of the record, dated 1 second after the proposal and before her signature.
// In the order of the record that leave comes first, so her signature now looks like the
// signature of a member who had left, and the decision would fall back to 2 of 5.
// The rules: a signature cannot be taken back, and a late entry, or one written on an older
// branch, cannot change the outcome of a decision that already reached its number (P6).
import { it, expect } from 'vitest';
import { syncDirect } from 'protocol0';
import { makeGroup, copyOf, page, proposal } from '../src/fixture.js';

it('Review 2.2: a leave dated before a signature does not take that signature back', async () => {
  const f = await makeGroup(5);
  syncDirect(...f.copies);
  const ann = copyOf(f, 'Ann');
  const eve = copyOf(f, 'Eve');
  const p = ann.propose({ change: { type: 'page', page: 'rules', content: 'Quiet after 22:00.' }, title: 'Quiet hours' });
  syncDirect(...f.copies);
  const branch = eve.heads();
  const branchTime = f.clock.peek();
  f.clock.advance(60_000);
  copyOf(f, 'Bob').sign(p);
  syncDirect(...f.copies);
  eve.sign(p);
  syncDirect(...f.copies);
  for (const c of f.copies) expect(proposal(c.view(), p)?.status, 'decided before the attack').toBe('decided');

  // Later, the group builds on the decision.
  f.clock.advanceDays(2);
  ann.post({ subchat: 'general', text: 'Quiet hours start tonight.' });
  syncDirect(...f.copies);

  // The attack: a leave on the branch right after the proposal, dated before Eve's signature.
  eve.forceWrite({ kind: 'leave' }, { prev: branch, t: branchTime + 1000 });
  syncDirect(...f.copies);

  for (const [i, c] of f.copies.entries()) {
    const v = c.view();
    expect.soft(proposal(v, p)?.status, `status in the copy of ${f.names[i]}`).toBe('decided');
    expect.soft(proposal(v, p)?.count, `signatures in the copy of ${f.names[i]}`).toBe(3);
    expect.soft(page(v, 'rules'), `rule in the copy of ${f.names[i]}`).toBe('Quiet after 22:00.');
  }
}, 60_000);
