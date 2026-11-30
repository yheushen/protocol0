// Review 2, attack 5: Ann links her new laptop with a link code. The laptop takes the code 2
// minutes later, as it should. 3 days later a stranger finds the same code (on a note, in a chat
// history, on a photo of the screen). The stranger fetches the record from the relay, keeps only
// the part up to the link offer, and writes a "new key linked" entry for a key of the stranger,
// building on the offer and dated 1 minute after it. In the order of the record it now comes before
// the laptop's real link.
// The rules: a second computer joins with a link code that works within 10 minutes, once (P2,
// Part 2 "Members and keys"); a key is made on its computer (P2); a late entry, or one written on an
// older branch, cannot change an outcome that was already reached (P6).
import { it, expect } from 'vitest';
import { Copy, MemoryHub, TestClock, newKeyPair, sync, type Transport, type WireItem } from 'protocol0';
import { makeGroup, copyOf, idOf } from '../src/fixture.js';

it('Review 2.5: a link code found 3 days later cannot be used by dating the link 1 minute after the offer', async () => {
  const f = await makeGroup(3);
  const hub = new MemoryHub();
  const syncAll = async () => {
    for (let r = 0; r < 2; r++) for (const c of f.copies) await sync(c, [hub]);
  };
  await syncAll();
  const ann = copyOf(f, 'Ann');
  const annId = idOf(f, 'Ann');

  const offerTime = f.clock.peek();
  const { code } = Copy.offerLink([ann], 'Laptop');
  await sync(ann, [hub]);
  const cutoff = f.clock.peek();

  // The real laptop takes the code 2 minutes later.
  f.clock.advance(2 * 60_000);
  const laptopKey = newKeyPair();
  const [laptop] = await Copy.acceptLink({ code, key: laptopKey, label: 'Laptop', transport: hub, clock: f.clock });
  await syncAll();
  expect(ann.view().members.find((m) => m.id === annId)?.keys, 'the laptop is linked').toContain(laptopKey.sign.pub);

  // The group goes on for 3 days.
  f.clock.advanceDays(3);
  copyOf(f, 'Bob').post({ subchat: 'general', text: 'Three days later.' });
  await syncAll();

  // The stranger: a clock set to 1 minute after the offer, and a view of the relay cut at the offer.
  const strangerKey = newKeyPair();
  const oldPart: Transport = {
    name: 'the relay, cut at the offer',
    push: (box: string, items: WireItem[]) => hub.push(box, items),
    pull: async (box: string, since: number) => {
      const r = await hub.pull(box, since);
      return { items: r.items.filter((i) => i.entry.seal === 'note' || i.entry.t <= cutoff), next: r.next };
    },
  };
  let strangerLink: string | null = null;
  try {
    const [s] = await Copy.acceptLink({ code, key: strangerKey, label: 'Stolen', transport: oldPart, clock: new TestClock(offerTime + 60_000) });
    strangerLink = s.view().entries.find((e) => e.kind === 'new key linked')?.code ?? null;
  } catch {
    // no group answered: the checks below still hold
  }
  await syncAll();
  await sync(laptop, [hub]);

  for (const [name, c] of [...f.names.map((n, i) => [n, f.copies[i]] as const), ['Laptop', laptop] as const]) {
    const v = c.view();
    const keys = v.members.find((m) => m.id === annId)?.keys ?? [];
    expect.soft(keys, `Ann's keys in the copy of ${name}`).not.toContain(strangerKey.sign.pub);
    expect.soft(keys, `Ann's keys in the copy of ${name}`).toContain(laptopKey.sign.pub);
    if (strangerLink) expect.soft(v.entries.find((e) => e.code === strangerLink)?.accepted, `the stranger's link accepted in the copy of ${name}`).toBe(false);
  }
}, 60_000);
