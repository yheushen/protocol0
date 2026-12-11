// What a decision changes, before and after: the text of a page, and the settings of a constitution change.
// Every value comes from the record. A value that the record does not give is left out, never guessed.
import type { GroupView, ProposalView, Settings, Threshold } from 'protocol0';
import { words } from '../../words/en';

/** The text of the page before the change, or null when it is not known (a new page, or no key for it). */
export function pageBefore(v: GroupView, p: ProposalView): string | null {
  if (p.change.type !== 'page') return null;
  const id = p.change.page;
  const page = v.pages.find((x) => x.id === id);
  if (!page) return null;
  if (p.status === 'open') return page.versions.length ? page.content : null;
  // A decision that passed: the version just before the one it made.
  const i = page.versions.findIndex((x) => x.decision === p.code);
  if (i > 0) return page.versions[i - 1]!.content;
  if (i === 0) return null;
  // A decision that did not pass: the version of the page when it was written.
  const at = [...page.versions].reverse().find((x) => x.at <= p.time);
  return at ? at.content : null;
}

/** Applies the settings of a constitution change, as protocol0 does. */
function apply(s: Settings, c: Partial<Settings>): Settings {
  return { ...s, ...structuredClone(c), guests: { ...s.guests, ...(c.guests ?? {}) } };
}

/**
 * The settings of the group before a constitution change took effect. An open change is read against the
 * settings now. A change that passed or closed is read against the settings of its moment, counted from the
 * settings of the first entry and each constitution change that passed (and each one an objection undid).
 */
export function settingsBefore(v: GroupView, start: Settings | null, p: ProposalView): Settings | null {
  if (p.status === 'open') return v.settings;
  if (!start) return null;
  const no = new Map(v.entries.map((e) => [e.code, e.number]));
  const until = p.decidedBy ? no.get(p.decidedBy) : no.get(p.code);
  if (until === undefined) return null;
  const events: { at: number; q: ProposalView; undo: boolean }[] = [];
  for (const q of v.proposals) {
    if (q.change.type !== 'constitution' || !q.change.settings || !q.decidedBy) continue;
    const at = no.get(q.decidedBy);
    if (at !== undefined) events.push({ at, q, undo: false });
    if (q.status === 'undone') {
      const o = v.proposals.find((x) => x.change.type === 'object' && x.change.target === q.code && x.status === 'decided' && x.decidedBy);
      const back = o?.decidedBy ? no.get(o.decidedBy) : undefined;
      if (back !== undefined) events.push({ at: back, q, undo: true });
    }
  }
  events.sort((a, b) => a.at - b.at);
  let s = structuredClone(start);
  const before = new Map<string, Settings>();
  for (const e of events) {
    // a change that passed is read before its own entry, a change that closed after the entry that wrote it
    if (p.decidedBy ? e.at >= until : e.at > until) break;
    if (e.undo) s = before.get(e.q.code) ?? s;
    else {
      before.set(e.q.code, s);
      s = apply(s, (e.q.change as { settings: Partial<Settings> }).settings);
    }
  }
  return s;
}

const W = words.decide.decide.what;

function thresholdWords(t: Threshold): string {
  if (t.kind === 'more-than' && t.num === 1 && t.den === 2) return W.half;
  if (t.kind === 'at-least' && t.num === t.den) return W.all;
  if (t.kind === 'at-least' && t.num === 2 && t.den === 3) return W.two;
  return W.custom(t.num, t.den);
}

/** 1 setting in words. */
function valueWords(k: keyof Settings, x: unknown): string {
  switch (k) {
    case 'rulePage':
    case 'constitution':
    case 'memberList':
    case 'hidePost':
      return thresholdWords(x as Threshold);
    case 'proposalDays':
      return W.days(x as number);
    case 'relays':
    case 'helperPages': {
      const list = x as string[];
      return list.length ? list.join(' and ') : W.none;
    }
    case 'protocol': {
      const p = x as Settings['protocol'];
      return W.runs(p.version, p.code);
    }
    case 'subchats':
      return x === 'decision' ? W.subchatsDecision : W.subchatsAny;
    case 'guests': {
      const g = x as Settings['guests'];
      return W.guestsValue(g.postsPerDay, g.read === 'open');
    }
    default:
      return String(x);
  }
}

const ORDER: (keyof Settings)[] = ['rulePage', 'constitution', 'memberList', 'hidePost', 'subchats', 'proposalDays', 'guests', 'relays', 'protocol', 'helperPages'];

/** 1 line for each setting that a constitution change changes, with its value before (when known) and after. */
export function settingLines(v: GroupView, start: Settings | null, p: ProposalView): string[] {
  if (p.change.type !== 'constitution' || !p.change.settings) return [];
  const next = p.change.settings;
  const prev = settingsBefore(v, start, p);
  const out: string[] = [];
  for (const k of ORDER) {
    if (next[k] === undefined) continue;
    const after = k === 'guests' && prev ? { ...prev.guests, ...next.guests } : next[k];
    out.push(W.line(W.label[k], prev ? valueWords(k, prev[k]) : null, valueWords(k, after)));
  }
  return out;
}

/** The text of the constitution before a change of its text, or null when it is not known. */
export function constitutionBefore(v: GroupView, p: ProposalView): string | null {
  if (p.change.type !== 'constitution' || p.change.text === undefined) return null;
  if (p.status === 'open') return v.constitutionText;
  const page = v.pages.find((x) => x.id === 'constitution');
  if (!page) return null;
  const i = page.versions.findIndex((x) => x.decision === p.code);
  if (i > 0) return page.versions[i - 1]!.content;
  if (i === 0) return null;
  const at = [...page.versions].reverse().find((x) => x.at <= p.time);
  return at ? at.content : null;
}

/**
 * The name of the group before a rename (protocol0 0.2). An open rename is read against the name now. A rename that
 * passed or closed is read against the name of its moment, counted from the name of the first entry and each rename
 * that passed (and each one an objection undid).
 */
export function nameBefore(v: GroupView, start: string | null, p: ProposalView): string | null {
  if (p.change.type !== 'group.rename') return null;
  if (p.status === 'open') return v.name;
  if (start === null) return null;
  const no = new Map(v.entries.map((e) => [e.code, e.number]));
  const until = p.decidedBy ? no.get(p.decidedBy) : no.get(p.code);
  if (until === undefined) return null;
  const events: { at: number; q: ProposalView; undo: boolean }[] = [];
  for (const q of v.proposals) {
    if (q.change.type !== 'group.rename' || !q.decidedBy) continue;
    const at = no.get(q.decidedBy);
    if (at !== undefined) events.push({ at, q, undo: false });
    if (q.status === 'undone') {
      const o = v.proposals.find((x) => x.change.type === 'object' && x.change.target === q.code && x.status === 'decided' && x.decidedBy);
      const back = o?.decidedBy ? no.get(o.decidedBy) : undefined;
      if (back !== undefined) events.push({ at: back, q, undo: true });
    }
  }
  events.sort((a, b) => a.at - b.at);
  let name = start;
  const before = new Map<string, string>();
  for (const e of events) {
    if (p.decidedBy ? e.at >= until : e.at > until) break;
    if (e.undo) name = before.get(e.q.code) ?? name;
    else {
      before.set(e.q.code, name);
      name = (e.q.change as { name: string }).name.trim();
    }
  }
  return name;
}
