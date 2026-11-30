// The logic behind pnpm check:words, pnpm words:export and pnpm words:import.
// It has 2 halves that share 1 idea: a word has a key path such as shell.side.waiting.
//   1. A small reader of the source of en.ts (parseWordsSource). It finds every word, whether
//      it sits inside L(...), where its text starts and ends, and the parameters of a function.
//      Export and import work on the source text, so what Yheu-Shen edits stays what he sees.
//   2. The word check (checkWords). It walks the real `words` object and tests every text,
//      calling each function word with sample arguments.

// ---------------------------------------------------------------- the reader of the source

export type KeyPart = string | number;

export interface WordNode {
  /** The key path as written in a CSV file, for example shell.side.waiting or shell.signed.what["member.add"]. */
  key: string;
  path: KeyPart[];
  kind: 'string' | 'template' | 'function' | 'other';
  /** True when the word is marked with L(...) (a title, label, menu name or button). */
  label: boolean;
  /** Where the text sits in the source, from the first to one past the last character of the text. */
  textStart: number;
  textEnd: number;
  /** The text. For a string: the words with escapes decoded. For a template, or a function: as written in the source. */
  text: string;
  /** For a string: the quote that wraps it. */
  quote?: "'" | '"' | '`';
  /** For a function: the text of its parameters, with their types. */
  params?: string;
  /** For a function: 'template' when the body is 1 template, else 'expression'. */
  body?: 'template' | 'expression';
}

const IDENT = /^[A-Za-z_$][\w$]*$/;

export function keyOf(path: KeyPart[]): string {
  let out = '';
  for (const p of path) {
    if (typeof p === 'number') out += `[${p}]`;
    else if (IDENT.test(p)) out += (out ? '.' : '') + p;
    else out += `[${JSON.stringify(p)}]`;
  }
  return out;
}

