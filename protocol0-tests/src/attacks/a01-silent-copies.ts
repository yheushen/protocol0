// Attack 1: 2 of 5 copies go silent. The other 3 decide. The 2 come back.
import { HttpRelay, sync } from 'protocol0';
import { startRelay } from 'relay';
import { Report, type AttackResult } from '../report.js';
import { makeGroup, page, proposal, allSame } from '../fixture.js';

export async function attack01(): Promise<AttackResult> {
  const r = new Report(1, 'Copies go silent', 'A group has 5 copies. 2 of them go silent. The other 3 propose, sign and decide a rule change. Then the 2 come back.');
  const relay = await startRelay({ port: 0 });
  try {
    const f = await makeGroup(5, { settings: { relays: [relay.url] } });
    const t = [new HttpRelay(relay.url)];
    for (const c of f.copies) await sync(c, t);
    const [ann, bob, cat, dan, eve] = f.copies;
    const before = page(dan.view(), 'rules');
    const rule = 'Quiet hours start at 22:00.';
    const code = ann.propose({ change: { type: 'page', page: 'rules', content: rule }, title: 'Quiet hours' });
    await sync(ann, t);
    await sync(bob, t);
    bob.sign(code);
    await sync(bob, t);
    await sync(cat, t);
    cat.sign(code);
    for (const c of [cat, ann, bob]) await sync(c, t);
    const three = [ann, bob, cat];
    r.check('The 3 decided without the 2 silent copies', three.every((c) => proposal(c.view(), code)?.status === 'decided'));
    r.check('While silent, the 2 still hold the old rule', page(dan.view(), 'rules') === before && page(eve.view(), 'rules') === before);
    for (let round = 0; round < 2; round++) for (const c of f.copies) await sync(c, t);
    r.check('After the return all 5 hold the same state', allSame(f.copies));
    r.check('All 5 hold the new rule', f.copies.every((c) => page(c.view(), 'rules') === rule));
    f.copies.forEach((c, i) => {
      const p = proposal(c.view(), code);
      r.copy(f.names[i], i < 3 ? `Decided with ${p?.count} of 5 while 2 copies were silent.` : `Came back, checked every entry it missed, and holds the same rule as the others.`);
    });
  } finally {
    await relay.close();
  }
  return r.done();
}
