// pnpm test:large: a group of 300 members and 10,000 entries on this Mac.
//   (a) it opens in under 5 seconds: read the saved items, Copy.load, and the first view(), as the app does when it opens a group
//   (b) a signature shows in under 1 second: 1 member signs an open proposal and the new view() shows the signature
// It builds the group with the public API of protocol0 and a clock it controls. It changes nothing in protocol0.
// When a target is missed it says which step is slow.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { Copy, FolderStore, TestClock, memberId, newKeyPair, publicOf, ready, type KeyPair } from 'protocol0';

// The real gate is 300 members and 10,000 entries. The environment values only make a smaller run for fixing this script.
const MEMBERS = Number(process.env.TEST_LARGE_MEMBERS ?? 300);
const ENTRIES = Number(process.env.TEST_LARGE_ENTRIES ?? 10_000);
const OPEN_LIMIT_MS = 5000;
const SIGN_LIMIT_MS = 1000;

/** A fixed series of numbers, so every run builds the same group. */
function rng(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
}

const ms = (x: number) => (x < 1000 ? `${Math.max(1, Math.round(x))} ms` : `${(x / 1000).toFixed(2)} seconds`);
const time = <T>(f: () => T): [T, number] => {
  const t = performance.now();
  const r = f();
  return [r, performance.now() - t];
};
const timeAsync = async <T>(f: () => Promise<T>): Promise<[T, number]> => {
  const t = performance.now();
  const r = await f();
  return [r, performance.now() - t];
};

