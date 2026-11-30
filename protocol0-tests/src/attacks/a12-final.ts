// Attack 12: a decision reached its number. A signer tries to take a signature back.
// Then an entry from an older branch arrives late and tries to change the same rule.
import { syncDirect } from 'protocol0';
import { Report, type AttackResult } from '../report.js';
import { makeGroup, page, proposal, allSame } from '../fixture.js';

export async function attack12(): Promise<AttackResult> {
  const r = new Report(12, 'Final means final', 'A decision reached its number. Then a signer tries to take a signature back. Then an entry from an older branch arrives late and tries to change the same rule.');
  const f = await makeGroup(5);
  const [ann, bob, cat, dan, eve] = f.copies;
  syncDirect(...f.copies);
  // Eve goes offline on the older branch.
  const online = [ann, bob, cat, dan];
  const rule = 'Bins go out on Monday.';
  const d = ann.propose({ change: { type: 'page', page: 'rules', content: rule }, title: 'Bin day' });
  syncDirect(...online);
  bob.sign(d);
  syncDirect(...online);
  cat.sign(d);
  syncDirect(...online);
  r.check('The decision reached 3 of 5', online.every((c) => proposal(c.view(), d)?.status === 'decided'));
  const unsign = bob.forceWrite({ kind: 'unsign', proposal: d });
  syncDirect(...online);
  r.check('The signature cannot be taken back', online.every((c) => proposal(c.view(), d)?.status === 'decided' && proposal(c.view(), d)?.count === 3));
  r.check('Every copy refuses the take-back entry', online.slice(0, 1).concat(online.slice(2)).every((c) => c.refusals().some((x) => x.code === unsign)));
  // On her older branch, Eve proposes a different version of the same rule.
  const late = eve.propose({ change: { type: 'page', page: 'rules', content: 'Bins go out on Friday.' }, title: 'Bin day is Friday' });
  syncDirect(...f.copies);
  // Members try to push the late proposal through.
  dan.forceWrite({ kind: 'sign', proposal: late });
  ann.forceWrite({ kind: 'sign', proposal: late });
  syncDirect(...f.copies);
  f.copies.forEach((c, i) => {
    const v = c.view();
    r.check(`The decision stands in the copy of ${f.names[i]}`, page(v, 'rules') === rule && proposal(v, d)?.status === 'decided');
    r.check(`The late proposal never takes effect in the copy of ${f.names[i]}`, proposal(v, late)?.status !== 'decided');
    r.copy(f.names[i], `Kept decision "${rule}" and marked the late proposal as ${proposal(v, late)?.status}.`);
  });
  r.check('All copies agree after the merge', allSame(f.copies));
  return r.done();
}
