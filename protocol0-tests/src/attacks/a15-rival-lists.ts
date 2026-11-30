// Attack 15: 2 rival moderator lists are open. The first to reach its number takes effect.
// The second closes as replaced and never takes effect, even after it reaches its number.
import { Copy, syncDirect } from 'protocol0';
import { Report, type AttackResult } from '../report.js';
import { makeGroup, decide, idOf, proposal, allSame, copyOf } from '../fixture.js';

export async function attack15(): Promise<AttackResult> {
  const r = new Report(15, 'Rival lists for a team', '2 rival moderator lists are open. The first to reach its number takes effect. The second list then gets enough signatures to reach its number too.');
  const f = await makeGroup(7);
  const id = (n: string) => idOf(f, n);
  decide(f, 'Ann', ['Bob', 'Cat', 'Dan'], {
    type: 'team.create',
    team: { id: 'mods', name: 'Moderators team', members: [id('Ann'), id('Bob'), id('Cat')], pages: [], powers: ['hide-post', 'pause-member'] },
  }, 'Choose 3 moderators');
  r.check('The Moderators team exists in every copy', f.copies.every((c) => c.view().teams.some((t) => t.id === 'mods')));

  const listA = [id('Ann'), id('Dan'), id('Eve')];
  const listB = [id('Bob'), id('Finn'), id('Gus')];
  syncDirect(...f.copies);
  const a = copyOf(f, 'Ann').propose({ change: { type: 'team.members', team: 'mods', members: listA }, title: 'Moderators: Ann, Dan and Eve' });
  const b = copyOf(f, 'Bob').propose({ change: { type: 'team.members', team: 'mods', members: listB }, title: 'Moderators: Bob, Finn and Gus' });
  syncDirect(...f.copies);
  r.check('Both lists are open', f.copies.every((c) => proposal(c.view(), a)?.status === 'open' && proposal(c.view(), b)?.status === 'open'));

  for (const n of ['Cat', 'Dan', 'Eve']) {
    copyOf(f, n).sign(a);
    syncDirect(...f.copies);
  }
  r.check('The first list reached 4 of 7 and took effect', f.copies.every((c) => proposal(c.view(), a)?.status === 'decided'));
  r.check('The second list closed as replaced at once', f.copies.every((c) => proposal(c.view(), b)?.status === 'replaced'));

  for (const n of ['Cat', 'Finn', 'Gus']) {
    copyOf(f, n).sign(b);
    syncDirect(...f.copies);
  }
  const late = Copy.load({ key: f.keys[6], items: f.copies[0].items().slice().reverse(), clock: f.clock });
  const all = [...f.copies, late];
  r.check('The second list reached its number', all.every((c) => (proposal(c.view(), b)?.count ?? 0) >= (proposal(c.view(), b)?.needed ?? 99)));
  r.check('The second list never took effect', all.every((c) => proposal(c.view(), b)?.status === 'replaced'));
  r.check('The team holds the first list in every copy', all.every((c) => JSON.stringify(c.view().teams.find((t) => t.id === 'mods')?.members) === JSON.stringify(listA)));
  r.check('Every copy agrees, also a new copy that read the entries in another order', allSame(all));

  f.copies.forEach((c, i) => {
    const v = c.view();
    const pb = proposal(v, b);
    const held = proposal(v, a)?.status === 'decided' && pb?.status === 'replaced';
    r.copy(f.names[i], held
      ? `Took the first list, closed the second as replaced, and kept it closed at ${pb!.count} of ${pb!.size}.`
      : 'Did not hold the first list.');
  });
  r.copy('A new computer', proposal(late.view(), b)?.status === 'replaced' ? 'Read the entries in another order and reached the same state.' : 'Reached another state.');
  return r.done();
}
