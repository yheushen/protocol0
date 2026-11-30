// Review 2: an honest but curious relay tries to find an invite code from the name of the mailbox it stores.
// An invite code is the short name of the group, then 28 letters from an alphabet of 32 (140 bits).
// The mailbox where the code finds its note is named by 1 SHA-256 of the code, and the relay sees that name,
// so the relay can try codes offline. A full search is 2^140 hashes, far out of reach. To test the second line
// of defence anyway, this test gives the relay every letter but the last 4 and lets it search those 4 (about
// 1 million hashes). With the code, the relay joins first as a guest. A guest who waits gets the group key and
// the guest key, never the words key, so the relay must still read no post of the group.
// What must hold (P16, P17): a relay, or anyone holding the bytes with no key, cannot read the group.
import { it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { ready, newKeyPair, Copy, MemoryHub, sync, type Transport, type WireItem } from 'protocol0';

/** A relay that stores what it passes and notes the box names, as every relay sees them. */
class CuriousRelay implements Transport {
  readonly name = 'curious relay';
  readonly hub = new MemoryHub();
  readonly boxes = new Set<string>();
  async push(box: string, items: WireItem[]) {
    this.boxes.add(box);
    return this.hub.push(box, items);
  }
  async pull(box: string, since: number) {
    return this.hub.pull(box, since);
  }
}

const sha = (t: string) => createHash('sha256').update(t).digest('hex');

it('Review 2 relay 3: a relay cannot find an invite code from its mailbox name and read the group', async () => {
  await ready();
  const relay = new CuriousRelay();
  const ann = Copy.start({ key: newKeyPair(), me: { name: 'Ann' }, name: 'Bike club', subchats: [{ id: 'general', name: 'General' }] });
  ann.post({ subchat: 'general', text: 'The code of the bike shed lock is 4512.' });
  const { code } = ann.invite();
  await sync(ann, [relay]);

  // The relay's search. It knows the group is called "Bike club" (so the code starts "bikeclub-").
  const mailboxes = [...relay.boxes].filter((b) => b.startsWith('mbx-'));
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  // The code holds 7 groups of 4 letters after the name.
  expect(code).toMatch(/^bikeclub(?:-[0-9A-Z]{4}){7}$/);
  const given = code.split('-').slice(0, -1).join('-'); // the shortcut of this test only: all but the last 4 letters
  let found: string | null = null;
  outer: for (const a of alphabet) for (const b of alphabet) for (const c of alphabet) for (const d of alphabet) {
    const tryCode = `${given}-${a}${b}${c}${d}`;
    if (mailboxes.includes('mbx-' + sha('box ' + tryCode).slice(0, 32))) {
      found = tryCode;
      break outer;
    }
  }
  expect(found === code, 'the relay found the code from the mailbox name').toBe(true);

  // The relay joins first, with a key of its own.
  const spy = await Copy.join({ code: found!, key: newKeyPair(), me: { name: 'New neighbour' }, transport: relay });
  await sync(ann, [relay]);
  await sync(spy, [relay]);
  const readable = spy.view().posts.filter((p) => p.text !== null).map((p) => p.text);
  expect.soft(readable.length, 'posts of the group that the relay reads').toBe(0);
}, 120_000);
