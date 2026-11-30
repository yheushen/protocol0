// D6: the study counts of each example group hold counts only: no word of a post and no name of a member.
import { beforeAll, describe, expect, it } from 'vitest';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ready, newKeyPair, type Copy, type GroupView } from 'protocol0';
import { seedExamples } from '../src/main/seed';
import { exportStudyCounts, studyCountsCsv } from '../src/main/study';

let views: GroupView[] = [];

beforeAll(async () => {
  await ready();
  const dir = mkdtempSync(join(tmpdir(), 'study-'));
  const copies: Copy[] = await seedExamples({ me: { name: 'Yheu-Shen' }, key: newKeyPair(), keyFile: join(dir, 'keys.json') });
  views = copies.map((c) => c.view());
}, 300_000);

const HEADER = 'week,proposals,signatures,objections,posts,joins,hides,pauses';
const ROW = /^\d{4}-\d{2}-\d{2}(,\d+){7}$/;
const letters = (s: string) => s.toLowerCase().split(/[^a-z]+/).filter(Boolean);
const HEADER_WORDS = new Set(letters(HEADER));

describe('the study counts of the example groups', () => {
  it('makes 6 groups', () => {
    expect(views.length).toBe(6);
  });

  it('has the fixed header and only rows of a date and 7 counts', () => {
    for (const v of views) {
      const lines = studyCountsCsv(v).trimEnd().split('\n');
      expect(lines[0], v.name).toBe(HEADER);
      expect(lines.length, v.name).toBeGreaterThan(1);
      for (const l of lines.slice(1)) expect(l, v.name).toMatch(ROW);
    }
  });

  it('counts what the record holds, week after week with no week missing', () => {
    for (const v of views) {
      const rows = studyCountsCsv(v).trimEnd().split('\n').slice(1).map((l) => l.split(','));
      const sum = (col: number) => rows.reduce((a, r) => a + Number(r[col]), 0);
      expect(sum(1), `${v.name} proposals`).toBe(v.proposals.filter((p) => p.change.type !== 'object').length);
      expect(sum(2), `${v.name} signatures`).toBe(v.entries.filter((e) => e.kind === 'signature').length);
      expect(sum(3), `${v.name} objections`).toBe(v.proposals.filter((p) => p.change.type === 'object').length);
      expect(sum(4), `${v.name} posts`).toBe(v.posts.length);
      expect(sum(6), `${v.name} hides`).toBe(v.proposals.filter((p) => p.status === 'decided' && p.change.type === 'hide').length);
      const days = rows.map((r) => Date.parse(r[0]));
      for (let i = 1; i < days.length; i++) expect(days[i] - days[i - 1], v.name).toBe(7 * 24 * 60 * 60 * 1000);
    }
  });

  it('holds no word of any post and no member name', () => {
    for (const v of views) {
      const csv = studyCountsCsv(v);
      const lower = csv.toLowerCase();
      const tokens = new Set(letters(csv));
      // the only words in the file are the words of the header
      for (const t of letters(csv)) expect(HEADER_WORDS.has(t), `${v.name}: ${t}`).toBe(true);
      // no word of a post, hidden or not, unless it is also a word of the header
      for (const post of v.posts) {
        for (const t of letters(post.text ?? '')) if (!HEADER_WORDS.has(t)) expect(tokens.has(t), `${v.name} post word: ${t}`).toBe(false);
      }
      // no name of a member or a guest, whole or in parts of 3 letters or more, and no e-mail
      const names = [...v.members.map((m) => m.name), ...v.guests.map((g) => g.name), v.name];
      for (const name of names) {
        expect(lower.includes(name.toLowerCase()), `${v.name} name: ${name}`).toBe(false);
        for (const part of name.split(/[^A-Za-z]+/).filter((x) => x.length >= 3)) {
          if (!HEADER_WORDS.has(part.toLowerCase())) expect(tokens.has(part.toLowerCase()), `${v.name} name part: ${part}`).toBe(false);
        }
      }
      // no member holds an email in the record any more, and the file holds no address of any kind
      expect(lower.includes('@'), `${v.name} holds an @`).toBe(false);
    }
  });

  it('writes the file that it returns', () => {
    const v = views.find((x) => x.meta.example === 'flood')!;
    const dir = mkdtempSync(join(tmpdir(), 'study-out-'));
    const { path, csv } = exportStudyCounts(v, join(dir, 'exports'));
    expect(readFileSync(path, 'utf8')).toBe(csv);
    expect(path.endsWith('.csv')).toBe(true);
  });
});