async function main(): Promise<void> {
  await ready();
  const rand = rng(300);
  const clock = new TestClock();
  const keys: KeyPair[] = [];
  for (let i = 0; i < MEMBERS; i++) keys.push(newKeyPair());
  const me = keys[0];

  console.log(`Building a group of ${MEMBERS} members with ${ENTRIES.toLocaleString('en-US')} entries (this takes a while, it is not timed).`);
  const built = performance.now();
  const copy = Copy.start({
    key: me,
    me: { name: 'Member 1' },
    name: 'Large group',
    clock,
    founders: keys.slice(1).map((k, i) => ({ name: `Member ${i + 2}`, key: publicOf(k) })),
    subchats: [{ id: 'main', name: 'General' }],
    constitutionText: 'Every member has 1 signature.',
    rulesText: 'No rules yet.',
  });
  const size = copy.view().members.filter((m) => m.status === 'member').length;
  if (size !== MEMBERS) throw new Error(`the group has ${size} members, not ${MEMBERS}`);

  // 15 posts, 1 proposal and 9 signatures make 25 entries. Member 1 (this computer) never signs while building.
  let written = copy.items().length;
  let round = 0;
  while (written < ENTRIES) {
    for (let i = 0; i < 15 && written < ENTRIES; i++) {
      clock.advance(20_000);
      copy.actAs(keys[1 + Math.floor(rand() * (MEMBERS - 1))]).post({ subchat: 'main', text: `Post ${written} of the large group.` });
      written++;
    }
    if (written >= ENTRIES) break;
    clock.advance(20_000);
    const authorAt = 1 + Math.floor(rand() * (MEMBERS - 1));
    const code = copy.actAs(keys[authorAt]).propose({ change: { type: 'page', page: 'rules', content: `Rule text ${round}` }, title: `Rule change ${round}` });
    written++;
    const signers = new Set<number>();
    while (signers.size < 9) {
      const k = 1 + Math.floor(rand() * (MEMBERS - 1));
      if (k !== authorAt) signers.add(k);
    }
    for (const k of signers) {
      if (written >= ENTRIES) break;
      clock.advance(20_000);
      copy.actAs(keys[k]).sign(code);
      written++;
    }
    round++;
  }
  const items = copy.items();
  console.log(`Built ${items.length.toLocaleString('en-US')} entries and ${round} proposals in ${ms(performance.now() - built)}.`);
  if (items.length < ENTRIES) throw new Error(`the group holds ${items.length} entries, fewer than ${ENTRIES}`);

  // Save as the app saves: 1 file for each entry in a folder.
  const dir = mkdtempSync(join(tmpdir(), 'pubstad-large-'));
  try {
    const folder = new FolderStore(dir);
    folder.save(copy);
    const id = copy.id;

    // ----- (a) open the group
    const reopen = new TestClock(clock.peek() + 60_000);
    const [pulled, tPull] = await timeAsync(() => folder.pull(id, 0));
    const [opened, tLoad] = time(() => Copy.load({ key: me, items: pulled.items, clock: reopen }));
    const [view, tView] = time(() => opened.view());
    const tOpen = tPull + tLoad + tView;
    // the speed counts only if the copy really took in the whole record
    if (opened.items().length !== items.length) throw new Error(`the opened copy holds ${opened.items().length} entries, not ${items.length}`);
    if (opened.refusals().length) throw new Error(`the opened copy refused ${opened.refusals().length} entries`);
    const open = view.proposals.filter((p) => p.status === 'open');
    console.log(`\nThe group opened: ${view.members.length} members, ${pulled.items.length.toLocaleString('en-US')} entries, ${view.proposals.length} proposals (${open.length} open).`);

    // ----- (b) a signature
    const myId = view.me.id ?? memberId(me.sign.pub);
    const target = open.find((p) => !p.signers.includes(myId));
    if (!target) throw new Error('no open proposal waits for the signature of member 1');
    const before = target.count;
    const [, tSign] = time(() => opened.sign(target.code));
    const [after, tShow] = time(() => opened.view());
    const shown = after.proposals.find((p) => p.code === target.code);
    if (!shown || !shown.signers.includes(myId) || shown.count !== before + 1) throw new Error(`the new view does not show the signature (found: ${JSON.stringify(shown && { count: shown.count, before, status: shown.status, mine: shown.signers.includes(myId) })})`);
    const tSignature = tSign + tShow;
    // What the app also does after a signature: it saves the copy to its folder.
    const [, tSave] = time(() => folder.save(opened));

    console.log('\nTimes measured on this computer:');
    console.log(`  Opening the group: ${ms(tOpen)} (limit ${ms(OPEN_LIMIT_MS)})`);
    console.log(`    reading the ${pulled.items.length.toLocaleString('en-US')} saved items from the folder: ${ms(tPull)}`);
    console.log(`    loading them in protocol0, which checks every entry and signature: ${ms(tLoad)}`);
    console.log(`    the first view, which runs the rules over the whole record: ${ms(tView)}`);
    console.log(`  A signature: ${ms(tSignature)} (limit ${ms(SIGN_LIMIT_MS)})`);
    console.log(`    writing and checking the signature: ${ms(tSign)}`);
    console.log(`    the new view that shows it: ${ms(tShow)}`);
    console.log(`  Also measured, the save that the app does after a signature: ${ms(tSave)}`);

    const misses: string[] = [];
    if (tOpen > OPEN_LIMIT_MS) {
      const slow = [['reading the saved items', tPull], ['loading and checking entries and signatures', tLoad], ['the first view (the rules over the record)', tView]].sort((a, b) => (b[1] as number) - (a[1] as number))[0];
      misses.push(`Opening took ${ms(tOpen)}, over ${ms(OPEN_LIMIT_MS)}. The slowest step is ${slow[0]}: ${ms(slow[1] as number)}.`);
    }
    if (tSignature > SIGN_LIMIT_MS) {
      const slow = tSign >= tShow ? ['writing and checking the signature', tSign] : ['the new view', tShow];
      misses.push(`A signature took ${ms(tSignature)}, over ${ms(SIGN_LIMIT_MS)}. The slowest step is ${slow[0]}: ${ms(slow[1] as number)}.`);
    }
    if (misses.length) {
      console.log('\ntest:large FAILED');
      for (const m of misses) console.log('  ' + m);
      process.exitCode = 1;
    } else {
      console.log(`\ntest:large passed: ${MEMBERS} members and ${items.length.toLocaleString('en-US')} entries open in ${ms(tOpen)} and a signature shows in ${ms(tSignature)}.`);
    }
    if (tSignature + tSave > SIGN_LIMIT_MS) console.log(`  Note: with the save that the app does after a signature, the whole step takes ${ms(tSignature + tSave)}.`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

main().catch((e) => {
  console.error('test:large could not run: ' + (e as Error).message);
  process.exit(1);
});
