// The word check (pnpm check:words), tested on small made-up word objects.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkWords, checkText, scanSource, sampleArguments, type Failure } from '../scripts/words-lib';
import { words, isLabel as realIsLabel } from '../src/words/en';

/** Builds a tiny words object where the strings named in `labels` count as labels. */
function run(obj: unknown, labels: unknown[] = [], source?: string): Failure[] {
  return checkWords(obj, { isLabel: (x) => labels.includes(x), source });
}
const rules = (f: Failure[]) => f.map((x) => `${x.key}:${x.rule}`);
/** The name of an AI model that no word may hold, written in 2 parts so this file holds no copy of it. */
const AI = 'Cla' + 'ude';
const ai = AI.toLowerCase();

describe('check:words rules', () => {
  it('a label passes with 2 words', () => {
    expect(run({ a: 'Open group' }, ['Open group'])).toEqual([]);
  });

  it('a sentence of 5 words fails, a sentence of 6 words passes', () => {
    expect(rules(run({ a: 'One two three four five' }))).toEqual(['a:short']);
    expect(run({ a: 'One two three four five six' })).toEqual([]);
  });

  it('a colon in a sentence fails, in a label it passes', () => {
    expect(rules(run({ a: 'This sentence has a colon: here it is' }))).toEqual(['a:colon']);
    expect(run({ a: 'Step 1: start' }, ['Step 1: start'])).toEqual([]);
  });

  it('a question mark in a sentence fails', () => {
    expect(rules(run({ a: 'Do you want to leave this group now?' }))).toEqual(['a:question']);
  });

  it('a dash fails anywhere, in a sentence and in a label', () => {
    expect(rules(run({ a: 'This is a sentence \u2014 with an em dash inside' }))).toEqual(['a:dash']);
    expect(rules(run({ a: 'Start \u2013 now' }, ['Start \u2013 now']))).toEqual(['a:dash']);
    expect(rules(run({ a: 'Start\u2014now' }, ['Start\u2014now']))).toEqual(['a:dash']);
  });

  it('the name of the AI model fails anywhere, in any case', () => {
    expect(rules(run({ a: AI }, [AI]))).toEqual([`a:banned:${ai}`]);
    expect(rules(run({ a: `This sentence names ${ai} in the middle` }))).toEqual([`a:banned:${ai}`]);
  });

  it('just, simply, actually and honest fail as whole words only', () => {
    for (const w of ['just', 'simply', 'actually', 'honest', 'Just']) {
      expect(rules(run({ a: w }, [w]))).toEqual([`a:banned:${w.toLowerCase()}`]);
    }
    // parts of other words are fine
    expect(run({ a: 'Adjust', b: 'Justice', c: 'Honesty' }, ['Adjust', 'Justice', 'Honesty'])).toEqual([]);
  });

  it('walks nested objects and lists and names each failure by its key path', () => {
    const f = run({ a: { b: ['One two three four five six', 'short'] } });
    expect(rules(f)).toEqual(['a.b[1]:short']);
  });

  it('a function word is called with samples and its text is checked', () => {
    const ok = (no: number, name: string) => `Decision ${no} was written by ${name} today`;
    const bad = (no: number) => `Decision ${no}.`;
    expect(run({ ok })).toEqual([]);
    expect(rules(run({ bad }))).toEqual(['bad:short']);
  });

  it('a function marked as a label skips the sentence rules but not the others', () => {
    const lab = (k: number) => `${k} waiting`;
    const dash = (k: number) => `${k} \u2014 waiting`;
    expect(run({ lab }, [lab])).toEqual([]);
    expect(rules(run({ dash }, [dash]))).toEqual(['dash:dash']);
  });

  it('every branch of a function is checked, as the samples reach both values of a boolean', () => {
    const f = (mine: boolean) => (mine ? 'You signed this decision already today' : 'No');
    expect(rules(run({ f }))).toEqual(['f:short']);
  });

  it('a function that throws is reported with its key', () => {
    const boom = (k: number) => {
      if (k >= 0) throw new Error('boom');
      return 'never reached by the sample values here';
    };
    const f = run({ boom });
    expect(rules(f)).toEqual(['boom:call']);
    expect(f[0].why).toContain('boom');
  });

  it('a function that returns a list is checked text by text', () => {
    const f = (k: number) => [`Line ${k} has enough words to pass`, 'Short'];
    expect(rules(run({ f }))).toEqual(['f:short']);
  });

  it('a failure is reported once per word and rule', () => {
    const f = (k: number, name: string) => `${name} ${k}`;
    expect(run({ f })).toHaveLength(1);
  });
});

describe('check:words reads the written types of a function', () => {
  const source = `
export const words = {
  a: {
    phase: (o: { phase: 'pause' | 'appeal'; mine: boolean }) => (o.phase === 'pause' ? 'The pause is on for this group.' : 'Ok'),
  },
};`;
  it('calls the function with every value of a union and a boolean', () => {
    const phase = (o: { phase: string; mine: boolean }) => (o.phase === 'pause' ? 'The pause is on for this group.' : 'Ok');
    // only the "appeal" branch is short, and only a sample that follows the written type reaches it
    expect(rules(run({ a: { phase } }, [], source))).toEqual(['a.phase:short']);
  });

  it('sampleArguments reads names and types', () => {
    const lists = sampleArguments((a: number, b: string) => a + b, 'a: number, b: string');
    expect(lists[0]).toEqual([12, 'Anna']);
    expect(lists.length).toBeGreaterThan(2);
  });
});

describe('check:words reads the source text', () => {
  it('finds a dash inside a template and a banned word inside a template', () => {
    const src = 'export const words = {\n  a: (k: number) => `${k} items ' + '\u2014' + ' and just more`,\n};\n';
    const hits = scanSource(src).map((h) => h.rule);
    expect(hits).toContain('dash');
    expect(hits).toContain('banned:just');
  });

  it('does not count a banned word in a comment, but does count a dash in a comment', () => {
    const src = '// just a note\n// a ' + '\u2013' + ' dash\nexport const words = { a: "fine" };\n';
    const hits = scanSource(src).map((h) => h.rule);
    expect(hits).not.toContain('banned:just');
    expect(hits).toContain('dash');
  });

  it('puts a source finding under the key of its word, once', () => {
    const src = 'export const words = {\n  a: (k: number) => `${k} items are here for ` + (k > 1 ? \'just you\' : \'you\'),\n};\n';
    const a = (k: number) => `${k} items are here for ` + (k > 1 ? 'just you' : 'you');
    const f = run({ a }, [], src);
    const keys = rules(f);
    expect(keys.filter((x) => x === 'a:banned:just')).toHaveLength(1);
  });
});

describe('checkText', () => {
  it('counts words by spaces, a line break counts as a space', () => {
    expect(checkText('k', 'one two three\nfour five six', false)).toEqual([]);
  });
});

describe('the real words file', () => {
  it('has labels marked with L, and the check runs over all of it without a thrown call', () => {
    expect(realIsLabel(words.shell.app)).toBe(true);
    // every failure of the real words is a rule failure, never a function that throws
    const source = readFileSync(join(__dirname, '..', 'src', 'words', 'en.ts'), 'utf8');
    const f = checkWords(words, { isLabel: realIsLabel, source });
    expect(f.filter((x) => x.rule === 'call')).toEqual([]);
  });
});
