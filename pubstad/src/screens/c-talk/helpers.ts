// Small helpers of the Talk screen. They read the record and change nothing.
import type { GroupView, PostView, ProposalView, Threshold } from 'protocol0';
import { fmt } from '../../parts';
import { words } from '../../words/en';

const W = words.talk;

export const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();

/** The label over the posts of 1 day: today, or the day and month. */
export const dayLabel = (t: number, now: number) => (sameDay(t, now) ? W.today : fmt.day(t));

/** How many signatures a threshold needs from a body of this size. */
export function neededOf(th: Threshold, size: number): number {
  return th.kind === 'more-than' ? Math.floor((size * th.num) / th.den) + 1 : Math.ceil((size * th.num) / th.den);
}

export const activeMembers = (v: GroupView) => v.members.filter((m) => m.status === 'member' && !m.helper);

/** The decision that hid a post, or the open one that asks to. */
export function hidingOf(v: GroupView, post: PostView): ProposalView | undefined {
  return (
    v.proposals.find((p) => p.code === post.hiddenBy) ??
    v.proposals.find((p) => p.change.type === 'hide' && p.change.post === post.code && p.status === 'decided')
  );
}

export const openHide = (v: GroupView, post: PostView) =>
  v.proposals.find((p) => p.change.type === 'hide' && p.change.post === post.code && p.status === 'open');

/** The posts of a sub chat in reading order: an answer comes right after the post it answers, one step in. */
export function orderPosts(v: GroupView, id: string): { post: PostView; depth: number }[] {
  const own = v.posts.filter((x) => x.subchat === id);
  const codes = new Set(own.map((x) => x.code));
  const out: { post: PostView; depth: number }[] = [];
  const add = (x: PostView, depth: number) => {
    out.push({ post: x, depth });
    for (const h of v.posts) if (h.replyTo === x.code && (h.subchat === id || h.subchat === 'helper')) add(h, depth + 1);
  };
  for (const x of own) if (!x.replyTo || !codes.has(x.replyTo)) add(x, 0);
  return out;
}