/** The section of a key: its first part. */
export const sectionOf = (key: string): string => key.split(/[.[]/)[0];

class Reader {
  nodes: WordNode[] = [];
  constructor(readonly s: string) {}

  fail(i: number, why: string): never {
    const line = this.s.slice(0, i).split('\n').length;
    throw new Error(`en.ts line ${line}: ${why}`);
  }

  /** Skips spaces and comments. */
  ws(i: number): number {
    const s = this.s;
    for (;;) {
      while (i < s.length && /\s/.test(s[i])) i++;
      if (s.startsWith('//', i)) {
        while (i < s.length && s[i] !== '\n') i++;
      } else if (s.startsWith('/*', i)) {
        const e = s.indexOf('*/', i + 2);
        if (e < 0) this.fail(i, 'a comment never ends');
        i = e + 2;
      } else return i;
    }
  }

  /** At a ' or " : returns the index after the closing quote. */
  string(i: number): number {
    const q = this.s[i];
    let j = i + 1;
    while (j < this.s.length && this.s[j] !== q) {
      if (this.s[j] === '\\') j++;
      else if (this.s[j] === '\n') this.fail(i, 'a string never ends');
      j++;
    }
    if (j >= this.s.length) this.fail(i, 'a string never ends');
    return j + 1;
  }

  /** At a backtick: returns the index after the closing backtick. */
  template(i: number): number {
    let j = i + 1;
    while (j < this.s.length && this.s[j] !== '`') {
      if (this.s[j] === '\\') j += 2;
      else if (this.s[j] === '$' && this.s[j + 1] === '{') j = this.balanced(j + 1);
      else j++;
    }
    if (j >= this.s.length) this.fail(i, 'a template never ends');
    return j + 1;
  }

  /** At ( [ or { : returns the index after the matching closer. */
  balanced(i: number): number {
    const s = this.s;
    const close: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
    const stack = [close[s[i]]];
    let j = i + 1;
    while (j < s.length && stack.length) {
      const c = s[j];
      if (c === "'" || c === '"') j = this.string(j);
      else if (c === '`') j = this.template(j);
      else if (s.startsWith('//', j) || s.startsWith('/*', j)) j = this.ws(j);
      else if (c in close) {
        stack.push(close[c]);
        j++;
      } else if (c === stack[stack.length - 1]) {
        stack.pop();
        j++;
      } else j++;
    }
    if (stack.length) this.fail(i, 'a bracket is never closed');
    return j;
  }

  /** From the start of an expression: returns the index of the comma or closer that ends it. */
  exprEnd(i: number): number {
    const s = this.s;
    let j = i;
    let angle = 0;
    while (j < s.length) {
      const c = s[j];
      if (c === "'" || c === '"') j = this.string(j);
      else if (c === '`') j = this.template(j);
      else if (s.startsWith('//', j) || s.startsWith('/*', j)) j = this.ws(j);
      else if (c === '(' || c === '[' || c === '{') j = this.balanced(j);
      else if (c === ')' || c === ']' || c === '}') return j;
      else if (c === ',' && angle === 0) return j;
      else if (c === 'a' && s.startsWith('as ', j) && /[\s)]/.test(s[j - 1] ?? ' ')) {
        // "as Record<string, string>": the comma inside the angle brackets does not end the value
        j += 3;
        let angle = 0;
        while (j < s.length) {
          const d = s[j];
          if (d === '(' || d === '[' || d === '{') {
            j = this.balanced(j);
            continue;
          }
          if (d === '<') angle++;
          else if (d === '>' && s[j - 1] !== '=') angle--;
          else if (angle <= 0 && (d === ',' || d === ')' || d === ']' || d === '}')) break;
          j++;
        }
      } else j++;
    }
    return j;
  }

  trimEnd(start: number, end: number): number {
    while (end > start && /\s/.test(this.s[end - 1])) end--;
    return end;
  }

  /** Parses a value. Returns the index after it. */
  value(i: number, path: KeyPart[], label: boolean): number {
    const s = this.s;
    i = this.ws(i);
    const c = s[i];
    let end: number;
    if (c === 'L' && /^L\s*\(/.test(s.slice(i, i + 20)) && !/[\w$]/.test(s[i - 1] ?? ' ')) {
      let j = this.ws(i + 1);
      j = this.ws(j + 1);
      j = this.value(j, path, true);
      j = this.ws(j);
      if (s[j] === ',') j = this.ws(j + 1);
      if (s[j] !== ')') this.fail(j, 'L( is not closed where expected');
      end = j + 1;
    } else if (c === '{') {
      let j = this.ws(i + 1);
      while (s[j] !== '}') {
        if (j >= s.length) this.fail(i, 'an object is never closed');
        let key: string;
        if (s[j] === "'" || s[j] === '"') {
          const e = this.string(j);
          key = decodeString(s.slice(j + 1, e - 1));
          j = e;
        } else {
          const m = /^[A-Za-z_$][\w$]*|^\d+/.exec(s.slice(j, j + 80));
          if (!m) this.fail(j, 'a key is not a name or a string (spreads and computed keys are not supported)');
          key = m[0];
          j += key.length;
        }
        j = this.ws(j);
        if (s[j] !== ':') this.fail(j, `expected ":" after the key ${key}`);
        j = this.value(j + 1, [...path, key], label);
        j = this.ws(j);
        if (s[j] === ',') j = this.ws(j + 1);
      }
      end = j + 1;
    } else if (c === '[') {
      let j = this.ws(i + 1);
      let n = 0;
      while (s[j] !== ']') {
        if (j >= s.length) this.fail(i, 'a list is never closed');
        j = this.value(j, [...path, n++], label);
        j = this.ws(j);
        if (s[j] === ',') j = this.ws(j + 1);
      }
      end = j + 1;
    } else if (c === "'" || c === '"' || c === '`') {
      const e = c === '`' ? this.template(i) : this.string(i);
      const after = this.ws(e);
      if (/[,)\]}]/.test(s[after] ?? '}') || after >= s.length || s.startsWith('as ', after)) {
        const raw = s.slice(i + 1, e - 1);
        this.add({ path, kind: c === '`' ? 'template' : 'string', label, textStart: i + 1, textEnd: e - 1, text: c === '`' ? raw : decodeString(raw), quote: c });
        end = e;
      } else {
        end = this.exprEnd(i);
        this.add({ path, kind: 'other', label, textStart: i, textEnd: this.trimEnd(i, end), text: s.slice(i, this.trimEnd(i, end)) });
      }
    } else {
      const fn = this.arrow(i);
      if (fn) {
        const bodyStart = this.ws(fn.arrowEnd);
        end = this.exprEnd(bodyStart);
        const bodyEnd = this.trimEnd(bodyStart, end);
        let ts = bodyStart;
        let te = bodyEnd;
        let body: 'template' | 'expression' = 'expression';
        // 1 template, with or without 1 pair of parentheses around it
        for (const wrapped of [false, true]) {
          const a = wrapped ? this.ws(bodyStart + 1) : bodyStart;
          if (s[bodyStart] !== (wrapped ? '(' : '`') || s[a] !== '`') continue;
          const e = this.template(a);
          if (wrapped ? this.ws(e) === bodyEnd - 1 && s[bodyEnd - 1] === ')' : e === bodyEnd) {
            ts = a + 1;
            te = e - 1;
            body = 'template';
            break;
          }
        }
        this.add({ path, kind: 'function', label, textStart: ts, textEnd: te, text: s.slice(ts, te), params: fn.params, body });
      } else {
        end = this.exprEnd(i);
        const te = this.trimEnd(i, end);
        this.add({ path, kind: 'other', label, textStart: i, textEnd: te, text: s.slice(i, te) });
      }
    }
    // "as Record<string, string>" after a value
    let j = this.ws(end);
    if (s.startsWith('as ', j)) j = this.exprEnd(j);
    else j = end;
    return j;
  }

  /** Is this an arrow function? Gives its parameters and the index after "=>". */
  arrow(i: number): { params: string; arrowEnd: number } | null {
    const s = this.s;
    const word = /^([A-Za-z_$][\w$]*)\s*=>/.exec(s.slice(i, i + 80));
    if (word) return { params: word[1], arrowEnd: i + word[0].length };
    if (s[i] !== '(') return null;
    const close = this.balanced(i);
    let j = this.ws(close);
    if (s[j] === ':') {
      // a return type, such as ": boolean =>"
      const m = /^[^=]*=>/.exec(s.slice(j, j + 200));
      if (!m) return null;
      return { params: s.slice(i + 1, close - 1), arrowEnd: j + m[0].length };
    }
    if (s.startsWith('=>', j)) return { params: s.slice(i + 1, close - 1), arrowEnd: j + 2 };
    return null;
  }

  add(n: Omit<WordNode, 'key'>): void {
    const key = keyOf(n.path);
    if (this.nodes.some((x) => x.key === key)) this.fail(n.textStart, `the key ${key} appears twice`);
    this.nodes.push({ ...n, key });
  }
}

