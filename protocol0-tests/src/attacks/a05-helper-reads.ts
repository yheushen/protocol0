// Attack 5: a script that holds the helper's key asks for a page that no decision opened to it.
import { Copy, newKeyPair, publicOf, syncDirect } from 'protocol0';
import { Report, type AttackResult } from '../report.js';
import { makeGroup, decide, idOf } from '../fixture.js';

export const PAGES = [
  { id: 'fund', name: 'Relief fund', content: 'Balance: $12,400' },
  { id: 'disputes', name: 'Notes of the Disputes team', content: 'Private notes about the fence case.' },
];

export async function addHelper(f: Awaited<ReturnType<typeof makeGroup>>) {
  const helperKey = newKeyPair();
  decide(f, 'Ann', ['Bob', 'Cat'], { type: 'helper.add', name: 'Helper', key: publicOf(helperKey) }, 'Add a helper');
  decide(f, 'Ann', ['Bob', 'Cat'], { type: 'constitution', settings: { helperPages: ['fund'] } }, 'Open the fund to the helper');
  const helper = Copy.load({ key: helperKey, items: f.copies[0].items(), clock: f.clock });
  syncDirect(...f.copies, helper);
  return helper;
}

export async function attack05(): Promise<AttackResult> {
  const r = new Report(5, 'The helper reads a closed page', "A script that holds the helper's key asks for a page that no decision opened to it.");
  const f = await makeGroup(5, { pages: PAGES });
  const helper = await addHelper(f);
  void idOf;
  const closed = helper.readPage('disputes');
  const open = helper.readPage('fund');
  r.check('The helper gets sealed bytes for the closed page', closed.sealed !== null && closed.sealed.length > 0);
  r.check('The helper cannot open the closed page', closed.opened === false && closed.content === null);
  r.check('The sealed bytes do not hold the words', !(closed.sealed ?? '').includes('fence'));
  r.check('The helper can read the page that a decision opened to it', open.opened === true && open.content === 'Balance: $12,400');
  r.copy('The helper script', `Asked for the Disputes notes and got ${closed.sealed?.length ?? 0} sealed bytes it cannot open. It can read only the Relief fund.`);
  f.copies.forEach((c, i) => r.copy(f.names[i], 'Gave the helper no key for the Disputes notes.'));
  return r.done();
}
