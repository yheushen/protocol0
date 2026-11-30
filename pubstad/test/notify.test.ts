// D3: which events notify the user, that the user's own actions never do, and that the words never hold a post.
// The record is real: 3 members in 1 copy, 2 of them are made-up and act through actAs.
import { beforeEach, describe, expect, it } from 'vitest';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Copy, TestClock, memberId, newKeyPair, publicOf, ready, type KeyPair } from 'protocol0';
import { DEFAULT_SETTINGS, Notifier, loadSettings, saveSettings } from '../src/main/notify';
import type { AppSettings, NoticeLine } from '../src/shared/api';

const SECRET = 'The gate code is 4471 and nobody must say it.';

interface World {
  copy: Copy;
  me: KeyPair;
  bea: KeyPair;
  cy: KeyPair;
  notifier: Notifier;
  shown: NoticeLine[];
  settings: AppSettings;
}

function world(): World {
  const me = newKeyPair();
  const bea = newKeyPair();
  const cy = newKeyPair();
  const copy = Copy.start({
    key: me,
    me: { name: 'Alma' },
    name: 'The Lane',
    clock: new TestClock(Date.UTC(2026, 10, 1, 9, 0, 0)),
    founders: [
      { name: 'Bea', key: publicOf(bea) },
      { name: 'Cy', key: publicOf(cy) },
    ],
    subchats: [{ id: 'general', name: 'General' }],
  });
  const shown: NoticeLine[] = [];
  const settings: AppSettings = { ...DEFAULT_SETTINGS };
  const notifier = new Notifier({ settings: () => settings, show: (n) => shown.push(n) });
  return { copy, me, bea, cy, notifier, shown, settings };
}

const page = (text: string) => ({ type: 'page' as const, page: 'rules', content: text });

beforeEach(async () => {
  await ready();
});

describe('which events notify', () => {
  it('does not notify for what the record already held when the app loaded it', () => {
    const w = world();
    w.copy.actAs(w.bea).propose({ change: page('Old rule. Be kind.'), title: 'An old proposal' });
    const mine = w.copy.post({ subchat: 'general', text: 'My first post.' });
    w.copy.actAs(w.cy).post({ subchat: 'general', text: 'An old answer.', replyTo: mine });
    w.notifier.learn(w.copy.view());
    expect(w.notifier.check(w.copy.view())).toEqual([]);
    expect(w.shown).toEqual([]);
    expect(w.notifier.notices()).toEqual([]);
  });

  it('does not notify the first time a group is seen by check', () => {
    const w = world();
    w.copy.actAs(w.bea).propose({ change: page('A rule.'), title: 'A proposal' });
    expect(w.notifier.check(w.copy.view())).toEqual([]);
  });

  it('notifies when a decision waits for the signature of the user, and a click opens it', () => {
    const w = world();
    w.notifier.learn(w.copy.view());
    const code = w.copy.actAs(w.bea).propose({ change: page('New rule.'), title: 'A new rule' });
    const out = w.notifier.check(w.copy.view());
    expect(out).toHaveLength(1);
    expect(out[0].kind).toBe('waiting');
    expect(out[0].group).toBe('The Lane');
    expect(out[0].open).toEqual({ id: w.copy.view().id, tab: 'decide', select: code });
    expect(w.shown).toHaveLength(1);
    expect(w.notifier.notices()).toEqual(out);
  });

  it('does not tell twice about the same decision', () => {
    const w = world();
    w.notifier.learn(w.copy.view());
    w.copy.actAs(w.bea).propose({ change: page('New rule.'), title: 'A new rule' });
    expect(w.notifier.check(w.copy.view())).toHaveLength(1);
    expect(w.notifier.check(w.copy.view())).toEqual([]);
  });

  it('joins several decisions that arrive together into 1 notification', () => {
    const w = world();
    w.notifier.learn(w.copy.view());
    w.copy.actAs(w.bea).propose({ change: page('Rule A.'), title: 'Rule A' });
    w.copy.actAs(w.cy).propose({ change: page('Rule B.'), title: 'Rule B' });
    const out = w.notifier.check(w.copy.view());
    expect(out).toHaveLength(1);
    expect(out[0].body).toBe('2 decisions wait for your signature.');
    expect(out[0].open.select).toBeUndefined();
  });

  it('does not notify for a decision that waits for a team the user is not in', () => {
    const w = world();
    const team = w.copy.actAs(w.bea).propose({
      change: { type: 'team.create', team: { id: 'duo', name: 'Duo team', members: [memberId(w.bea.sign.pub), memberId(w.cy.sign.pub)], pages: [], powers: ['hide-post'] } },
      title: 'Make the Duo team',
    });
    w.copy.sign(team);
    w.copy.actAs(w.cy).sign(team);
    const target = w.copy.actAs(w.cy).post({ subchat: 'general', text: 'A post to hide.' });
    w.notifier.learn(w.copy.view());
    w.copy.actAs(w.bea).propose({ change: { type: 'hide', post: target }, title: 'A duo decision', body: { type: 'team', id: 'duo' } });
    expect(w.notifier.check(w.copy.view())).toEqual([]);
  });

  it('notifies when a decision that the user signed takes effect', () => {
    const w = world();
    const code = w.copy.propose({ change: page('Rule by Alma.'), title: 'Rule by Alma' });
    w.notifier.learn(w.copy.view());
    w.copy.actAs(w.bea).sign(code);
    const out = w.notifier.check(w.copy.view());
    expect(out.map((n) => n.kind)).toEqual(['took-effect']);
    expect(out[0].open).toEqual({ id: w.copy.view().id, tab: 'decide', select: code });
  });

  it('notifies when someone answers a post of the user, and a click opens that sub chat', () => {
    const w = world();
    const mine = w.copy.post({ subchat: 'general', text: 'Who has a ladder?' });
    w.notifier.learn(w.copy.view());
    w.copy.actAs(w.bea).post({ subchat: 'general', text: 'I do.', replyTo: mine });
    const out = w.notifier.check(w.copy.view());
    expect(out.map((n) => n.kind)).toEqual(['answer']);
    expect(out[0].open).toEqual({ id: w.copy.view().id, tab: 'talk', select: 'general' });
  });

  it('does not notify for a post that answers nobody, or that answers someone else', () => {
    const w = world();
    const theirs = w.copy.actAs(w.bea).post({ subchat: 'general', text: 'A question.' });
    w.notifier.learn(w.copy.view());
    w.copy.actAs(w.cy).post({ subchat: 'general', text: 'A loose remark.' });
    w.copy.actAs(w.cy).post({ subchat: 'general', text: 'An answer to Bea.', replyTo: theirs });
    expect(w.notifier.check(w.copy.view())).toEqual([]);
  });
});

