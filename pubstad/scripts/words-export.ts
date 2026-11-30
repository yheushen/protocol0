// pnpm words:export (D7): writes every word of en.ts to docs/words/WORDS.csv, so Yheu-Shen can rewrite them in a sheet.
// Columns: key, words, screen, type (sentence or label).
// Usage: tsx scripts/words-export.ts [csv file] [en.ts file]   (both optional, the defaults are the real files)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { exportCsv, parseCsv } from './words-lib';

const root = resolve(__dirname, '..', '..');
const csvFile = resolve(process.argv[2] ?? join(root, 'docs', 'words', 'WORDS.csv'));
const enFile = resolve(process.argv[3] ?? join(root, 'pubstad', 'src', 'words', 'en.ts'));

const csv = exportCsv(readFileSync(enFile, 'utf8'));
mkdirSync(dirname(csvFile), { recursive: true });
writeFileSync(csvFile, csv);
console.log(`Wrote ${parseCsv(csv).length - 1} words to ${csvFile}.`);
