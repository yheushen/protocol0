// D3: system notifications. The rules live here, apart from Electron, so a unit test can run them.
// A notification is shown for 3 kinds of events, each from the record of a group:
//   waiting      a decision that waits for the signature of the user
//   took-effect  a decision that the user signed was decided
//   answer       someone answered a post of the user
// A notification names the group and the kind of event. It never holds the words of a post or of a decision.
// The user's own actions never notify: the service calls learn() after each of them.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import type { GroupView, ProposalView } from 'protocol0';
import type { AppSettings, NoticeLine } from '../shared/api';
import { words } from '../words/en';

const W = words.notify;

export const DEFAULT_SETTINGS: AppSettings = { notifications: true };

/** Reads the settings of this app. A missing or broken file gives the defaults. */
export function loadSettings(file: string): AppSettings {
  try {
    if (!existsSync(file)) return { ...DEFAULT_SETTINGS };
    const raw = JSON.parse(readFileSync(file, 'utf8')) as Partial<AppSettings>;
    return { notifications: typeof raw.notifications === 'boolean' ? raw.notifications : DEFAULT_SETTINGS.notifications };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(file: string, s: AppSettings): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(s, null, 2));
}

/** What the user has already been told about, per group. Only codes are kept, never words. */
interface Seen {
  waiting: Set<string>;
  effect: Set<string>;
  answers: Set<string>;
}

/** An open decision that the user may sign and has not signed (the same rule as the red number in the sidebar). */
function waitsForMe(v: GroupView, p: ProposalView): boolean {
  const me = v.me.id;
  if (!me || v.me.role !== 'member') return false;
  if (p.status !== 'open' || p.change.type === 'object' || p.signers.includes(me)) return false;
  if (p.groups) {
    const mine = v.groups.find((g) => g.members.includes(me));
    return !!mine && p.groups.some((g) => g.id === mine.id && !g.signed);
  }
  if (p.body.type === 'team') return !!v.teams.find((t) => t.id === (p.body as { id: string }).id)?.members.includes(me);
  return true;
}

/** The posts that answer a post of the user, written by someone else. */
function answersToMe(v: GroupView): { code: string; sub: string }[] {
  const me = v.me.id;
  if (!me) return [];
  const mine = new Map(v.posts.filter((x) => x.author === me).map((x) => [x.code, x]));
  const out: { code: string; sub: string }[] = [];
  for (const x of v.posts) {
    if (!x.replyTo || x.author === me) continue;
    const parent = mine.get(x.replyTo);
    if (parent) out.push({ code: x.code, sub: parent.subchat });
  }
  return out;
}

function seenOf(v: GroupView): Seen {
  const me = v.me.id;
  return {
    waiting: new Set(v.proposals.filter((p) => waitsForMe(v, p)).map((p) => p.code)),
    effect: new Set(v.proposals.filter((p) => p.status === 'decided' && !!me && p.signers.includes(me)).map((p) => p.code)),
    answers: new Set(answersToMe(v).map((a) => a.code)),
  };
}

const fresh = (now: Set<string>, before: Set<string>) => [...now].filter((c) => !before.has(c));

export class Notifier {
  private seen = new Map<string, Seen>();
  private lines: NoticeLine[] = [];

  constructor(
    private readonly o: {
      settings: () => AppSettings;
      /** Shows the notification on the system (the main process does). */
      show?: (n: NoticeLine) => void;
      now?: () => number;
    },
  ) {}

  /** Takes in what the record holds now without telling the user. Used on the first load and after each action of the user. */
  learn(v: GroupView): void {
    const now = seenOf(v);
    const old = this.seen.get(v.id);
    this.seen.set(v.id, old ? { waiting: new Set([...old.waiting, ...now.waiting]), effect: new Set([...old.effect, ...now.effect]), answers: new Set([...old.answers, ...now.answers]) } : now);
  }

  /** Tells the user what is new since the last learn() or check(). A group seen for the first time is only learned. */
  check(v: GroupView): NoticeLine[] {
    const old = this.seen.get(v.id);
    if (!old) {
      this.learn(v);
      return [];
    }
    const now = seenOf(v);
    const waiting = fresh(now.waiting, old.waiting);
    const effect = fresh(now.effect, old.effect);
    const answers = answersToMe(v).filter((a) => !old.answers.has(a.code));
    this.learn(v);
    if (!this.o.settings().notifications) return [];
    const at = (this.o.now ?? Date.now)();
    const out: NoticeLine[] = [];
    const add = (kind: NoticeLine['kind'], body: string, tab: string, select?: string) => {
      const line: NoticeLine = { at, group: v.name, kind, title: v.name, body, open: { id: v.id, tab, ...(select ? { select } : {}) } };
      out.push(line);
    };
    if (waiting.length) add('waiting', W.waiting(waiting.length), 'decide', waiting.length === 1 ? waiting[0] : undefined);
    if (effect.length) add('took-effect', W.tookEffect(effect.length), 'decide', effect.length === 1 ? effect[0] : undefined);
    if (answers.length) add('answer', W.answer(answers.length), 'talk', answers.length === 1 ? answers[0].sub : undefined);
    for (const line of out) {
      this.lines.push(line);
      this.o.show?.(line);
    }
    return out;
  }

  /** Every notification shown since the app started, newest last. */
  notices(): NoticeLine[] {
    return [...this.lines];
  }
}
