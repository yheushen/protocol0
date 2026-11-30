// Review 2, attack 1: a friend of Eve writes the proposal that removes Eve, with a changed app.
// The proposal is right in every field the others look at (change, body, size, number), but it
// carries no new group key, or it names a new group key that it gives to nobody.
// The honest members sign it, the removal takes effect, and they go on posting.
// The rules: after a removal, the keys of the removed member cannot open anything written later
// (P14), and the group makes a new key for what is written later (P16).
import { it, expect } from 'vitest';
import { syncDirect } from 'protocol0';
import { makeGroup, copyOf, idOf, proposal } from '../src/fixture.js';

async function removeEveWith(newKeys: Record<string, string> | undefined) {
  const f = await makeGroup(5);
  syncDirect(...f.copies);
  const eve = copyOf(f, 'Eve');
  const dan = copyOf(f, 'Dan');
  const eveId = idOf(f, 'Eve');

  // Dan writes the removal himself, skipping the new key that an honest app would add.
  const p = dan.forceWrite({
    kind: 'propose',
    title: 'Remove Eve',
    change: { type: 'member.remove', member: eveId },
    body: { type: 'group', id: 'main' },
    size: 5,
    needed: 3,
    newKeys,
  });
  syncDirect(...f.copies);
  for (const n of ['Ann', 'Bob']) {
    copyOf(f, n).sign(p);
    syncDirect(...f.copies);
  }
  // The honest members see the removal take effect.
  const ann = copyOf(f, 'Ann');
  expect(proposal(ann.view(), p)?.status, 'the removal took effect').toBe('decided');
  expect(ann.view().members.find((m) => m.id === eveId)?.status, 'Eve is removed').toBe('removed');

  // Ann posts after the removal. Eve's copy still receives the bytes (a relay passes them).
  const later = ann.post({ subchat: 'general', text: 'Eve is gone; we meet at the barn now.' });
  syncDirect(...f.copies);
  return { f, eve, later };
}

it('Review 2.1a: a removal with no new group key still locks the removed member out of later posts', async () => {
  const { eve, later } = await removeEveWith(undefined);
  expect.soft(eve.read(later), 'Eve opens the post written after her removal').toBeNull();
  expect.soft(eve.view().posts.find((x) => x.code === later)?.text ?? null, 'Eve reads the words of the later post').toBeNull();
}, 60_000);

it('Review 2.1b: a removal whose new group key reaches nobody still locks the removed member out', async () => {
  const { f, eve, later } = await removeEveWith({ group: 'gnobodyhasthis' });
  expect.soft(eve.read(later), 'Eve opens the post written after her removal').toBeNull();
  expect.soft(eve.view().posts.find((x) => x.code === later)?.text ?? null, 'Eve reads the words of the later post').toBeNull();
  // The members that stay must still read each other.
  expect.soft(copyOf(f, 'Bob').view().posts.find((x) => x.code === later)?.text, 'Bob reads Ann').toBe('Eve is gone; we meet at the barn now.');
}, 60_000);
