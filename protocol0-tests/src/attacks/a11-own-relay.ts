// Attack 11: the maker's relay, site and code page are gone. A member runs the relay program.
import { Copy, HttpRelay, newKeyPair, sync } from 'protocol0';
import { startRelay } from 'relay';
import { Report, type AttackResult } from '../report.js';
import { makeGroup, person, proposal } from '../fixture.js';

export async function attack11(): Promise<AttackResult> {
  const r = new Report(11, 'The maker is gone', "The maker's relay, site and code page are gone. A member runs the relay program on his own computer.");
  const makerRelay = await startRelay({ port: 0 });
  const f = await makeGroup(4, { settings: { relays: [makerRelay.url] } });
  for (const c of f.copies) await sync(c, [new HttpRelay(makerRelay.url)]);
  await makerRelay.close();
  const bobRelay = await startRelay({ port: 0 });
  try {
    const t = () => [new HttpRelay(makerRelay.url, 300), new HttpRelay(bobRelay.url)];
    const round = async (copies: Copy[]) => {
      for (const c of copies) await sync(c, t());
    };
    const [ann, bob, cat] = f.copies;
    await round(f.copies);
    const move = ann.propose({ change: { type: 'constitution', settings: { relays: [bobRelay.url] } }, title: "Use Bob's relay" });
    await round(f.copies);
    bob.sign(move);
    cat.sign(move);
    await round(f.copies);
    await round(f.copies);
    r.check("The group moved to Bob's relay by a decision", f.copies.every((c) => c.view().settings.relays[0] === bobRelay.url));

    const { code } = ann.invite();
    await round([ann]);
    const nora = await Copy.join({ code, key: newKeyPair(), me: person('Nora'), transport: t(), clock: f.clock });
    await round([nora, ann]);
    const guest = ann.view().guests.find((g) => g.name === 'Nora');
    r.check('Nora joined as a guest through the relay', !!guest);
    ann.letIn(guest!.id);
    const add = ann.propose({ change: { type: 'member.add', people: [{ name: 'Nora', key: { sign: guest!.key, box: guest!.box }, guest: guest!.id }] }, title: 'Admit Nora' });
    await round(f.copies);
    bob.sign(add);
    cat.sign(add);
    for (let i = 0; i < 3; i++) await round([...f.copies, nora]);
    r.check('Nora is a member in every copy', [...f.copies, nora].every((c) => c.view().members.some((m) => m.name === 'Nora' && m.status === 'member')));
    r.check('The admission was decided', proposal(ann.view(), add)?.status === 'decided');
    const hello = bob.post({ subchat: 'general', text: 'Welcome, Nora.' });
    for (let i = 0; i < 2; i++) await round([...f.copies, nora]);
    r.check('Nora can read what members write now', nora.read(hello) !== null);
    f.copies.forEach((c, i) => r.copy(f.names[i], `Carried on through the relay that ${'Bob'} runs, and admitted Nora by decision.`));
    r.copy('Nora', 'Joined with the code through the relay of a member and reads the group.');
  } finally {
    await bobRelay.close();
  }
  return r.done();
}
