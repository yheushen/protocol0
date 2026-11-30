// What the pages read from the protocol0 code at build time: the version, the 18 rules and the exports.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { REPO } from './html.ts';
import { PROTOCOL, RULE_NAMES as CODE_RULES } from '../../../protocol0/src/version.ts';
import { RULE_NAMES } from '../words/protocol0.ts';

/** The version of protocol0 and its code, for example { version: '0.1', code: '8f412a' }. */
export const VERSION: { version: string; code: string } = { version: PROTOCOL.version, code: PROTOCOL.code };

export interface Rule {
  /** 'P1' to 'P18' */
  id: string;
  n: number;
  /** The short name inside version.ts, for example 'teams'. */
  codeName: string;
  /** The display name of the pages, for example 'Teams'. */
  name: string;
}

/** The rules as version.ts lists them. The build fails when a rule has no display name or there are not 18. */
export function rules(): Rule[] {
  // version.ts lists the 18 rules as RULE_NAMES, for example 'P8 teams'.
  const text = CODE_RULES.join(', ');
  if (!text) throw new Error('protocol0/src/version.ts holds no RULE_NAMES list');
  const list = [...text.matchAll(/P(\d+) ([^,]+)/g)].map((m) => {
    const n = Number(m[1]);
    const name = RULE_NAMES[n];
    if (!name) throw new Error(`protocol0/src/version.ts has rule P${n} and the sites have no display name for it`);
    return { id: 'P' + n, n, codeName: m[2].trim(), name };
  });
  if (list.length !== 18) throw new Error(`protocol0/src/version.ts holds ${list.length} rules and the sites expect 18`);
  return list;
}

export interface Export {
  name: string;
  /** true for a type or interface, which exists only for TypeScript. */
  isType: boolean;
  /** The file inside protocol0/src that holds it. */
  file: string;
}

/** Every export of protocol0/src/index.ts, read from the text of the code, in the order of index.ts. */
export function exportsOfIndex(): Export[] {
  const dir = join(REPO, 'protocol0', 'src');
  const src = readFileSync(join(dir, 'index.ts'), 'utf8');
  const out: Export[] = [];
  for (const m of src.matchAll(/^export\s+(\*|\{([^}]*)\})\s+from\s+'\.\/([\w-]+)\.js'/gm)) {
    const file = m[3] + '.ts';
    if (m[1] === '*') {
      const inner = readFileSync(join(dir, file), 'utf8');
      for (const t of inner.matchAll(/^export\s+(interface|type|const|function|class|enum)\s+([A-Za-z_$][\w$]*)/gm)) {
        out.push({ name: t[2], isType: t[1] === 'interface' || t[1] === 'type', file });
      }
    } else {
      for (const part of m[2].split(',').map((s) => s.trim()).filter(Boolean)) {
        const isType = part.startsWith('type ');
        const name = part.replace(/^type\s+/, '').split(/\s+as\s+/).pop()!.trim();
        out.push({ name, isType, file });
      }
    }
  }
  return out;
}

/**
 * The file of attack test n in protocol0-tests/src/attacks/ (for example a01-silent-copies.ts), or null
 * while it does not exist. So test 15 names its file by itself once the app session adds it.
 */
export function attackFile(n: number): string | null {
  return attackFiles().find((f) => f.startsWith('a' + String(n).padStart(2, '0') + '-')) ?? null;
}

/** The attack files that exist in protocol0-tests/src/attacks/, for example a01-silent-copies.ts. */
function attackFiles(): string[] {
  return readdirSync(join(REPO, 'protocol0-tests', 'src', 'attacks')).filter((f) => /^a\d\d-.*\.ts$/.test(f));
}

/** How many attack tests exist as files today. `pnpm attack` runs this many, so the terminals on the pages count them too. */
export function attackCount(): number {
  return attackFiles().length;
}
