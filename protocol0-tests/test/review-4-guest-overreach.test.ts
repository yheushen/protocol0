// Review attack 4: a guest who was let in tries to act as a member: it lets in another guest,
// signs a proposal, writes its own proposal, and writes a 21st post within a day.
// The rules (P13): a guest posts after 1 member lets it in, writes at most 20 posts a day,
// never signs; a guest's proposals are refused.
import { it, expect } from 'vitest';
import { Copy, MemoryHub, newKeyPair, sync, syncDirect } from 'protocol0';
import { makeGroup, copyOf, person, proposal } from '../src/fixture.js';

it('Review 4: a guest cannot let in a guest, sign, propose, or post 21 times a day', async () => {
  const f = await makeGroup(5);
  const hub = new MemoryHub();
  const ann = copyOf(f, 'Ann');
  for (const c of f.copies) await sync(c, [hub]);
  const inv1 = ann.invite();
  await sync(ann, [hub]);
  const gail = await Copy.join({ code: inv1.code, key: newKeyPair(), me: person('Gail'), transport: hub, clock: f.clock });
  await sync(ann, [hub]);
  const inv2 = ann.invite();
  await sync(ann, [hub]);
  const hank = await Copy.join({ code: inv2.code, key: newKeyPair(), me: person('Hank'), transport: hub, clock: f.clock });
  await sync(ann, [hub]);
  const all = [...f.copies, gail, hank];
  syncDirect(...all);
  const gid = ann.view().guests.find((g) => g.name === 'Gail')!.id;
  const hid = ann.view().guests.find((g) => g.name === 'Hank')!.id;
  ann.letIn(gid);
  syncDirect(...all);
  expect(ann.view().guests.find((g) => g.id === gid)?.letIn).toBe(true);

  // (a) Gail lets Hank in, and Hank posts.
  gail.forceWrite({ kind: 'letin', guest: hid });
  syncDirect(...all);
  const hpost = hank.forceWrite({ kind: 'post', subchat: 'newcomers' }, { text: 'Spam from Hank.' });
  // (b) Gail signs an open proposal that has 2 of the 3 signatures it needs.
  const p = ann.propose({ change: { type: 'page', page: 'rules', content: 'Guests rule.' }, title: 'Guests rule' });
  syncDirect(...all);
  copyOf(f, 'Bob').sign(p);
  syncDirect(...all);
  gail.forceWrite({ kind: 'sign', proposal: p });
  // (c) Gail writes her own proposal, copied from Ann's.
  const body = JSON.parse(ann.read(p)!) as Record<string, unknown>;
  const gp = gail.forceWrite({ ...body, title: 'Gail proposes' });
  // (d) 21 posts by Gail within 24 hours.
  const posts: string[] = [];
  for (let i = 0; i < 21; i++) {
    try {
      posts.push(gail.post({ subchat: 'newcomers', text: 'Post ' + i }));
    } catch {
      posts.push(gail.forceWrite({ kind: 'post', subchat: 'newcomers' }, { text: 'Post ' + i }));
    }
  }
  syncDirect(...all);

  for (const [i, c] of f.copies.entries()) {
    const v = c.view();
    const who = f.names[i];
    expect.soft(v.guests.find((g) => g.id === hid)?.letIn, `Hank let in, copy of ${who}`).toBe(false);
    expect.soft(v.posts.some((x) => x.code === hpost), `Hank's post held, copy of ${who}`).toBe(false);
    expect.soft(proposal(v, p)?.count, `count, copy of ${who}`).toBe(2);
    expect.soft(proposal(v, p)?.status, `status, copy of ${who}`).toBe('open');
    expect.soft(v.proposals.some((x) => x.code === gp), `Gail's proposal held, copy of ${who}`).toBe(false);
    const gposts = v.posts.filter((x) => x.author === gid).length;
    expect.soft(gposts, `Gail's posts in 1 day, copy of ${who}`).toBe(20);
  }
}, 60_000);
