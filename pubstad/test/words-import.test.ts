// pnpm words:export and pnpm words:import: the round trip, the quoting, and the failures.
import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { exportCsv, importCsv, parseCsv, parseWordsSource, keyOf, type KeyPart } from '../scripts/words-lib';
import { words } from '../src/words/en';

const EN = join(__dirname, '..', 'src', 'words', 'en.ts');
const source = readFileSync(EN, 'utf8');

/** Runs one of the scripts for real, with temporary files. */
function runScript(name: 'words-export' | 'words-import', args: string[]): { ok: boolean; out: string } {
  try {
    const out = execFileSync(process.execPath, ['--import', 'tsx', join(__dirname, '..', 'scripts', `${name}.ts`), ...args], {
      cwd: join(__dirname, '..'),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { ok: true, out };
  } catch (e) {
    const x = e as { stderr?: string; stdout?: string };
    return { ok: false, out: (x.stderr ?? '') + (x.stdout ?? '') };
  }
}

describe('the reader of en.ts', () => {
  it('finds exactly the words that the real object holds', () => {
    const real = new Set<string>();
    const walk = (v: unknown, p: KeyPart[]) => {
      if (typeof v === 'string' || typeof v === 'function') real.add(keyOf(p));
      else if (Array.isArray(v)) v.forEach((x, i) => walk(x, [...p, i]));
      else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, [...p, k]);
    };
    walk(words, []);
    const found = new Set(parseWordsSource(source).filter((n) => n.kind !== 'other').map((n) => n.key));
    // "shell.num" is the number formatter, written as a name and not as words
    real.delete('shell.num');
    expect(found).toEqual(real);
  });

  it('reads a string with its escapes, a label, a template and a function', () => {
    const src = `export const words = {
  a: { s: L('It\\'s a "label"'), t: "Two\\nlines", f: (k: number) => \`\${k} waiting for you\`, g: (m: boolean) => (m ? 'yes' : 'no') },
};`;
    const n = parseWordsSource(src);
    expect(n.map((x) => [x.key, x.kind, x.label, x.text])).toEqual([
      ['a.s', 'string', true, 'It\'s a "label"'],
      ['a.t', 'string', false, 'Two\nlines'],
      ['a.f', 'function', false, '${k} waiting for you'],
      ['a.g', 'function', false, "(m ? 'yes' : 'no')"],
    ]);
  });
});

describe('words:export', () => {
  const csv = exportCsv(source);
  const rows = parseCsv(csv);

  it('has 4 columns and one row for each word', () => {
    expect(rows[0]).toEqual(['key', 'words', 'screen', 'type']);
    expect(rows.every((r) => r.length === 4)).toBe(true);
    expect(rows.length - 1).toBe(parseWordsSource(source).filter((n) => n.kind !== 'other').length);
  });

  it('names the screen from the section of the key, and marks a label or a sentence', () => {
    const row = (k: string) => rows.find((r) => r[0] === k)!;
    expect(row('shell.app')).toEqual(['shell.app', 'Pubstad', 'shell', 'label']);
    expect(row('shell.side.empty')[2]).toBe('shell');
    expect(row('shell.side.empty')[3]).toBe('sentence');
    expect(row('helper.noModel')[2]).toBe('helper');
    expect(new Set(rows.slice(1).map((r) => r[2]))).toEqual(
      new Set(['shell', 'outside', 'decide', 'talk', 'keep', 'record', 'helper', 'kits', 'settings', 'fresh', 'notify', 'study', 'updates'].filter((s) => rows.some((r) => r[2] === s))),
    );
  });

  it('writes the template of a function word as it is written in the source', () => {
    const w = rows.find((r) => r[0] === 'shell.side.waiting')!;
    expect(w[1]).toBe('${n(k)} waiting for your signature');
  });

  it('quotes a field that holds a comma, a quote or a line break, and reads it back', () => {
    const tricky = 'Say "hello", then\nstop';
    const text = [['key', 'words'], ['k', tricky], ['j', 'plain']].map((r) => r.map((f) => (/[",\n]/.test(f) ? '"' + f.replace(/"/g, '""') + '"' : f)).join(',')).join('\n');
    expect(parseCsv(text)).toEqual([['key', 'words'], ['k', tricky], ['j', 'plain']]);
    // the real export keeps its multi-line words in 1 field
    const line = rows.find((r) => r[0] === 'kits.constitution')!;
    expect(line[1]).toContain('\\n');
    expect(parseCsv(exportCsv(source))).toEqual(rows);
  });
});

describe('words:import', () => {
  it('changes nothing when the file holds the words as they are', () => {
    const r = importCsv(source, exportCsv(source));
    expect(r.errors).toEqual([]);
    expect(r.changed).toEqual([]);
    expect(r.source).toBe(source);
  });

  it('changes 1 string, 1 template and 1 label, and nothing else', () => {
    const rows = parseCsv(exportCsv(source));
    const set = (k: string, v: string) => (rows.find((r) => r[0] === k)![1] = v);
    set('helper.noModel', 'No model runs here, and the helper reads the record by fixed rules.');
    set('shell.side.waiting', '${n(k)} decisions wait for your signature');
    set('shell.app', "Pub's \"stad\"");
    const csv = rows.map((r) => r.map((f) => '"' + f.replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const r = importCsv(source, csv);
    expect(r.errors).toEqual([]);
    expect(r.changed.sort()).toEqual(['helper.noModel', 'shell.app', 'shell.side.waiting']);
    const before = new Map(parseWordsSource(source).map((n) => [n.key, n.text]));
    const after = new Map(parseWordsSource(r.source).map((n) => [n.key, n.text]));
    expect([...after.keys()]).toEqual([...before.keys()]);
    for (const [k, t] of after) {
      if (k === 'helper.noModel') expect(t).toBe('No model runs here, and the helper reads the record by fixed rules.');
      else if (k === 'shell.side.waiting') expect(t).toBe('${n(k)} decisions wait for your signature');
      else if (k === 'shell.app') expect(t).toBe('Pub\'s "stad"');
      else expect(t).toBe(before.get(k));
    }
    // the file outside the changed words is the same text
    const diffLines = r.source.split('\n').filter((l, i) => l !== source.split('\n')[i]);
    expect(diffLines.length).toBe(3);
  });

  it('fails on a missing key', () => {
    const rows = parseCsv(exportCsv(source));
    const csv = exportCsv(source).split('\n').filter((l) => !l.startsWith('shell.app,')).join('\n');
    expect(rows.some((r) => r[0] === 'shell.app')).toBe(true);
    const r = importCsv(source, csv);
    expect(r.errors).toEqual(['missing key shell.app']);
    expect(r.source).toBe(source);
  });

  it('fails on an unknown key', () => {
    const r = importCsv(source, exportCsv(source) + 'shell.nothing,Some words\n');
    expect(r.errors.join('\n')).toContain('unknown key shell.nothing');
    expect(r.source).toBe(source);
  });

  it('fails on a backtick in a template that would break the file', () => {
    const rows = parseCsv(exportCsv(source));
    rows.find((r) => r[0] === 'shell.side.waiting')![1] = 'a `broken` template';
    const csv = rows.map((r) => r.map((f) => '"' + f.replace(/"/g, '""') + '"').join(',')).join('\n');
    expect(importCsv(source, csv).errors.join('\n')).toContain('backtick');
  });
});

describe('the scripts, run for real on temporary copies', () => {
  it('export, change 1 string, import into a copy of en.ts, and the change lands', () => {
    const dir = mkdtempSync(join(tmpdir(), 'pubstad-words-'));
    const csvFile = join(dir, 'WORDS.csv');
    const enCopy = join(dir, 'en.ts');
    copyFileSync(EN, enCopy);

    const ex = runScript('words-export', [csvFile, EN]);
    expect(ex.ok).toBe(true);
    const csv = readFileSync(csvFile, 'utf8');
    expect(csv.split('\n')[0]).toBe('key,words,screen,type');

    writeFileSync(csvFile, csv.replace(/^helper\.noModel,.*$/m, 'helper.noModel,"This is a changed sentence, written in the sheet."'));
    const im = runScript('words-import', [csvFile, enCopy]);
    expect(im.ok).toBe(true);
    expect(im.out).toContain('helper.noModel');
    const changed = readFileSync(enCopy, 'utf8');
    expect(changed).toContain("noModel: 'This is a changed sentence, written in the sheet.'");
    expect(changed.split('\n').length).toBe(source.split('\n').length);
    expect(readFileSync(EN, 'utf8')).toBe(source);

    // a missing key and an unknown key both fail and leave the copy alone
    const bad1 = join(dir, 'missing.csv');
    writeFileSync(bad1, csv.split('\n').filter((l) => !l.startsWith('helper.noModel,')).join('\n'));
    const f1 = runScript('words-import', [bad1, enCopy]);
    expect(f1.ok).toBe(false);
    expect(f1.out).toContain('missing key helper.noModel');
    const bad2 = join(dir, 'unknown.csv');
    writeFileSync(bad2, csv + 'helper.nope,Words for a key that does not exist\n');
    const f2 = runScript('words-import', [bad2, enCopy]);
    expect(f2.ok).toBe(false);
    expect(f2.out).toContain('unknown key helper.nope');
    expect(readFileSync(enCopy, 'utf8')).toBe(changed);
  });
});
