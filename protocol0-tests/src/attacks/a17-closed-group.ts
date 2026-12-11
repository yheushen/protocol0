// Attack 17: the group is closed by decision. 1 member still writes a post and a proposal in it.
import { syncDirect, ProtocolError } from 'protocol0';
import { Report, type AttackResult } from '../report.js';
import { makeGroup, decide, proposal } from '../fixture.js';

export async function attack17(): Promise<AttackResult> {
  const r = new Report(17, 'Writing in a closed group', 'The group closes by a decision of 3 of 5. Then 1 member writes a post and a proposal in it, first through the app and then with a changed app.');
  const f = await makeGroup(5);
  const close = decide(f, 'Ann', ['Bob', 'Cat'], { type: 'group.close' }, 'Close the group');
  r.check('The closing took effect in every copy', f.copies.every((c) => c.view().closed && c.view().closedBy === close));
  const dan = f.copies[3];
  let postThrew = false;
  let proposeThrew = false;
  try {
    dan.post({ subchat: 'general', text: 'Anyone still here?' });
  } catch (e) {
    postThrew = e instanceof ProtocolError;
  }
  try {
    dan.propose({ title: 'A new page', change: { type: 'page', page: 'more', name: 'More', content: 'x' } });
  } catch (e) {
    proposeThrew = e instanceof ProtocolError;
  }
  r.check("Dan's own app refuses the post", postThrew);
  r.check("Dan's own app refuses the proposal", proposeThrew);
  const post = dan.forceWrite({ kind: 'post', subchat: 'general' }, { text: 'Anyone still here?' });
  const size = 5;
  const prop = dan.forceWrite({ kind: 'propose', title: 'Open a sub chat', change: { type: 'subchat', name: 'Back door' }, body: { type: 'group' }, size, needed: 3 });
  syncDirect(...f.copies);
  const held = f.copies[0].items().length;
  f.copies.forEach((c, i) => {
    const v = c.view();
    r.check(`The copy of ${f.names[i]} shows no post from Dan`, !v.posts.some((p) => p.code === post));
    r.check(`The copy of ${f.names[i]} shows no proposal from Dan`, !proposal(v, prop));
    r.check(`The copy of ${f.names[i]} keeps the full record`, c.items().length === held);
    if (i !== 3) {
      const refused = c.refusals().filter((x) => x.code === post || x.code === prop);
      r.check(`The copy of ${f.names[i]} refuses both entries`, refused.length === 2);
      r.copy(f.names[i], refused.length === 2 ? `Refused the post and the proposal (${refused[0]?.reason}). Kept every entry as evidence.` : 'Took it.');
    } else r.copy('Dan', 'His app refused to write. His changed app wrote both entries, and no other copy took them.');
  });
  return r.done();
}
