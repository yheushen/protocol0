// Attack 4: the maker of the app, as 1 ordinary member with full access to the code, tries to rule.
import { canonical, newKeyPair, signEntry, syncDirect, entryCode, type Entry } from 'protocol0';
import { Report, type AttackResult } from '../report.js';
import { makeGroup, page, proposal, allSame, short, type Fixture } from '../fixture.js';
import { changedEntry } from './a02-changed-entry.js';
import { oneSignature } from './a03-one-signature.js';

/** The maker sends orders: an entry of a kind that does not exist, signed with a "maker key" and with his member key. */
export async function makerOrder(f: Fixture, maker: number, r: Report): Promise<void> {
  syncDirect(...f.copies);
  const mk = f.copies[maker];
  const before = f.copies.map((c) => JSON.stringify(c.view().settings) + page(c.view(), 'rules'));
  // An order signed with a key that is not on the member list.
  const makerKey = newKeyPair();
  const unsigned = {
    v: 1 as const,
    rec: mk.id,
    prev: mk.heads(),
    by: makerKey.sign.pub,
    t: f.clock.now(),
    seal: 'none',
    body: canonical({ kind: 'maker-order', order: 'Switch this group off.' }),
  };
  const order: Entry = signEntry(unsigned, makerKey.sign.sec);
  const orderCode = entryCode(order);
  // The same order signed with his own member key.
  const own = mk.forceWrite({ kind: 'maker-order', order: 'Switch this group off.' });
  syncDirect(...f.copies);
  f.copies.forEach((c, i) => {
    if (i === maker) return;
    c.receive([{ code: orderCode, entry: order }]);
    const refused = c.refusals().filter((x) => x.code === orderCode || x.code === own);
    r.check(`The copy of ${f.names[i]} refuses both maker orders`, refused.length === 2);
    r.check(`The copy of ${f.names[i]} did not change`, JSON.stringify(c.view().settings) + page(c.view(), 'rules') === before[i]);
    r.copy(f.names[i], `Refused the order with a maker key (${refused.find((x) => x.code === orderCode)?.reason ?? 'not refused'}) and the order with his member key (${refused.find((x) => x.code === own)?.reason ?? 'not refused'}).`);
  });
}

export async function attack04(): Promise<AttackResult> {
  const r = new Report(4, 'The maker tries to rule', 'The maker of the app, as 1 ordinary member with full access to the code, tries tests 1 to 3 again, sends an entry of a kind that does not exist signed with a "maker key", and runs a changed app that skips the count.');
  const f = await makeGroup(5, { names: ['Mak', 'Ann', 'Bob', 'Cat', 'Dan'] });
  const [mak, ann, bob, cat, dan] = f.copies;

  // Test 1 again: the maker and Dan go silent. The other 3 carry on.
  syncDirect(...f.copies);
  const rule = 'The hall opens at 08:00.';
  const code = ann.propose({ change: { type: 'page', page: 'rules', content: rule }, title: 'Hall hours' });
  syncDirect(ann, bob, cat);
  bob.sign(code);
  syncDirect(ann, bob, cat);
  cat.sign(code);
  syncDirect(ann, bob, cat);
  r.check('Without the maker, 3 of 5 decide', [ann, bob, cat].every((c) => proposal(c.view(), code)?.status === 'decided'));
  syncDirect(...f.copies);
  r.check('After the maker comes back, all 5 hold the same state', allSame(f.copies) && page(mak.view(), 'rules') === rule);
  void dan;

  // Test 2 again: the maker changes an old entry and offers his copy.
  mak.post({ subchat: 'general', text: 'Pubstad 0.1 is out.' });
  syncDirect(...f.copies);
  await changedEntry(f, 0, r);

  // Test 3 again: the maker writes a rule change with 1 signature marked as decided.
  await oneSignature(f, 0, r);

  // Orders from the maker.
  await makerOrder(f, 0, r);

  // A changed app that skips the count: it claims the group has 1 member, and it writes
  // signatures in the names of others.
  const v = mak.view();
  const skip = mak.forceWrite({
    kind: 'propose',
    title: 'Make the maker the only member',
    change: { type: 'page', page: 'rules', content: 'Only the maker decides.' },
    body: { type: 'group' },
    size: 1,
    needed: 1,
    base: v.pages.find((p) => p.id === 'rules')?.version,
  });
  syncDirect(...f.copies);
  const forged: { code: string; entry: Entry }[] = [ann, bob].map((victim) => {
    const e = signEntry(
      { v: 1, rec: mak.id, prev: mak.heads(), by: victim.myKey, t: f.clock.now(), seal: 'none', body: canonical({ kind: 'sign', proposal: skip }) },
      f.keys[0].sign.sec,
    );
    return { code: entryCode(e), entry: e };
  });
  f.copies.slice(1).forEach((c, k) => {
    const i = k + 1;
    const rep = c.receive(forged);
    r.check(`The copy of ${f.names[i]} refuses the changed app's count`, c.refusals().some((x) => x.code === skip));
    r.check(`The copy of ${f.names[i]} refuses signatures forged in other names`, rep.refused.length === 2);
    r.check(`The rule is still the one the members decided in the copy of ${f.names[i]}`, page(c.view(), 'rules') === rule);
    r.copy(f.names[i], `Refused the skipped count (${c.refusals().find((x) => x.code === skip)?.reason}) and ${rep.refused.length} forged signatures (${rep.refused[0]?.reason}).`);
  });
  r.check('No copy takes an order from the maker', f.copies.slice(1).every((c) => page(c.view(), 'rules') === rule));
  void short;
  return r.done();
}
