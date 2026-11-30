// Attack 7: 1 member signs 2 different versions of the same proposal on 2 branches.
import { syncDirect } from 'protocol0';
import { Report, type AttackResult } from '../report.js';
import { makeGroup, proposal, idOf, allSame, short } from '../fixture.js';

export async function attack07(): Promise<AttackResult> {
  const r = new Report(7, '2 versions signed', '1 member signs 2 different versions of the same proposal on 2 branches of the record. The branches merge.');
  const f = await makeGroup(5);
  const [ann, bob, cat] = f.copies;
  const a = ann.propose({ change: { type: 'page', page: 'rules', content: 'Quiet hours start at 22:00.' }, title: 'Quiet hours at 22:00' });
  const b = bob.propose({ change: { type: 'page', page: 'rules', content: 'Quiet hours start at 23:00.' }, title: 'Quiet hours at 23:00' });
  syncDirect(...f.copies);
  const fork = cat.heads();
  const sigA = cat.sign(a);
  const sigB = cat.forceWrite({ kind: 'sign', proposal: b }, { prev: fork });
  syncDirect(...f.copies);
  const catId = idOf(f, 'Cat');
  f.copies.forEach((c, i) => {
    const v = c.view();
    const codes = new Set(v.entries.map((e) => e.code));
    r.check(`The copy of ${f.names[i]} keeps both entries`, codes.has(sigA) && codes.has(sigB));
    const proof = v.proofs.find((p) => p.member === catId);
    r.check(`The copy of ${f.names[i]} lists both entries as proof against Cat`, !!proof && proof.entries.includes(sigA) && proof.entries.includes(sigB));
    const inA = proposal(v, a)?.signers.includes(catId) ?? false;
    const inB = proposal(v, b)?.signers.includes(catId) ?? false;
    r.check(`The copy of ${f.names[i]} counts Cat once at most`, !(inA && inB));
    r.copy(f.names[i], `Kept both entries ${short(sigA)} and ${short(sigB)}, listed them as proof against Cat, and counted Cat ${inA || inB ? 'once' : 'not at all'}.`);
  });
  r.check('All copies agree after the merge', allSame(f.copies));
  return r.done();
}
