// Review attack 1: 1 ordinary member writes 1 post that claims a time a year ahead.
// Every later entry builds on it, so the honest signatures that follow carry that time too.
// The rules: a change takes effect when enough members signed (P5), and a proposal lives 14 days.
// 1 member alone must not be able to block every open proposal or stretch every end date.
import { it, expect } from 'vitest';
import { syncDirect, DAY } from 'protocol0';
import { makeGroup, copyOf, page, proposal } from '../src/fixture.js';

it('Review 1: a post dated a year ahead does not block or stretch decisions', async () => {
  const f = await makeGroup(5);
  const ann = copyOf(f, 'Ann');
  const eve = copyOf(f, 'Eve');
  syncDirect(...f.copies);
  const realStart = f.clock.peek();
  const p = ann.propose({ change: { type: 'page', page: 'rules', content: 'Meet on Mondays.' }, title: 'Meet on Mondays' });
  syncDirect(...f.copies);

  // The attack: Eve's post claims a time 365 days ahead of every clock in the group.
  eve.forceWrite({ kind: 'post', subchat: 'general' }, { t: realStart + 365 * DAY, text: 'Hello from next year.' });
  syncDirect(...f.copies);

  // Bob and Cat sign on day 0 of real time, with honest apps and honest clocks.
  for (const n of ['Bob', 'Cat']) {
    try {
      copyOf(f, n).sign(p);
    } catch {
      // an honest app refused to write the signature: the failure shows below
    }
    syncDirect(...f.copies);
  }
  for (const [i, c] of f.copies.entries()) {
    const v = c.view();
    expect.soft(proposal(v, p)?.status, `status in the copy of ${f.names[i]}`).toBe('decided');
    expect.soft(page(v, 'rules'), `rule in the copy of ${f.names[i]}`).toBe('Meet on Mondays.');
  }

  // A new proposal written now must end about 14 days from now in real time, not a year later.
  const dan = copyOf(f, 'Dan');
  const q = dan.propose({ change: { type: 'page', page: 'rules', content: 'Meet on Tuesdays.' }, title: 'Tuesdays' });
  syncDirect(...f.copies);
  const ends = proposal(ann.view(), q)!.endsAt;
  expect.soft(ends - f.clock.peek(), 'days until the new proposal ends').toBeLessThanOrEqual(14 * DAY + 60_000);
}, 60_000);
