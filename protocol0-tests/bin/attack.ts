// pnpm attack: runs the 17 attacks and prints a table for a reader who does not code.
import { ATTACKS } from '../src/attacks.js';

const W = [26, 44, 70];

function wrap(text: string, width: number): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      if ((line + ' ' + word).trim().length > width) {
        if (line) out.push(line);
        line = word;
      } else line = (line + ' ' + word).trim();
    }
    out.push(line);
  }
  return out;
}

function row(cells: string[]): string {
  const cols = cells.map((c, i) => wrap(c, W[i]));
  const h = Math.max(...cols.map((c) => c.length));
  const lines: string[] = [];
  for (let k = 0; k < h; k++) lines.push('| ' + cols.map((c, i) => (c[k] ?? '').padEnd(W[i])).join(' | ') + ' |');
  return lines.join('\n');
}

const rule = '+' + W.map((w) => '-'.repeat(w + 2)).join('+') + '+';
console.log(`protocol0: the ${ATTACKS.length} attack tests\n`);
console.log(rule);
console.log(row(['The test', 'What was tried', 'What every copy did']));
console.log(rule.replace(/-/g, '='));
let passed = 0;
for (const run of ATTACKS) {
  let cells: string[];
  try {
    const r = await run();
    if (r.ok) passed++;
    const did = r.copies.map((c) => `${c.copy}: ${c.did}`).join('\n');
    cells = [`${r.no}. ${r.title}\n\n${r.ok ? 'Held' : 'BROKEN'} (${r.checks.filter((c) => c.ok).length} of ${r.checks.length} checks)`, r.tried, did];
  } catch (e) {
    cells = [`${ATTACKS.indexOf(run) + 1}. could not run`, '', String((e as Error).message)];
  }
  console.log(row(cells));
  console.log(rule);
}
console.log(`\n${passed} of ${ATTACKS.length} attacks were refused as the rules say.`);
process.exit(passed === ATTACKS.length ? 0 : 1);
