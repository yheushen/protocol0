// "Try to break this group": runs real attacks from protocol0-tests on copies of the open group.
import { Copy, FileKeyStore, TestClock, type KeyPair } from 'protocol0';
import { changedEntry, oneSignature, removedKey, makerOrder, Report, type Fixture } from 'protocol0-tests';
import type { AttackName, AttackOutcome } from '../shared/api';

const TITLES: Record<AttackName, [number, string, string]> = {
  old: [2, 'A changed old entry', 'You change an old entry in your own copy and offer that copy to the others.'],
  one: [3, 'A decision with 1 signature', 'You write a rule change with only your own signature and mark it as decided.'],
  removed: [8, 'The key of a removed member', 'A removed member signs new entries with the old key.'],
  maker: [4, 'An order from the maker', 'The maker of Pubstad, as 1 ordinary member, sends an order to switch the group off, signed with a "maker key" and with his member key.'],
};

/** Up to 4 other members whose keys this computer holds, so their copies can check the attack. */
function fixture(copy: Copy, me: KeyPair, keyFile: string, withRemoved: boolean): { f: Fixture; removed: number } {
  const clock = new TestClock(Date.now());
  const items = copy.items();
  const v = copy.view();
  const store = new FileKeyStore(keyFile);
  const keys: KeyPair[] = [me];
  const names = ['You'];
  for (const m of v.members) {
    if (keys.length >= 5) break;
    if (m.status !== 'member' || m.helper || m.id === v.me.id) continue;
    const k = store.get(m.id);
    if (k) {
      keys.push(k);
      names.push(m.name);
    }
  }
  // A real group with no example members: the other copies are copies of your own on other computers.
  while (keys.length < 3) {
    keys.push(me);
    names.push(`Your copy ${keys.length}`);
  }
  let removed = -1;
  if (withRemoved) {
    const gone = v.members.find((m) => m.status === 'removed' && store.get(m.id));
    if (gone) {
      keys.push(store.get(gone.id)!);
      names.push(gone.name);
      removed = keys.length - 1;
    }
  }
  const copies = keys.map((k) => Copy.load({ key: k, items, clock }));
  return { f: { clock, keys, copies, names }, removed };
}

export async function runAttack(copy: Copy, which: AttackName, o: { key: KeyPair; keyFile: string }): Promise<AttackOutcome> {
  const [no, title, tried] = TITLES[which];
  const r = new Report(no, title, tried);
  const { f, removed } = fixture(copy, o.key, o.keyFile, which === 'removed');
  if (which === 'old') await changedEntry(f, 0, r);
  if (which === 'one') await oneSignature(f, 0, r);
  if (which === 'maker') await makerOrder(f, 0, r);
  if (which === 'removed') {
    if (removed < 0) {
      return { which, ok: false, tried, copies: 0, refusedBy: 0, lines: [{ copy: 'This computer', did: 'holds the key of no removed member of this group, so this test cannot run here.' }] };
    }
    await removedKey(f, removed, r);
  }
  const res = r.done();
  const lines = res.copies;
  return { which, ok: res.ok, tried, copies: lines.length, refusedBy: lines.filter((l) => l.did.startsWith('Refused')).length, lines };
}

export function helperTrySign(copy: Copy, proposal: string, o: { key: KeyPair; keyFile: string }) {
  const v = copy.view();
  const store = new FileKeyStore(o.keyFile);
  const helper = v.members.find((m) => m.helper && m.status === 'member' && store.get(m.id));
  if (!helper) return { refused: false, copies: 0, refusedBy: 0, reason: 'This group has no helper whose key is on this computer.' };
  const { f } = fixture(copy, o.key, o.keyFile, false);
  const helperCopy = Copy.load({ key: store.get(helper.id)!, items: copy.items(), clock: f.clock });
  const code = helperCopy.forceWrite({ kind: 'sign', proposal });
  let refusedBy = 0;
  let reason = '';
  for (const c of f.copies) {
    c.receive(helperCopy.items());
    const hit = c.refusals().find((x) => x.code === code);
    if (hit) {
      refusedBy++;
      reason = hit.reason;
    }
  }
  return { refused: refusedBy === f.copies.length, copies: f.copies.length, refusedBy, reason };
}
