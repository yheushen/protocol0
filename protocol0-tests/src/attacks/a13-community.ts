// Attack 13: a community of 5 groups of 5 holds 3 proposals with different spreads of signatures.
import { syncDirect, type Copy } from 'protocol0';
import { Report, type AttackResult } from '../report.js';
import { makeGroup, proposal } from '../fixture.js';

const GROUPS = [
  { id: 'north', name: 'North' },
  { id: 'south', name: 'South' },
  { id: 'central', name: 'Central' },
  { id: 'east', name: 'East' },
  { id: 'west', name: 'West' },
];

export async function attack13(): Promise<AttackResult> {
  const r = new Report(13, 'A community of 5 groups', 'A community of 5 groups of 5 holds 3 proposals. The first gets 2, 2, 2, 2, 2 signatures across the groups. The second gets 5, 5, 2, 0, 0. The third gets 3, 3, 3, 0, 0.');
  const names = Array.from({ length: 25 }, (_, i) => `${GROUPS[Math.floor(i / 5)].name} ${i % 5 + 1}`);
  const pages = [1, 2, 3].map((n) => ({ id: `list-${n}`, name: `Shared list ${n}`, content: 'No sites yet.', keeper: 'community' }));
  const f = await makeGroup(25, { names, groups: GROUPS, groupOf: (i) => GROUPS[Math.floor(i / 5)].id, pages });
  const member = (g: number, k: number): Copy => f.copies[g * 5 + k];
  const run = (n: number, spread: number[]) => {
    const proposer = member(spread.findIndex((x) => x > 0), 0);
    const code = proposer.propose({ change: { type: 'page', page: `list-${n}`, content: 'parcel-refund.example takes money for parcels that do not exist.' }, title: `Network decision ${n}`, body: { type: 'community' } });
    syncDirect(...f.copies);
    spread.forEach((count, g) => {
      for (let k = 0; k < count; k++) {
        const c = member(g, k);
        if (c !== proposer) c.sign(code);
      }
    });
    syncDirect(...f.copies);
    return code;
  };
  const expected = [
    { spread: [2, 2, 2, 2, 2], count: 10, groups: 0, decided: false },
    { spread: [5, 5, 2, 0, 0], count: 12, groups: 2, decided: false },
    { spread: [3, 3, 3, 0, 0], count: 9, groups: 3, decided: true },
  ];
  expected.forEach((e, i) => {
    const code = run(i + 1, e.spread);
    f.copies.forEach((c) => {
      const p = proposal(c.view(), code);
      if (!p) return;
    });
    const all = f.copies.map((c) => proposal(c.view(), code));
    const ok = all.every((p) => p?.count === e.count && p?.groupsSigned === e.groups && (p?.status === 'decided') === e.decided);
    r.check(`Proposal ${i + 1}: ${e.count} signatures, ${e.groups} groups, ${e.decided ? 'decided' : 'not decided'} in all 25 copies`, ok);
    const p = all[0];
    r.copy(`All 25 copies, proposal ${i + 1}`, `Counted ${p?.count} signatures and ${p?.groupsSigned} of 5 groups: ${p?.status === 'decided' ? 'decided' : 'not decided'}.`);
  });
  return r.done();
}
