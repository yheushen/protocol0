// What a new group starts with. Every group has talk, decide and keep.
// Since run 10 there is no kit to pick: every new group starts with what the Talk kit and the Keep kit gave
// together, the sub chats General and Newcomers (open to guests) and the page Our list.
// Groups made before keep the kit written in their first entry.
import type { Threshold } from 'protocol0';
import { constitutionText, words } from '../words/en';

/** The first constitution names the number the group starts with, for every kind of change. */
export function startSetup(t: Threshold, days = 14) {
  const w = words.kits;
  return {
    subchats: [{ id: 'general', name: w.general }, { id: 'newcomers', name: w.newcomers, guests: true }],
    pages: [{ id: 'list', name: w.keepPage, content: w.keepPageText }],
    constitution: constitutionText({ rulePage: t, constitution: t, memberList: t, hidePost: t, days }),
    rules: w.rules,
  };
}
