// The study counts of a group, per week, as a CSV with no words of posts and no names.
//
// What the file holds: one row for each week from the first to the last event of the record, and 7 counts.
// What it never holds: the words of a post, the name of a member, the name of the group, an e-mail or a key.
// Members would show as M1 to Mn, but this file has no row for a member, so there is no label to hand out.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { GroupView } from 'protocol0';
import { words } from '../words/en';

const WEEK = 7 * 24 * 60 * 60 * 1000;
type Count = 'proposals' | 'signatures' | 'objections' | 'posts' | 'joins' | 'hides' | 'pauses';
const COUNTS: Count[] = ['proposals', 'signatures', 'objections', 'posts', 'joins', 'hides', 'pauses'];

/** The Monday (UTC, midnight) of the week that holds the time, as milliseconds. */
function monday(t: number): number {
  const d = new Date(t);
  const day = (d.getUTCDay() + 6) % 7;
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day);
}

const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const empty = (): Record<Count, number> => ({ proposals: 0, signatures: 0, objections: 0, posts: 0, joins: 0, hides: 0, pauses: 0 });

/** The CSV of study counts, 1 row for each week. */
export function studyCountsCsv(v: GroupView): string {
  const weeks = new Map<number, Record<Count, number>>();
  let first = Infinity;
  let last = -Infinity;
  const add = (t: number | undefined, what: Count, by = 1) => {
    if (t === undefined || !Number.isFinite(t)) return;
    const wk = monday(t);
    first = Math.min(first, wk);
    last = Math.max(last, wk);
    if (by <= 0) return;
    const row = weeks.get(wk) ?? empty();
    row[what] += by;
    weeks.set(wk, row);
  };

  // Entries of the record: signatures, and the guests who asked to join.
  for (const e of v.entries) {
    add(e.time, 'signatures', e.kind === 'signature' ? 1 : 0);
    if (e.kind === 'join as guest') add(e.time, 'joins');
  }
  // Proposals. An objection counts as an objection and not as a proposal.
  for (const p of v.proposals) {
    add(p.time, p.change.type === 'object' ? 'objections' : 'proposals');
    const at = p.decidedAt ?? p.time;
    if (p.status !== 'decided') continue;
    // A decision that admitted members counts the people it admitted, except guests who were counted when they joined.
    if (p.change.type === 'member.add') add(at, 'joins', p.change.people.filter((x) => !x.guest).length);
    if (p.change.type === 'hide') add(at, 'hides');
    if (p.change.type === 'pause') add(at, 'pauses');
  }
  for (const post of v.posts) add(post.time, 'posts');

  const lines: string[] = [['week', ...COUNTS].map((c) => words.study.columns[c as 'week' | Count]).join(',')];
  if (Number.isFinite(first)) {
    for (let wk = first; wk <= last; wk += WEEK) {
      const day = monday(wk + 12 * 60 * 60 * 1000);
      const r = weeks.get(day) ?? empty();
      lines.push([iso(day), ...COUNTS.map((c) => r[c])].join(','));
    }
  }
  return lines.join('\n') + '\n';
}

/** Writes the CSV into the folder and returns where. The file name holds a short code of the group and the day. */
export function exportStudyCounts(v: GroupView, folder: string): { path: string; csv: string } {
  const csv = studyCountsCsv(v);
  mkdirSync(folder, { recursive: true });
  const path = join(folder, `study-counts-${v.id.slice(0, 8)}-${iso(Date.now())}.csv`);
  writeFileSync(path, csv, 'utf8');
  return { path, csv };
}
