// What a new group starts with. Every group has talk, decide and keep; the kit sets the start.
import { words } from '../words/en';
import type { Kit } from '../shared/api';

export function kitSetup(kit: Kit) {
  const w = words.kits;
  const choice = 'more than half of the members';
  return {
    subchats: kit === 'talk' ? [{ id: 'general', name: w.general }, { id: 'newcomers', name: w.newcomers, guests: true }] : [],
    pages: kit === 'keep' ? [{ id: 'list', name: w.keepPage, content: w.keepPageText }] : [],
    constitution: w.constitution(choice),
    rules: w.rules,
  };
}
