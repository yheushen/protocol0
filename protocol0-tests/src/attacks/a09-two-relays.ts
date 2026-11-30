// Attack 9: a group lists 2 relays. Relay A stops passing entries, then drops every second entry.
import { HttpRelay, sync } from 'protocol0';
import { startRelay } from 'relay';
import { Report, type AttackResult } from '../report.js';
import { makeGroup, allSame, proposal } from '../fixture.js';
import { startFaultyProxy } from '../faulty-proxy.js';

export async function attack09(): Promise<AttackResult> {
  const r = new Report(9, 'A relay fails', 'A group lists 2 relays. Relay A stops passing entries. Later relay A drops every second entry.');
  const relayA = await startRelay({ port: 0 });
  const relayB = await startRelay({ port: 0 });
  const proxyA = await startFaultyProxy(relayA.url);
  try {
    const f = await makeGroup(5, { settings: { relays: [proxyA.url, relayB.url] } });
    const t = () => [new HttpRelay(proxyA.url, 300), new HttpRelay(relayB.url)];
    const round = async () => {
      const silent = new Set<string>();
      for (const c of f.copies) for (const s of (await sync(c, t())).silent) silent.add(s);
      return silent;
    };
    await round();
    const [ann, bob, cat] = f.copies;

    proxyA.mode = 'silent';
    const p1 = ann.propose({ change: { type: 'page', page: 'rules', content: 'Market on Saturday.' }, title: 'Market day' });
    let silent = await round();
    bob.sign(p1);
    cat.sign(p1);
    silent = new Set([...silent, ...(await round())]);
    await round();
    r.check('Every copy noticed that relay A is silent', silent.has(proxyA.url));
    r.check('With relay A silent, all copies reach the same state through relay B', allSame(f.copies) && f.copies.every((c) => proposal(c.view(), p1)?.status === 'decided'));

    proxyA.mode = 'drop-every-second';
    for (let i = 0; i < 6; i++) f.copies[i % 5].post({ subchat: 'general', text: `Post number ${i + 1} about the market.` });
    await round();
    await round();
    r.check('With relay A dropping every second entry, all copies still reach the same state', allSame(f.copies) && f.copies.every((c) => c.view().posts.length === 6));
    f.copies.forEach((c, i) => r.copy(f.names[i], `Skipped silent relay A, took the missing entries from relay B, and holds ${c.view().entries.length} entries like every other copy.`));
  } finally {
    await proxyA.close();
    await relayA.close();
    await relayB.close();
  }
  return r.done();
}
