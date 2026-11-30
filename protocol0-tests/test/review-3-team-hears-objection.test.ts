// Review attack 3: a team of 3 tries to undo a decision of the whole group of 7 with 2 or 3
// signatures, by writing the objection as heard by the team. It also tries to change its own members.
// The rules: an objection is heard by the group (P7) and needs the number of the objected change in
// the group. Only the group changes who is in a team (P8).
import { it, expect } from 'vitest';
import { syncDirect } from 'protocol0';
import { makeGroup, copyOf, decide, idOf, page, proposal } from '../src/fixture.js';

it('Review 3: a team cannot hear an objection to a group decision, nor change its own members', async () => {
  const f = await makeGroup(7);
  const [bob, cat, dan] = ['Bob', 'Cat', 'Dan'].map((n) => idOf(f, n));
  const mk = decide(f, 'Ann', ['Bob', 'Cat', 'Dan'], {
    type: 'team.create',
    team: { id: 'r1', name: 'Team', members: [bob, cat, dan], pages: [], powers: ['hide-post'] },
  }, 'Make a team');
  expect(proposal(copyOf(f, 'Ann').view(), mk)?.status).toBe('decided');
  const d = decide(f, 'Ann', ['Eve', 'Finn', 'Gus'], { type: 'page', page: 'rules', content: 'Decided by the group.' }, 'Group rule');
  expect(proposal(copyOf(f, 'Ann').view(), d)?.status).toBe('decided');

  // Bob writes an honest objection (heard by the group) only to learn the exact body format.
  const honest = copyOf(f, 'Bob').object({ target: d, reason: 'We dislike it.' });
  const body = JSON.parse(copyOf(f, 'Bob').read(honest)!) as Record<string, unknown>;
  delete body.text;
  const forged = copyOf(f, 'Bob').forceWrite({ ...body, title: 'Team undoes the group', body: { type: 'team', id: 'r1' }, size: 3, needed: 2 });
  // Bob also proposes in the team that the team drops Dan and keeps only Bob and Cat.
  const members = copyOf(f, 'Bob').forceWrite({
    kind: 'propose', title: 'Team changes itself', change: { type: 'team.members', team: 'r1', members: [bob, cat] },
    body: { type: 'team', id: 'r1' }, size: 3, needed: 2,
  });
  syncDirect(...f.copies);
  for (const n of ['Cat', 'Dan']) {
    copyOf(f, n).forceWrite({ kind: 'sign', proposal: forged });
    syncDirect(...f.copies);
  }
  copyOf(f, 'Cat').forceWrite({ kind: 'sign', proposal: members });
  syncDirect(...f.copies);

  for (const [i, c] of f.copies.entries()) {
    const v = c.view();
    expect.soft(page(v, 'rules'), `rule in the copy of ${f.names[i]}`).toBe('Decided by the group.');
    expect.soft(proposal(v, d)?.status, `group decision in the copy of ${f.names[i]}`).toBe('decided');
    expect.soft(v.teams.find((r) => r.id === 'r1')?.members.slice().sort(), `team members in the copy of ${f.names[i]}`).toEqual([bob, cat, dan].sort());
  }
}, 60_000);
