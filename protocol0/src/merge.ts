// A three-way merge of page text, line by line. Every copy runs the same steps on the same text,
// so every copy reaches the same page. When 2 changes touch the same lines, there is no merge.

interface Hunk {
  /** First base line replaced. */
  start: number;
  /** Line after the last base line replaced (start === end means an insertion). */
  end: number;
  lines: string[];
}

function lines(text: string): string[] {
  return text === '' ? [] : text.split('\n');
}

/** The changes that turn `base` into `next`, as hunks over the base lines (longest common subsequence). */
function hunks(base: string[], next: string[]): Hunk[] {
  const n = base.length;
  const m = next.length;
  const lcs: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) lcs[i][j] = base[i] === next[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
  const out: Hunk[] = [];
  let i = 0;
  let j = 0;
  let open: Hunk | null = null;
  const close = () => {
    if (open) out.push(open);
    open = null;
  };
  while (i < n || j < m) {
    if (i < n && j < m && base[i] === next[j]) {
      close();
      i++;
      j++;
    } else if (j < m && (i === n || lcs[i][j + 1] >= lcs[i + 1][j])) {
      open = open ?? { start: i, end: i, lines: [] };
      open.lines.push(next[j]);
      j++;
    } else {
      open = open ?? { start: i, end: i, lines: [] };
      open.end = i + 1;
      i++;
    }
  }
  close();
  return out;
}

const same = (a: Hunk, b: Hunk) => a.start === b.start && a.end === b.end && a.lines.join('\n') === b.lines.join('\n');
const touch = (a: Hunk, b: Hunk) => a.start <= b.end && b.start <= a.end;

/**
 * Applies the changes base to ours and base to theirs together.
 * Returns the merged text, or null when the 2 changes touch the same lines.
 */
export function merge3(base: string, ours: string, theirs: string): string | null {
  const b = lines(base);
  const a1 = hunks(b, lines(ours));
  const a2 = hunks(b, lines(theirs));
  const all: Hunk[] = [...a1];
  for (const h of a2) {
    const hit = a1.find((x) => touch(x, h));
    if (hit && !same(hit, h)) return null;
    if (!hit) all.push(h);
  }
  all.sort((x, y) => x.start - y.start || x.end - y.end);
  const out: string[] = [];
  let at = 0;
  for (const h of all) {
    out.push(...b.slice(at, h.start), ...h.lines);
    at = h.end;
  }
  out.push(...b.slice(at));
  return out.join('\n');
}
