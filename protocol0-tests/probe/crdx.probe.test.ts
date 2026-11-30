// The probe: the 3 checks on @localfirst/crdx 7.0.0.
// The count of signatures is our own small rule on top of CRDX (a reducer).
// Result: check 1 fails, because 1 member can write entries in the name of others.
import { describe, it, expect } from 'vitest';
import {
  createUser,
  createKeyset,
  createGraph,
  append,
  merge,
  getSequence,
  serialize,
  deserialize,
  validate,
  type Graph,
  type Action,
} from '@localfirst/crdx';

type A = Action;
const NEEDED = 3; // the rule asks for 3 of 5

function setup() {
  const users = ['ann', 'bob', 'cat', 'dan', 'eve'].map((n) => createUser(n, n));
  const stranger = createUser('zed', 'zed');
  const teamKeys = createKeyset({ type: 'TEAM', name: 'TEAM' });
  const members = Object.fromEntries(users.map((u) => [u.keys.encryption.publicKey, u.userId]));
  let graph = createGraph<A>({ user: users[0], keys: teamKeys, rootPayload: { members } }) as Graph<A, unknown>;
  graph = append({ graph, action: { type: 'PROPOSE', payload: { id: 'p1', change: 'quiet hours 22:00' } }, user: users[0], keys: teamKeys });
  return { users, stranger, teamKeys, members, graph };
}

/** Our rule on top of CRDX: count distinct members who signed, by the key that sent each link. */
function countSigners(graph: Graph<A, unknown>, members: Record<string, string>): number {
  const signers = new Set<string>();
  for (const link of getSequence(graph)) {
    const body = link.body as unknown as { type: string; userId: string; payload: { proposal?: string } };
    const member = members[link.senderPublicKey];
    if (body.type === 'SIGN' && member && member === body.userId) signers.add(member);
  }
  return signers.size;
}

describe('probe on CRDX', () => {
  it('check 1a: 1 signature is not enough, 3 members are, the same member counts once, a stranger is refused', () => {
    const { users, stranger, teamKeys, members, graph: g0 } = setup();
    let g = append({ graph: g0, action: { type: 'SIGN', payload: { proposal: 'p1' } }, user: users[1], keys: teamKeys });
    expect(countSigners(g, members)).toBe(1);
    expect(countSigners(g, members) >= NEEDED).toBe(false);
    let same = g;
    for (let i = 0; i < 2; i++) same = append({ graph: same, action: { type: 'SIGN', payload: { proposal: 'p1' } }, user: users[1], keys: teamKeys });
    expect(countSigners(same, members)).toBe(1);
    const withStranger = append({ graph: g, action: { type: 'SIGN', payload: { proposal: 'p1' } }, user: stranger, keys: teamKeys });
    expect(countSigners(withStranger, members)).toBe(1);
    g = append({ graph: g, action: { type: 'SIGN', payload: { proposal: 'p1' } }, user: users[2], keys: teamKeys });
    g = append({ graph: g, action: { type: 'SIGN', payload: { proposal: 'p1' } }, user: users[3], keys: teamKeys });
    expect(countSigners(g, members)).toBe(3);
  });

  it('check 1b FINDING: 1 member forges signatures in the names of 2 others, and CRDX accepts them', () => {
    const { users, teamKeys, members, graph: g0 } = setup();
    const mallory = users[4];
    // Mallory signs once herself.
    let g = append({ graph: g0, action: { type: 'SIGN', payload: { proposal: 'p1' } }, user: mallory, keys: teamKeys });
    // CRDX proves the writer only with crypto_box. Every member holds the team secret key, and
    // box(team secret, victim public) gives the same shared key as box(victim secret, team public).
    for (const victim of [users[1], users[2]]) {
      const fakeAuthor = {
        ...mallory,
        userId: victim.userId,
        userName: victim.userName,
        keys: { ...mallory.keys, encryption: { publicKey: victim.keys.encryption.publicKey, secretKey: teamKeys.encryption.secretKey } },
      };
      const fakeRecipient = { ...teamKeys, encryption: { publicKey: victim.keys.encryption.publicKey, secretKey: '' } };
      g = append({ graph: g, action: { type: 'SIGN', payload: { proposal: 'p1' } }, user: fakeAuthor as typeof mallory, keys: fakeRecipient as typeof teamKeys });
      const h = g.head[0];
      g.encryptedLinks[h] = { ...g.encryptedLinks[h], recipientPublicKey: teamKeys.encryption.publicKey };
    }
    // An honest copy receives only the encrypted bytes and decrypts them with the team keys.
    const honest = deserialize<A, unknown>(serialize(g), teamKeys);
    const v = validate(honest);
    if (!v.isValid) console.log('CRDX validate error:', v.error.message, JSON.stringify(v.error.details)?.slice(0, 300));
    expect(v.isValid).toBe(true);
    // The honest copy now counts 3 members, but only Mallory signed. Check 1 fails on CRDX.
    expect(countSigners(honest, members)).toBe(3);
  });

  it('check 2: 2 copies take different entries, merge and agree', () => {
    const { users, teamKeys, members, graph } = setup();
    const a = append({ graph, action: { type: 'SIGN', payload: { proposal: 'p1' } }, user: users[1], keys: teamKeys });
    const b = append({ graph, action: { type: 'SIGN', payload: { proposal: 'p1' } }, user: users[2], keys: teamKeys });
    const ab = merge(a, b);
    const ba = merge(b, a);
    expect(getSequence(ab).map((l) => l.hash)).toEqual(getSequence(ba).map((l) => l.hash));
    expect(countSigners(ab, members)).toBe(2);
  });

  it('check 3: a changed old entry is refused', () => {
    const { users, teamKeys, graph } = setup();
    const g = append({ graph, action: { type: 'SIGN', payload: { proposal: 'p1' } }, user: users[1], keys: teamKeys });
    const oldHash = Object.keys(g.encryptedLinks).find((h) => h !== g.root && h !== g.head[0])! as keyof typeof g.encryptedLinks;
    const bytes = new Uint8Array(g.encryptedLinks[oldHash].encryptedBody);
    bytes[bytes.length - 1] ^= 1;
    const changed = { ...g, encryptedLinks: { ...g.encryptedLinks, [oldHash]: { ...g.encryptedLinks[oldHash], encryptedBody: bytes } } };
    let refused = false;
    try {
      refused = !validate(deserialize(serialize(changed), teamKeys)).isValid;
    } catch {
      refused = true;
    }
    expect(refused).toBe(true);
  });
});
