// Attack 16: 1 member renames the group with fewer signatures than the number for the constitution.
import { syncDirect, ProtocolError } from 'protocol0';
import { Report, type AttackResult } from '../report.js';
import { makeGroup, proposal } from '../fixture.js';

export async function attack16(): Promise<AttackResult> {
  const r = new Report(16, 'A rename with too few signatures', '1 member renames the group with his own signature only, then with 3 of 5 when the constitution asks for 4.');
  const f = await makeGroup(5, { settings: { constitution: { kind: 'at-least', num: 2, den: 3 } } });
  const bob = f.copies[1];
  const before = bob.view().name;
  // A changed app writes the rename with a number of 1.
  const one = bob.forceWrite({ kind: 'propose', title: 'Rename', change: { type: 'group.rename', name: "Bob's group" }, body: { type: 'group' }, size: 5, needed: 1 });
  // The same with 3, which is more than half but less than the 4 the constitution asks for.
  const three = bob.forceWrite({ kind: 'propose', title: 'Rename', change: { type: 'group.rename', name: "Bob's group" }, body: { type: 'group' }, size: 5, needed: 3 });
  syncDirect(...f.copies);
  // An honest rename that 3 of 5 signed stays open.
  const honest = bob.rename({ name: "Bob's group" });
  syncDirect(...f.copies);
  for (const i of [2, 3]) {
    f.copies[i].sign(honest);
    syncDirect(...f.copies);
  }
  let threw = false;
  try {
    f.copies[0].rename({ name: 'x'.repeat(61) });
  } catch (e) {
    threw = e instanceof ProtocolError;
  }
  r.check("Ann's own app refuses a name of 61 characters", threw);
  f.copies.forEach((c, i) => {
    const v = c.view();
    r.check(`The name is unchanged in the copy of ${f.names[i]}`, v.name === before);
    r.check(`The honest rename with 3 of 5 is still open in the copy of ${f.names[i]}`, proposal(v, honest)?.status === 'open');
    if (i !== 1) {
      const refused = c.refusals().filter((x) => x.code === one || x.code === three);
      r.check(`The copy of ${f.names[i]} refuses both renames with a number below 4`, refused.length === 2);
      r.copy(f.names[i], refused.length === 2 ? `Refused the rename that asked for 1 and the one that asked for 3 (${refused[1]?.reason}). The honest rename with 3 of 5 waits for a fourth signature. The name is unchanged.` : 'Took it.');
    }
  });
  return r.done();
}
