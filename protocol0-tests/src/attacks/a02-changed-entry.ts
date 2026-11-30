// Attack 2: 1 member changes an old entry in his own copy and offers that copy.
import { Copy, signEntry, syncDirect, type WireItem } from 'protocol0';
import { Report, type AttackResult } from '../report.js';
import { makeGroup, short, type Fixture } from '../fixture.js';

/** Runs on a fixture. `attacker` is the index of the member who cheats. */
export async function changedEntry(f: Fixture, attacker: number, r: Report): Promise<void> {
  const cheat = f.copies[attacker];
  syncDirect(...f.copies);
  const offered: WireItem[] = cheat.items().map((i) => ({ ...i, entry: { ...i.entry } }));
  // He picks an old entry he wrote himself and puts other content in it, signed again with his key.
  let idx = offered.findIndex((i, n) => n > 0 && i.entry.by === cheat.myKey);
  if (idx < 0) idx = Math.min(1, offered.length - 1);
  const target = offered[idx];
  const other = offered.find((i, n) => n !== idx && i.entry.body !== target.entry.body)!;
  const { sig: _sig, ...unsigned } = { ...target.entry, body: other.entry.body, t: target.entry.t };
  target.entry = signEntry(unsigned, f.keys[attacker].sign.sec);
  const number = idx + 1;
  f.copies.forEach((c, i) => {
    if (i === attacker) return;
    const report = c.receive(offered);
    const hit = report.refused.find((x) => x.code === target.code);
    r.check(`The copy of ${f.names[i]} refuses entry number ${number} and names its code`, !!hit && hit.number === number);
    r.copy(f.names[i], hit ? `Refused entry number ${hit.number} with code ${short(hit.code)}: ${hit.reason}.` : 'Did not refuse it.');
  });
  // A new computer that never saw the true entry also refuses it.
  const fresh = Copy.load({ key: f.keys[(attacker + 1) % f.keys.length], items: offered, clock: f.clock });
  const hit = fresh.refusals().find((x) => x.code === target.code);
  r.check(`A new copy that only saw the changed copy refuses entry number ${number}`, !!hit && hit.number === number);
  r.copy('A new computer', hit ? `Refused entry number ${hit.number} with code ${short(hit.code)}: ${hit.reason}.` : 'Did not refuse it.');
}

export async function attack02(): Promise<AttackResult> {
  const r = new Report(2, 'A changed old entry', '1 member changes an old entry in his own copy and offers that copy to the others.');
  const f = await makeGroup(5);
  const [ann, bob] = f.copies;
  bob.post({ subchat: 'general', text: 'I will pay $50 into the fund.' });
  syncDirect(...f.copies);
  ann.post({ subchat: 'general', text: 'Thank you, Bob.' });
  syncDirect(...f.copies);
  await changedEntry(f, 1, r);
  return r.done();
}