describe('the actions of the user never notify the user', () => {
  it('a proposal, a signature that decides it and an answer to oneself stay quiet', () => {
    const w = world();
    w.notifier.learn(w.copy.view());
    const mine = w.copy.propose({ change: page('Rule by Alma.'), title: 'Rule by Alma' });
    w.notifier.learn(w.copy.view());
    expect(w.notifier.check(w.copy.view())).toEqual([]);
    const target = w.copy.actAs(w.cy).post({ subchat: 'general', text: 'A post to hide.' });
    w.notifier.learn(w.copy.view());
    const theirs = w.copy.actAs(w.bea).propose({ change: { type: 'hide', post: target }, title: 'Hide a post' });
    expect(w.notifier.check(w.copy.view()).map((n) => n.kind)).toEqual(['waiting']);
    // Alma signs the proposal of Bea, which decides it (2 of 3). The service calls learn() after her action.
    w.copy.sign(theirs);
    w.notifier.learn(w.copy.view());
    expect(w.notifier.check(w.copy.view())).toEqual([]);
    // The proposal of Alma was never decided, so Bea's signature later is news to her.
    w.copy.actAs(w.bea).sign(mine);
    expect(w.notifier.check(w.copy.view()).map((n) => n.kind)).toEqual(['took-effect']);
    expect(w.shown.map((n) => n.kind)).toEqual(['waiting', 'took-effect']);
  });

  it('a post by the user that answers a post of the user stays quiet', () => {
    const w = world();
    const first = w.copy.post({ subchat: 'general', text: 'First.' });
    w.notifier.learn(w.copy.view());
    w.copy.post({ subchat: 'general', text: 'Second.', replyTo: first });
    expect(w.notifier.check(w.copy.view())).toEqual([]);
  });
});

describe('the setting', () => {
  it('shows nothing while notifications are off, and does not tell later what happened meanwhile', () => {
    const w = world();
    w.notifier.learn(w.copy.view());
    w.settings.notifications = false;
    w.copy.actAs(w.bea).propose({ change: page('Quiet rule.'), title: 'Quiet rule' });
    expect(w.notifier.check(w.copy.view())).toEqual([]);
    w.settings.notifications = true;
    expect(w.notifier.check(w.copy.view())).toEqual([]);
    w.copy.actAs(w.cy).propose({ change: page('Loud rule.'), title: 'Loud rule' });
    expect(w.notifier.check(w.copy.view()).map((n) => n.kind)).toEqual(['waiting']);
    expect(w.notifier.notices()).toHaveLength(1);
  });

  it('is stored in a file, on by default, and a broken file gives the default', () => {
    const dir = mkdtempSync(join(tmpdir(), 'notify-'));
    const file = join(dir, 'settings.json');
    expect(loadSettings(file)).toEqual({ notifications: true });
    saveSettings(file, { notifications: false });
    expect(loadSettings(file)).toEqual({ notifications: false });
    saveSettings(join(dir, 'broken.json'), { notifications: 'maybe' } as unknown as AppSettings);
    expect(loadSettings(join(dir, 'broken.json'))).toEqual({ notifications: true });
  });
});

describe('the words of a notification', () => {
  it('name the group and the kind, and never hold a post or the title of a decision', () => {
    const w = world();
    const mine = w.copy.post({ subchat: 'general', text: 'My own question about the roof.' });
    w.notifier.learn(w.copy.view());
    w.copy.actAs(w.bea).post({ subchat: 'general', text: SECRET, replyTo: mine });
    w.copy.actAs(w.bea).propose({ change: page(SECRET), title: SECRET });
    const out = w.notifier.check(w.copy.view());
    expect(out.map((n) => n.kind).sort()).toEqual(['answer', 'waiting']);
    const all = JSON.stringify(w.notifier.notices());
    for (const part of ['gate code', '4471', 'roof', 'nobody must say it']) expect(all).not.toContain(part);
    for (const n of out) {
      expect(n.title).toBe('The Lane');
      expect(n.group).toBe('The Lane');
      expect(n.body.split(' ').length).toBeGreaterThanOrEqual(6);
      expect(n.body).not.toMatch(/[:?]|\u2014|\u2013/);
    }
  });
});