/** Reads the source text of en.ts. Returns every word (string, template, function) in the order of the file. */
export function parseWordsSource(source: string): WordNode[] {
  const m = /export const words = /.exec(source);
  if (!m) throw new Error('en.ts holds no "export const words = " object');
  const r = new Reader(source);
  r.value(m.index + m[0].length, [], false);
  return r.nodes;
}

const ESCAPES: Record<string, string> = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', '0': '\0' };

/** The words of a string literal: the escapes decoded. */
export function decodeString(raw: string): string {
  return raw.replace(/\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|\r?\n|[\s\S])/g, (_m, e: string) => {
    if (e.startsWith('u{')) return String.fromCodePoint(parseInt(e.slice(2, -1), 16));
    if (e[0] === 'u' && e.length === 5) return String.fromCharCode(parseInt(e.slice(1), 16));
    if (e[0] === 'x' && e.length === 3) return String.fromCharCode(parseInt(e.slice(1), 16));
    if (e === '\n' || e === '\r\n') return '';
    return ESCAPES[e] ?? e;
  });
}

/** Writes words as the inside of a string literal with the given quote. */
export function encodeString(text: string, quote: "'" | '"'): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(new RegExp(quote, 'g'), '\\' + quote)
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n');
}

// ---------------------------------------------------------------- the CSV file

export const CSV_HEAD = ['key', 'words', 'screen', 'type'];

function csvField(v: string): string {
  return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
}

/** The words of en.ts as a CSV text: key, words, screen, type (sentence or label). */
export function exportCsv(source: string): string {
  const rows = parseWordsSource(source)
    .filter((n) => n.kind !== 'other')
    .map((n) => [n.key, n.text, sectionOf(n.key), n.label ? 'label' : 'sentence']);
  return [CSV_HEAD, ...rows].map((r) => r.map(csvField).join(',')).join('\n') + '\n';
}

