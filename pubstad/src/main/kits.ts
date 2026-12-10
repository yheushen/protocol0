// What a new group starts with. Every group has talk, decide and keep.
// Since run 10 there is no kit to pick: every new group starts with what the Talk kit and the Keep kit gave
// together, the sub chats General and Newcomers (open to guests) and the page Our list.
// Groups made before keep the kit written in their first entry.
import { words } from '../words/en';

export function startSetup() {
  const w = words.kits;
  const choice = 'more than half of the members';
  return {
    subchats: [{ id: 'general', name: w.general }, { id: 'newcomers', name: w.newcomers, guests: true }],
    pages: [{ id: 'list', name: w.keepPage, content: w.keepPageText }],
    constitution: w.constitution(choice),
    rules: w.rules,
  };
}
