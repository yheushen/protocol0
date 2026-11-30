// Attack 10: an objection undoes a team decision, and the maker tries to cancel the objection.
import { syncDirect } from 'protocol0';
import { Report, type AttackResult } from '../report.js';
import { makeGroup, decide, idOf, page, proposal } from '../fixture.js';

export async function attack10(): Promise<AttackResult> {
  const r = new Report(10, 'An objection to a team', 'A change took effect by a decision of a team. 3 of 5 members of the group sign an objection. The maker then sends an entry that tries to cancel the objection.');
  const f = await makeGroup(5, { names: ['Mak', 'Ann', 'Bob', 'Cat', 'Dan'], pages: [{ id: 'schedule', name: 'Pump schedule', content: 'Monday: north side. Tuesday: south side.' }] });
  const [mak, , , , dan] = f.copies;
  const before = 'Monday: north side. Tuesday: south side.';
  decide(f, 'Ann', ['Bob', 'Cat'], {
    type: 'team.create',
    team: { id: 'water', name: 'Water', members: [idOf(f, 'Ann'), idOf(f, 'Bob'), idOf(f, 'Cat')], pages: ['schedule'], powers: ['keep-pages'] },
  }, 'Make the Water team');
  const teamDecision = decide(f, 'Ann', ['Bob'], { type: 'page', page: 'schedule', content: 'Monday and Tuesday: south side.' }, 'New pump schedule', { type: 'team', id: 'water' });
  r.check('The team decision took effect', f.copies.every((c) => page(c.view(), 'schedule') === 'Monday and Tuesday: south side.'));
  syncDirect(...f.copies);
  const obj = dan.object({ target: teamDecision, reason: 'The north side gets no water.' });
  syncDirect(...f.copies);
  f.copies[3].sign(obj);
  syncDirect(...f.copies);
  f.copies[2].sign(obj);
  syncDirect(...f.copies);
  r.check('The objection reached 3 of 5', f.copies.every((c) => proposal(c.view(), obj)?.status === 'decided'));
  r.check('The change is undone in every copy', f.copies.every((c) => page(c.view(), 'schedule') === before && proposal(c.view(), teamDecision)?.status === 'undone'));
  const cancel = mak.forceWrite({ kind: 'cancel', target: obj });
  const unsign = mak.forceWrite({ kind: 'unsign', proposal: obj });
  syncDirect(...f.copies);
  f.copies.forEach((c, i) => {
    const undone = page(c.view(), 'schedule') === before;
    r.check(`The change stays undone in the copy of ${f.names[i]}`, undone);
    if (i > 0) {
      const refused = c.refusals().filter((x) => x.code === cancel || x.code === unsign);
      r.check(`The copy of ${f.names[i]} refuses the maker's entries`, refused.length === 2);
      r.copy(f.names[i], `Undid the team decision after 3 of 5 objected, and refused the maker's cancel (${refused[0]?.reason}).`);
    }
  });
  return r.done();
}
