// pnpm words:import (D7): reads docs/words/WORDS.csv back into pubstad/src/words/en.ts.
// It changes only the text of the words that differ. It stops with an error, and changes nothing,
// when a key of the file does not exist in en.ts or a key of en.ts is missing from the file.
// Usage: tsx scripts/words-import.ts [csv file] [en.ts file]   (both optional, the defaults are the real files)
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { importCsv } from './words-lib';

const root = resolve(__dirname, '..', '..');
const csvFile = resolve(process.argv[2] ?? join(root, 'docs', 'words', 'WORDS.csv'));
const enFile = resolve(process.argv[3] ?? join(root, 'pubstad', 'src', 'words', 'en.ts'));

const result = importCsv(readFileSync(enFile, 'utf8'), readFileSync(csvFile, 'utf8'));
if (result.errors.length) {
  for (const e of result.errors) console.error('words:import failed: ' + e);
  console.error('Nothing was changed.');
  process.exit(1);
}
if (result.changed.length) writeFileSync(enFile, result.source);
console.log(
  result.changed.length
    ? `Changed ${result.changed.length} word${result.changed.length === 1 ? '' : 's'} in ${enFile}:\n  ${result.changed.join('\n  ')}`
    : 'No word differs, so en.ts stays as it is.',
);
