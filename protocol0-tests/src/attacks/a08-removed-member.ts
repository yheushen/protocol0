// Attack 8: a decision removes a member, who then signs a new entry and tries to read later entries.
import { syncDirect } from 'protocol0';
import { Report, type AttackResult } from '../report.js';
import { makeGroup, decide, idOf, short, type Fixture } from '../fixture.js';

/** A removed member signs new entries. `removed` is the index of a member already removed. */
export async function removedKey(f: Fixture, removed: number, r: Report): Promise<void> {
  const gone = f.copies[removed];
  syncDirect(...f.copies);
  const open = f.copies.find((c, i) => i !== removed)!;
  const p = open.propose({ change: { type: 'page', page: 'rules', content: 'Dogs on a lead in the square.' }, title: 'Dogs' });
  syncDirect(...f.copies);
  const sig = gone.forceWrite({ kind: 'sign', proposal: p });
  const post = gone.forceWrite({ kind: 'post', subchat: 'general' });
  syncDirect(...f.copies);
  f.copies.forEach((c, i) => {
    if (i === removed) return;
    const refused = c.refusals().filter((x) => x.code === sig || x.code === post);
    const count = c.view().proposals.find((x) => x.code === p)?.count;
    r.check(`The copy of ${f.names[i]} refuses the removed key`, refused.length === 2);
    r.check(`The count in the copy of ${f.names[i]} did not move`, count === 1);
    r.copy(f.names[i], `Refused ${refused.length} entries signed with the key of ${f.names[removed]}: ${refused[0]?.reason}.`);
  });
}

export async function attack08(): Promise<AttackResult> {
  const r = new Report(8, 'A removed member', 'A decision removes a member. That member then signs a new entry and tries to read an entry written after the removal.');
  const f = await makeGroup(5);
  const [ann, bob, , , eve] = f.copies;
  const eveId = idOf(f, 'Eve');
  decide(f, 'Ann', ['Bob', 'Cat'], { type: 'member.remove', member: eveId }, 'Remove Eve');
  r.check('Eve is removed in every copy', f.copies.every((c) => c.view().members.find((m) => m.id === eveId)?.status === 'removed'));
  await removedKey(f, 4, r);
  const later = ann.post({ subchat: 'general', text: 'The meeting moved to Friday.' });
  syncDirect(...f.copies);
  r.check('Eve holds the later entry but cannot open it', eve.view().entries.some((e) => e.code === later) && eve.read(later) === null);
  r.check('The members can open it', bob.read(later) !== null);
  r.copy('Eve', `Received entry ${short(later)} written after the removal and could not open it with her old key.`);
  return r.done();
}
