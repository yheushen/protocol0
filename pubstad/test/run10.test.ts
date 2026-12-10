// Run 10: the fixes before the pilot, tested on the service behind the bridge and on the helpers of the screens.
// Electron is replaced by a stub. The key lives in a plain test key file in a folder that the test deletes at the end.
import { it, expect, vi, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { ready, TWO_OF_THREE, Copy, newKeyPair } from 'protocol0';
import { words } from '../src/words/en';
import type { StartGroupInput } from '../src/shared/api';
import { pageBefore, settingLines } from '../src/screens/b-decide/changes';

vi.mock('electron', () => ({ safeStorage: {}, clipboard: { writeText: () => undefined } }));
const { Service } = await import('../src/main/service');

let tmp = '';
beforeAll(async () => {
  await ready();
  tmp = mkdtempSync(join(import.meta.dirname, '.run10-tmp-'));
});
afterAll(() => {
  if (tmp) rmSync(tmp, { recursive: true, force: true });
});

async function freshService(name: string) {
  const dir = join(tmp, name);
  const svc = await Service.create({ dataDir: join(dir, 'data'), home: join(dir, 'home'), testKeyFile: join(dir, 'test-keys.json') });
  clearInterval((svc as unknown as { timer: ReturnType<typeof setInterval> }).timer);
  svc.makeKey('Pia');
  return svc;
}

const start = (svc: Awaited<ReturnType<typeof freshService>>, name: string) =>
  svc.startGroup({ name, threshold: 'half', inside: false } as StartGroupInput).id;

it('Run 10 item 1: a constitution change lists each setting before and after, and a page change gives the text before', async () => {
  const svc = await freshService('item1');
  const id = start(svc, 'Garden');
  // 1 of 1: each change passes at once
  const c = svc.act(id, { type: 'propose', change: { type: 'constitution', settings: { rulePage: TWO_OF_THREE } }, title: 'Change the constitution' });
  expect(c.ok).toBe(true);
  const r = svc.act(id, { type: 'propose', change: { type: 'page', page: 'rules', content: 'Be kind.' }, title: 'New rules' });
  expect(r.ok).toBe(true);
  const d = svc.group(id);
  expect(d.startSettings?.rulePage.kind).toBe('more-than');
  const con = d.view.proposals.find((p) => p.change.type === 'constitution')!;
  expect(con.status).toBe('decided');
  expect(settingLines(d.view, d.startSettings, con)).toEqual(['A rule or a page. More than half before, 2 of every 3 after.']);
  const page = d.view.proposals.find((p) => p.change.type === 'page')!;
  expect(page.status).toBe('decided');
  expect(pageBefore(d.view, page)).toBe(d.view.pages.find((x) => x.id === 'rules')!.versions[0]!.content);
  expect(pageBefore(d.view, page)).not.toBe('Be kind.');
});

it('Run 10 item 3: a code pasted without its relay address gets a message that asks for the whole invite', async () => {
  const svc = await freshService('item3');
  // a real invite code of a group that no relay and no shared folder of this test holds
  const ann = Copy.start({ key: newKeyPair(), me: { name: 'Ann' }, name: 'Bike club', subchats: [{ id: 'general', name: 'General' }] });
  const { code } = ann.invite();
  await expect(svc.join(code)).rejects.toThrow(words.outside.join.noRelay);
  expect(words.outside.join.noRelay).toBe('This text has the code but no relay address. Paste the whole invite, with the address on the line under the code.');
  // with a relay line the message stays as it was
  await expect(svc.join(`${code}\nhttp://127.0.0.1:9`)).rejects.toThrow('no group answers to this code');
}, 60_000);

it('Run 10 item 4: a new group starts with the sub chats General and Newcomers, the page Our list, and no kit', async () => {
  const svc = await freshService('item4');
  const id = start(svc, 'Garden');
  const d = svc.group(id);
  expect(d.view.subchats.map((x) => [x.id, x.name, x.guests])).toEqual([
    ['general', 'General', false],
    ['newcomers', 'Newcomers', true],
  ]);
  expect(d.view.pages.map((x) => x.name)).toContain('Our list');
  expect(d.view.meta.kit).toBeUndefined();
  expect(d.kit).toBe('none');
  expect(svc.status().groups.find((g) => g.id === id)!.kit).toBe('none');
});

it('Run 10 item 5: a decided objection says it stopped an open decision, or undid one that had passed', () => {
  const W = words.decide.decide.changes;
  expect(W.objection({ no: 4, needed: 3, done: true, undid: false })).toBe('It stopped decision 4 because 3 signatures were reached.');
  expect(W.objection({ no: 4, needed: 3, done: true, undid: true })).toBe('It undid decision 4 because 3 signatures were reached.');
  expect(W.objectionNet({ no: 9, needed: 4, done: true, undid: false })).toBe('It stopped network decision 9 because 4 towns signed it.');
  expect(W.objectionNet({ no: 9, needed: 4, done: true, undid: true })).toBe('It undid network decision 9 because 4 towns signed it.');
});
