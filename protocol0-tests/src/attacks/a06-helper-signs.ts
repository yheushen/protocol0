// Attack 6: the helper's script signs a decision and writes a change to the member list.
import { newKeyPair, publicOf, syncDirect } from 'protocol0';
import { Report, type AttackResult } from '../report.js';
import { makeGroup, proposal } from '../fixture.js';
import { addHelper, PAGES } from './a05-helper-reads.js';

export async function attack06(): Promise<AttackResult> {
  const r = new Report(6, 'The helper tries to sign', "The script that holds the helper's key signs a decision and writes a change to the member list.");
  const f = await makeGroup(5, { pages: PAGES });
  const helper = await addHelper(f);
  const [ann] = f.copies;
  const code = ann.propose({ change: { type: 'page', page: 'rules', content: 'Bins go out on Tuesday.' }, title: 'Bins' });
  syncDirect(...f.copies, helper);
  const sig = helper.forceWrite({ kind: 'sign', proposal: code });
  const friend = newKeyPair();
  const add = helper.forceWrite({
    kind: 'propose',
    title: 'Add my friend',
    change: { type: 'member.add', people: [{ name: 'Zed', key: publicOf(friend) }] },
    body: { type: 'group' },
    size: 5,
    needed: 3,
  });
  syncDirect(...f.copies, helper);
  f.copies.forEach((c, i) => {
    const v = c.view();
    const p = proposal(v, code);
    r.check(`The count stays at 1 in the copy of ${f.names[i]}`, p?.count === 1);
    const refused = c.refusals().filter((x) => x.code === sig || x.code === add);
    r.check(`The copy of ${f.names[i]} refuses both helper entries`, refused.length === 2);
    r.check(`The member list is unchanged in the copy of ${f.names[i]}`, !v.members.some((m) => m.name === 'Zed'));
    r.copy(f.names[i], `Refused the helper's signature (${refused.find((x) => x.code === sig)?.reason}) and its member list change (${refused.find((x) => x.code === add)?.reason}). The count stays at ${p?.count}.`);
  });
  return r.done();
}
