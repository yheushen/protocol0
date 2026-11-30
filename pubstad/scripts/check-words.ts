// pnpm check:words (C4): checks every word of the app against the writing rules.
// It fails on a dash, on the banned words, and on a sentence with a colon, a question mark or fewer than 6 words.
// The logic sits in words-lib.ts, with unit tests in test/check-words.test.ts.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { words, isLabel } from '../src/words/en';
import { checkWords } from './words-lib';

function main(): void {
  const source = readFileSync(join(__dirname, '..', 'src', 'words', 'en.ts'), 'utf8');
  const failures = checkWords(words, { isLabel, source });
  for (const f of failures) {
    console.log(`${f.key}: ${f.why}${f.text ? `\n    "${f.text.replace(/\n/g, '\\n')}"` : ''}`);
  }
  const keys = new Set(failures.map((f) => f.key));
  if (failures.length) {
    console.log(`\ncheck:words FAILED with ${failures.length} failure${failures.length === 1 ? '' : 's'} in ${keys.size} word${keys.size === 1 ? '' : 's'}.`);
    process.exit(1);
  }
  console.log('check:words passed: every word follows the writing rules.');
}

main();
