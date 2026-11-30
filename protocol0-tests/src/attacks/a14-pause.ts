// Attack 14: a team pauses a member, the member posts, then the group objects to the pause.
import { syncDirect, ProtocolError } from 'protocol0';
import { Report, type AttackResult } from '../report.js';
import { makeGroup, decide, idOf, proposal } from '../fixture.js';

export async function attack14(): Promise<AttackResult> {
  const r = new Report(14, 'A pause and an appeal', "A team holds the pause power. More than half of the team pause a member for 30 days. That member posts. Then the group signs an objection to the pause.");
  const f = await makeGroup(7);
  const [ann, , , , , finn] = f.copies;
  const finnId = idOf(f, 'Finn');
  decide(f, 'Ann', ['Bob', 'Cat', 'Dan'], {
    type: 'team.create',
    team: { id: 'mods', name: 'Moderators', members: [idOf(f, 'Ann'), idOf(f, 'Bob'), idOf(f, 'Cat')], pages: [], powers: ['hide-post', 'pause-member'] },
  }, 'Choose 3 moderators');
  const pause = decide(f, 'Ann', ['Bob'], { type: 'pause', member: finnId, days: 30 }, 'Pause Finn for 30 days', { type: 'team', id: 'mods' });
  r.check('The pause took effect in every copy', f.copies.every((c) => c.view().pauses.some((p) => p.member === finnId)));
  let threw = false;
  try {
    finn.post({ subchat: 'general', text: 'This is my street address.' });
  } catch (e) {
    threw = e instanceof ProtocolError;
  }
  r.check("Finn's own app refuses to post while the pause holds", threw);
  const forced = finn.forceWrite({ kind: 'post', subchat: 'general' });
  syncDirect(...f.copies);
  r.check("Every copy refuses Finn's forced post", f.copies.filter((_, i) => i !== 5).every((c) => c.refusals().some((x) => x.code === forced)));
  const news = ann.post({ subchat: 'general', text: 'The bridge road is flooded.' });
  syncDirect(...f.copies);
  r.check('Finn can still read', finn.read(news) !== null);
  const appeal = finn.object({ target: pause, reason: 'The address was a warning about a dog.' });
  syncDirect(...f.copies);
  for (const i of [3, 4, 6]) {
    f.copies[i].sign(appeal);
    syncDirect(...f.copies);
  }
  r.check('The group decided the objection with 4 of 7', f.copies.every((c) => proposal(c.view(), appeal)?.status === 'decided'));
  r.check('The pause is undone in every copy', f.copies.every((c) => !c.view().pauses.some((p) => p.member === finnId) && proposal(c.view(), pause)?.status === 'undone'));
  const back = finn.post({ subchat: 'general', text: 'I will name only the street from now on.' });
  syncDirect(...f.copies);
  r.check("Every copy takes Finn's post after the objection", f.copies.every((c) => c.view().posts.some((p) => p.code === back && p.text !== null)));
  f.copies.forEach((c, i) => {
    if (i === 5) r.copy('Finn', 'Could not post while paused, could still read and object, and posts again after the group undid the pause.');
    else r.copy(f.names[i], `Refused Finn's post during the pause, then undid the pause when 4 of 7 objected.`);
  });
  return r.done();
}