/** Reads CSV text into rows. Handles quotes, doubled quotes and line breaks inside quotes. */
export function parseCsv(text: string): string[][] {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  let any = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += c;
    } else if (c === '"' && field === '') {
      quoted = true;
      any = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
      any = true;
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      if (any || field !== '') {
        row.push(field);
        rows.push(row);
      }
      row = [];
      field = '';
      any = false;
    } else {
      field += c;
      any = true;
    }
  }
  if (quoted) throw new Error('the CSV file has a quote that never closes');
  if (any || field !== '') {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

export interface ImportResult {
  source: string;
  changed: string[];
  errors: string[];
}

/** Puts the words of a CSV text back into the source of en.ts. Fails (errors, no source change) on a missing or an unknown key. */
export function importCsv(source: string, csv: string): ImportResult {
  const nodes = parseWordsSource(source).filter((n) => n.kind !== 'other');
  const byKey = new Map(nodes.map((n) => [n.key, n]));
  const errors: string[] = [];
  const rows = parseCsv(csv);
  const head = rows.shift() ?? [];
  if (head[0] !== 'key' || head[1] !== 'words') errors.push('the first line of the CSV file must start with "key,words"');
  const seen = new Set<string>();
  const next = new Map<string, string>();
  rows.forEach((r, i) => {
    const line = i + 2;
    if (r.length < 2) {
      errors.push(`line ${line}: the row has no words column`);
      return;
    }
    const key = r[0];
    if (!byKey.has(key)) errors.push(`line ${line}: unknown key ${key}`);
    else if (seen.has(key)) errors.push(`line ${line}: the key ${key} appears twice`);
    else {
      seen.add(key);
      next.set(key, r[1].replace(/\r\n?/g, '\n'));
    }
  });
  for (const n of nodes) if (!seen.has(n.key)) errors.push(`missing key ${n.key}`);
  if (errors.length) return { source, changed: [], errors };

  const edits: { n: WordNode; text: string }[] = [];
  for (const n of nodes) {
    const t = next.get(n.key)!;
    if (t === n.text.replace(/\r\n?/g, '\n')) continue;
    if (n.kind === 'template' || (n.kind === 'function' && n.body === 'template')) {
      if (/(^|[^\\])(\\\\)*`/.test(t)) errors.push(`${n.key}: a backtick in the words needs a backslash before it`);
    }
    edits.push({ n, text: n.kind === 'string' ? encodeString(t, n.quote as "'" | '"') : t });
  }
  if (errors.length) return { source, changed: [], errors };
  let out = source;
  for (const e of [...edits].sort((a, b) => b.n.textStart - a.n.textStart)) {
    out = out.slice(0, e.n.textStart) + e.text + out.slice(e.n.textEnd);
  }
  // the new source must still read, with the same keys and every other word unchanged
  try {
    const after = parseWordsSource(out).filter((n) => n.kind !== 'other');
    const changedKeys = new Set(edits.map((e) => e.n.key));
    if (after.length !== nodes.length || after.some((n, i) => n.key !== nodes[i].key)) throw new Error('the keys changed');
    for (let i = 0; i < after.length; i++) {
      if (!changedKeys.has(nodes[i].key) && after[i].text !== nodes[i].text) throw new Error(`the words of ${nodes[i].key} changed`);
    }
  } catch (e) {
    return { source, changed: [], errors: ['the new en.ts would not read back: ' + (e as Error).message] };
  }
  return { source: out, changed: edits.map((e) => e.n.key), errors: [] };
}

// ---------------------------------------------------------------- the word check

export interface Failure {
  key: string;
  /** A short name of the rule that failed, for example "dash" or "colon". */
  rule: string;
  /** What is wrong, in plain words. */
  why: string;
  text: string;
}

/** The name of an AI model that no word of the app may hold. It is written in 2 parts, so this file holds no copy of it. */
const AI_NAME = 'Cla' + 'ude';
export const BANNED = ['just', 'simply', 'actually', 'honest', AI_NAME];
const BANNED_RE = new RegExp(`\\b(${BANNED.join('|')})\\b`, 'gi');
const DASH_RE = /[\u2014\u2013]/;
export const MIN_WORDS = 6;

export const countWords = (t: string): number => t.trim().split(/\s+/).filter(Boolean).length;

/** Tests 1 text. A label is checked for dashes and banned words only; a sentence for everything. */
export function checkText(key: string, text: string, label: boolean): Failure[] {
  const out: Failure[] = [];
  const add = (rule: string, why: string) => out.push({ key, rule, why, text });
  if (DASH_RE.test(text)) add('dash', 'holds an em dash or an en dash');
  for (const m of text.matchAll(BANNED_RE)) add('banned:' + m[1].toLowerCase(), `holds the word "${m[1]}"`);
  if (!label) {
    if (text.includes(':')) add('colon', 'a sentence holds a colon');
    if (text.includes('?')) add('question', 'a sentence holds a question mark');
    const w = countWords(text);
    if (w < MIN_WORDS) add('short', `a sentence has ${w} word${w === 1 ? '' : 's'}, it needs at least ${MIN_WORDS}`);
  }
  return out;
}

// ----- sample arguments for function words

type Type =
  | { t: 'number' | 'string' | 'boolean' | 'null' }
  | { t: 'literal'; v: string }
  | { t: 'list'; of: Type }
  | { t: 'object'; fields: [string, Type][] }
  | { t: 'union'; of: Type[] };

function splitTop(s: string, sep: RegExp): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote = '';
  let cur = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      cur += c;
      if (c === '\\') cur += s[++i] ?? '';
      else if (c === quote) quote = '';
      continue;
    }
    if (c === "'" || c === '"' || c === '`') quote = c;
    else if ('([{<'.includes(c)) depth++;
    else if (')]}>'.includes(c) && !(c === '>' && s[i - 1] === '=')) depth--;
    if (depth === 0 && sep.test(c)) {
      parts.push(cur);
      cur = '';
    } else cur += c;
  }
  if (cur.trim()) parts.push(cur);
  return parts.map((p) => p.trim()).filter(Boolean);
}

function parseType(src: string): Type {
  const s = src.trim();
  const alts = splitTop(s, /\|/);
  if (alts.length > 1) return { t: 'union', of: alts.map(parseType) };
  if (s.endsWith('[]')) return { t: 'list', of: parseType(s.slice(0, -2)) };
  const arr = /^Array<(.*)>$/.exec(s);
  if (arr) return { t: 'list', of: parseType(arr[1]) };
  if (s.startsWith('{') && s.endsWith('}')) {
    const fields = splitTop(s.slice(1, -1), /[;,]/).map((f): [string, Type] => {
      const i = f.indexOf(':');
      return [f.slice(0, i).replace('?', '').trim(), parseType(f.slice(i + 1))];
    });
    return { t: 'object', fields };
  }
  if (s === 'number' || s === 'boolean' || s === 'null') return { t: s };
  if (s === 'undefined') return { t: 'null' };
  const lit = /^['"`](.*)['"`]$/.exec(s);
  if (lit) return { t: 'literal', v: lit[1] };
  return { t: 'string' };
}

/** Values to try for 1 type. The first is the base value. */
function altsOf(t: Type, name: string): unknown[] {
  switch (t.t) {
    case 'number':
      return [12, 1, 2, 0, 100];
    case 'boolean':
      return [true, false];
    case 'null':
      return [null];
    case 'string':
      return name ? SAMPLE_STRINGS(name) : ['Anna', 'the water pump team'];
    case 'literal':
      return [t.v];
    case 'list': {
      const one = altsOf(t.of, name)[0];
      return [[one, 'Rules'], [], [one]];
    }
    case 'union':
      return t.of.flatMap((x) => altsOf(x, name));
    case 'object': {
      const base: Record<string, unknown> = {};
      const options = t.fields.map(([k, ft]) => [k, altsOf(ft, k)] as const);
      for (const [k, a] of options) base[k] = a[0];
      const out: unknown[] = [base];
      for (const [k, a] of options) for (const v of a.slice(1)) out.push({ ...base, [k]: v });
      // a second base with every field on its second value
      const second: Record<string, unknown> = {};
      for (const [k, a] of options) second[k] = a[1] ?? a[0];
      out.push(second);
      return out;
    }
  }
}

const SAMPLE_STRINGS = (name: string): string[] => {
  if (/^(day|date|from|ends|first|last|time|done)$/.test(name)) return ['Monday', 'Friday'];
  if (/^(version)$/.test(name)) return ['1.0', '0.9'];
  return ['Anna', 'the water pump team'];
};

/** A guess for a parameter with no written type: from its name. */
function guessType(name: string): string {
  if (/^(n|k|c|s|v|no|count|size|needed|need|days|members|teams|entries|posts|writers|hidden|missing|left|by|of|computers|signed|groups|amount|total|number|minutes)$/.test(name)) return 'number';
  if (/^(is|has|mine|decided|done|listed|network|mac|inside|open|ok)$/.test(name)) return 'boolean';
  return 'string';
}

/** The parameters of a function as {name, type} from the text between the parentheses, or from fn.toString() when no source is given. */
function paramsOf(fn: Function, source?: string): { name: string; type: Type }[] {
  let text = source;
  if (text === undefined) {
    const str = fn.toString();
    const m = /^(?:async\s*)?(?:function\s*[\w$]*\s*)?\(([\s\S]*?)\)\s*(?:=>|\{)/.exec(str) ?? /^([\w$]+)\s*=>/.exec(str);
    text = m ? m[1] : '';
  }
  return splitTop(text, /,/).map((p) => {
    p = p.replace(/\s*=[^>][\s\S]*$/, '').trim();
    const destructured = /^\{([\s\S]*)\}(?:\s*:\s*([\s\S]+))?$/.exec(p);
    if (destructured) {
      if (destructured[2]) return { name: '', type: parseType(destructured[2]) };
      const names = splitTop(destructured[1], /,/).map((x) => x.split(/[:=]/)[0].trim());
      return { name: '', type: { t: 'object', fields: names.map((k): [string, Type] => [k, parseType(guessType(k))]) } as Type };
    }
    const i = p.indexOf(':');
    const name = (i < 0 ? p : p.slice(0, i)).replace('?', '').trim();
    if (i < 0 && source === undefined && IDENT.test(name)) {
      // no written type: a parameter used as "o.count" is an object with a count
      const props = [...new Set([...fn.toString().matchAll(new RegExp(`(?<![\\w$.])${name.replace(/\$/g, '\\$')}\\.([A-Za-z_$][\\w$]*)`, 'g'))].map((m) => m[1]))].filter(
        (k) => !(k in String.prototype) && !(k in Array.prototype),
      );
      if (props.length) return { name: '', type: { t: 'object', fields: props.map((k): [string, Type] => [k, parseType(guessType(k))]) } as Type };
    }
    return { name, type: parseType(i < 0 ? guessType(name) : p.slice(i + 1)) };
  });
}

/** Argument lists to call a function with: a base list, each parameter changed 1 at a time, and a second base. */
export function sampleArguments(fn: Function, paramsSource?: string): unknown[][] {
  const ps = paramsOf(fn, paramsSource);
  const alts = ps.map((p) => altsOf(p.type, p.name));
  const lists: unknown[][] = [alts.map((a) => a[0])];
  alts.forEach((a, i) => {
    for (const v of a.slice(1)) lists.push(alts.map((b, j) => (i === j ? v : b[0])));
  });
  lists.push(alts.map((a) => a[1] ?? a[0]));
  lists.push(alts.map((a) => a[2] ?? a[0]));
  const seen = new Set<string>();
  return lists.filter((l) => {
    const k = JSON.stringify(l);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function textsOf(v: unknown): string[] {
  if (typeof v === 'string') return [v];
  if (Array.isArray(v)) return v.flatMap(textsOf);
  if (v && typeof v === 'object') return Object.values(v).flatMap(textsOf);
  return [];
}

export interface CheckOptions {
  isLabel: (x: unknown) => boolean;
  /** The text of en.ts. With it, function words are called with samples that follow the written types, and the text inside templates is scanned. */
  source?: string;
}

/** Walks every word of an object and returns every failure. */
export function checkWords(words: unknown, o: CheckOptions): Failure[] {
  const nodes = o.source !== undefined ? parseWordsSource(o.source) : [];
  const byKey = new Map(nodes.map((n) => [n.key, n]));
  const failures: Failure[] = [];
  const seen = new Set<string>();
  const push = (f: Failure) => {
    const id = `${f.key}|${f.rule}`; // 1 failure per word and rule, with the first text that broke it
    if (seen.has(id)) return;
    seen.add(id);
    failures.push(f);
  };

  const walk = (v: unknown, path: KeyPart[]): void => {
    const key = keyOf(path);
    // a value that is not written as words in the source (for example the number formatter "num: n") is no word
    if (byKey.get(key)?.kind === 'other') return;
    if (typeof v === 'string') {
      for (const f of checkText(key, v, o.isLabel(v))) push(f);
    } else if (typeof v === 'function') {
      const label = o.isLabel(v);
      const node = byKey.get(key);
      let lists: unknown[][];
      try {
        lists = sampleArguments(v, node?.params);
      } catch (e) {
        push({ key, rule: 'call', why: 'the check could not read the parameters: ' + (e as Error).message, text: '' });
        return;
      }
      for (const args of lists) {
        let out: unknown;
        try {
          out = (v as (...a: unknown[]) => unknown)(...args);
        } catch (e) {
          push({ key, rule: 'call', why: `calling it with ${JSON.stringify(args)} threw: ${(e as Error).message}`, text: '' });
          continue;
        }
        for (const t of textsOf(out)) for (const f of checkText(key, t, label)) push(f);
      }
    } else if (Array.isArray(v)) {
      v.forEach((x, i) => walk(x, [...path, i]));
    } else if (v && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) walk(x, [...path, k]);
    }
  };
  walk(words, []);

  if (o.source !== undefined) {
    for (const h of scanSource(o.source)) {
      const node = nodes.find((n) => h.at >= n.textStart && h.at <= n.textEnd);
      const key = node ? node.key : `en.ts line ${h.line}`;
      if (failures.some((f) => f.key === key && f.rule === h.rule)) continue;
      push({ key, rule: h.rule, why: h.why + (node ? ' (found in the source text)' : ''), text: h.text });
    }
  }
  return failures;
}

/** Looks in the source text of en.ts: dashes anywhere, and banned words inside string and template text (not in comments). */
export function scanSource(source: string): { at: number; line: number; rule: string; why: string; text: string }[] {
  const out: { at: number; line: number; rule: string; why: string; text: string }[] = [];
  const lineAt = (i: number) => source.slice(0, i).split('\n').length;
  for (const m of source.matchAll(/[\u2014\u2013]/g)) {
    const ls = source.lastIndexOf('\n', m.index) + 1;
    const le = source.indexOf('\n', m.index);
    out.push({ at: m.index, line: lineAt(m.index), rule: 'dash', why: 'holds an em dash or an en dash', text: source.slice(ls, le < 0 ? undefined : le).trim() });
  }
  const r = new Reader(source);
  // every string and template text, outside comments
  const literals: { start: number; text: string }[] = [];
  const lex = (from: number, to: number): void => {
    let i = from;
    while (i < to) {
      const c = source[i];
      if (c === "'" || c === '"') {
        const e = r.string(i);
        literals.push({ start: i + 1, text: source.slice(i + 1, e - 1) });
        i = e;
      } else if (c === '`') {
        const e = r.template(i);
        let j = i + 1;
        let seg = j;
        while (j < e - 1) {
          if (source[j] === '\\') j += 2;
          else if (source[j] === '$' && source[j + 1] === '{') {
            literals.push({ start: seg, text: source.slice(seg, j) });
            const close = r.balanced(j + 1);
            lex(j + 2, close - 1);
            j = close;
            seg = j;
          } else j++;
        }
        literals.push({ start: seg, text: source.slice(seg, e - 1) });
        i = e;
      } else if (source.startsWith('//', i) || source.startsWith('/*', i)) i = r.ws(i);
      else i++;
    }
  };
  lex(0, source.length);
  for (const lit of literals) {
    for (const m of lit.text.matchAll(BANNED_RE)) {
      const at = lit.start + (m.index ?? 0);
      out.push({ at, line: lineAt(at), rule: 'banned:' + m[1].toLowerCase(), why: `holds the word "${m[1]}"`, text: lit.text.trim() });
    }
  }
  return out;
}
