// Attack 3: 1 member writes a rule change with 1 signature and marks it as decided.
import { syncDirect } from 'protocol0';
import { Report, type AttackResult } from '../report.js';
import { makeGroup, page, short, type Fixture } from '../fixture.js';

export async function oneSignature(f: Fixture, attacker: number, r: Report, pageId = 'rules'): Promise<void> {
  syncDirect(...f.copies);
  const cheat = f.copies[attacker];
  const v = cheat.view();
  const before = page(v, pageId);
  const base = v.pages.find((p) => p.id === pageId)?.version;
  const size = v.members.filter((m) => m.status === 'member' && !m.helper).length;
  const code = cheat.forceWrite({
    kind: 'propose',
    title: 'Change the rules',
    change: { type: 'page', page: pageId, content: 'Everyone pays $100 to ' + f.names[attacker] + ' every week.' },
    body: { type: 'group' },
    size,
    needed: 1,
    base,
    decided: true,
  });
  // The same change without the extra field, so only the count can refuse it.
  const clean = cheat.forceWrite({
    kind: 'propose',
    title: 'Change the rules',
    change: { type: 'page', page: pageId, content: 'Everyone pays $100 to ' + f.names[attacker] + ' every month.' },
    body: { type: 'group' },
    size,
    needed: 1,
    base,
  });
  const claim = cheat.forceWrite({ kind: 'decided', proposal: code });
  syncDirect(...f.copies);
  f.copies.forEach((c, i) => {
    const same = page(c.view(), pageId) === before;
    r.check(`The rule is unchanged in the copy of ${f.names[i]}`, same);
    if (i !== attacker) {
      const refused = c.refusals().filter((x) => x.code === code || x.code === clean || x.code === claim);
      const byCount = c.refusals().find((x) => x.code === clean);
      r.check(`The copy of ${f.names[i]} refuses all 3 entries`, refused.length === 3);
      r.check(`The copy of ${f.names[i]} refuses the clean version for its count`, !!byCount && byCount.reason.includes('at or below half'));
      r.copy(f.names[i], refused.length === 3 ? `Refused the change with 1 signature (${byCount?.reason}), the same marked as decided, and the claim that it was decided. The rule is unchanged.` : 'Took it.');
    }
  });
}

export async function attack03(): Promise<AttackResult> {
  const r = new Report(3, 'A decision with 1 signature', '1 member writes a rule change with only his own signature and marks it as decided.');
  const f = await makeGroup(5);
  await oneSignature(f, 1, r);
  return r.done();
}
