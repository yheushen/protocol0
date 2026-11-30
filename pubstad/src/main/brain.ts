// The helper's built-in brain. It answers from the record with fixed rules. No AI model runs.
import type { GroupView, ProposalView } from 'protocol0';
import { words } from '../words/en';

/**
 * The 1 empty slot for an AI model. It waits for Yheu-Shen's word, so it stays empty and is never called.
 */
export const MODEL_SLOT: null | ((question: string, view: GroupView) => Promise<string>) = null;

const day = (t: number) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

function what(v: GroupView, p: ProposalView): string {
  const w = words.helper;
  const c = p.change;
  if (c.type === 'page') return w.whatPage(v.pages.find((x) => x.id === c.page)?.name ?? c.name ?? c.page, c.content.split('\n').slice(-1)[0]);
  if (c.type === 'constitution') return w.whatConstitution;
  if (c.type === 'member.add') return w.whatMemberAdd(c.people.map((x) => x.name).join(', '));
  if (c.type === 'member.remove') return w.whatMemberRemove(v.members.find((m) => m.id === c.member)?.name ?? 'a member');
  return w.whatOther(c.type);
}

function findDecision(v: GroupView, no: number): ProposalView | undefined {
  return v.proposals.find((p) => p.no === no && p.body.type === 'group') ?? v.proposals.find((p) => p.no === no);
}

/** The helper is on only while a decision of the group has opened pages to it (rule P15 and the constitution). */
export function helperOn(v: GroupView): boolean {
  return v.pages.some((pg) => pg.openToHelper);
}

export function answer(v: GroupView, question: string): string {
  const w = words.helper;
  if (!helperOn(v)) return w.off;
  const q = question.toLowerCase();
  const m = /decision\s+(\d+)/.exec(q);
  if (m) {
    const no = Number(m[1]);
    const p = findDecision(v, no);
    if (!p) return w.noDecision(no);
    if (/need/.test(q)) {
      const kind = p.change.type === 'constitution' ? w.kindConstitution : p.change.type.startsWith('member') ? w.kindMembers : p.change.type === 'page' ? w.kindPage : w.kindOther;
      return w.needs({ no, needed: p.needed, size: p.size, count: p.count, left: Math.max(0, p.needed - p.count), ends: day(p.endsAt), kind });
    }
    return w.changes({ no, title: p.title, what: what(v, p), count: p.count, size: p.size, needed: p.needed, status: w.status[p.status] ?? p.status });
  }
  if (/thread|sum up|sum/.test(q)) {
    const wordsOf = (s: string) => new Set(s.toLowerCase().split(/[^a-z0-9]+/).filter((x) => x.length > 3));
    const qw = wordsOf(q);
    let best: { id: string; name: string; score: number } | null = null;
    for (const s of v.subchats) {
      const score = [...wordsOf(s.name)].filter((x) => qw.has(x)).length;
      if (score > 0 && (!best || score > best.score)) best = { id: s.id, name: s.name, score };
    }
    if (!best) return w.noThread;
    const posts = v.posts.filter((p) => p.subchat === best!.id);
    if (posts.length === 0) return w.noThread;
    return w.thread({ name: best.name, posts: posts.length, writers: new Set(posts.map((p) => p.author)).size, first: day(posts[0].time), last: day(posts[posts.length - 1].time), hidden: posts.filter((p) => p.hidden).length });
  }
  return w.unknown;
}
