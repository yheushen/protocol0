// C2: the step line of the example story shows only while the example groups are open, and it moves
// to the next step when the step's action is done, whatever the order of clicks.
import { describe, it, expect } from 'vitest';
import { storyLine, NO_FLAGS, type StoryFlags, type StoryFacts } from '../src/renderer/story';
import { words } from '../src/words/en';
import type { AppStatus, GroupData } from '../src/shared/api';

const W = words.shell.story;
const group = (id: string, example: string) => ({ id, name: id, kit: 'decide', example, role: 'member', memberCount: 1, community: false, setting: '', waiting: 0, openDecisions: 0 });
const status = (open: boolean): AppStatus =>
  ({ hasKey: true, me: null, groups: open ? [group('fl', 'flood'), group('rf', 'riders'), group('rt', 'renters')] : [], examplesOpen: open, dataFolder: '', protocol: { version: '0.1', code: '' }, apps: [] }) as unknown as AppStatus;
// Network decision 9 of Flood Relief Network: 3 of 6 towns signed and it needs 4. A town decision 9 is not the one.
const flood = (signed: boolean, decided: boolean, towns = decided ? 4 : 3): GroupData =>
  ({
    myId: 'me',
    view: {
      proposals: [
        { no: 9, body: { type: 'group', id: 'riverside' }, code: 't9', signers: [], status: 'open', needed: 24, count: 1, change: { type: 'page' } },
        { no: 9, body: { type: 'community' }, code: 'n9', signers: signed ? ['me'] : [], status: decided ? 'decided' : 'open', needed: 4, size: 6, groupsSigned: towns, count: 105, change: { type: 'page' } },
      ],
    },
  }) as unknown as GroupData;
const facts = (signed: boolean, decided: boolean, towns?: number): StoryFacts => ({ flood: flood(signed, decided, towns) });
const flags = (o: Partial<StoryFlags>): StoryFlags => ({ ...NO_FLAGS, ...o });

describe('the story line', () => {
  it('shows nothing while the example groups are closed', () => {
    expect(storyLine(status(false), NO_FLAGS, {}, W)).toBeNull();
  });

  it('starts at step 2 and goes on step by step', () => {
    expect(storyLine(status(true), NO_FLAGS, facts(false, false), W)?.text).toBe(W.step2);
    expect(storyLine(status(true), flags({ opened: true }), facts(false, false), W)?.text).toBe(W.step3);
    expect(storyLine(status(true), flags({ opened: true, seenTalk: true }), facts(false, false), W)?.text).toBe(W.step4);
  });

  it('skips a step that was done earlier, whatever the order of clicks', () => {
    // The user signed network decision 9 and read the Record before reading Talk; 2 of 6 towns have signed then.
    const early = flags({ opened: true, seenRecord: true });
    expect(storyLine(status(true), early, facts(true, false, 2), W)?.text).toBe(W.step3);
    // Then the user reads Talk: the line goes to the first step not done yet, step 5, with the 2 towns that are missing.
    expect(storyLine(status(true), { ...early, seenTalk: true }, facts(true, false, 2), W)?.text).toBe(W.step5(2));
    // Network decision 9 is decided and the fund page was seen already: the record was read too, so step 8.
    expect(storyLine(status(true), { ...early, seenTalk: true, seenFund: true }, facts(true, true), W)?.text).toBe(W.step8);
  });

  it('never goes back to a step whose action is done', () => {
    const all = flags({ opened: true, seenTalk: true, seenFund: true, seenRecord: true, tested: true });
    const t = storyLine(status(true), all, facts(true, true), W)?.text;
    expect([W.step2, W.step3, W.step4, W.step6, W.step7, W.step8]).not.toContain(t);
  });
});
