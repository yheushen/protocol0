// Run 15: rename, close, leave and remove from this computer, on the service behind the bridge.
// Electron is replaced by a stub. The key lives in a plain test key file in a folder that the test deletes at the end.
import { it, expect, vi, beforeAll, afterAll } from 'vitest';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { ready, Copy, FileKeyStore, FolderStore, PROTOCOL_0_1, PROTOCOL_0_2 } from 'protocol0';
import type { StartGroupInput } from '../src/shared/api';
import { nameBefore } from '../src/screens/b-decide/changes';

vi.mock('electron', () => ({ safeStorage: {}, clipboard: { writeText: () => undefined } }));
const { Service } = await import('../src/main/service');

let tmp = '';
beforeAll(async () => {
  await ready();
  tmp = mkdtempSync(join(import.meta.dirname, '.run15-tmp-'));
});
afterAll(() => {
  if (tmp) rmSync(tmp, { recursive: true, force: true });
});

const dirsOf = (name: string) => {
  const dir = join(tmp, name);
  return { dataDir: join(dir, 'data'), home: join(dir, 'home'), testKeyFile: join(dir, 'test-keys.json') };
};

async function serviceAt(name: string) {
  const svc = await Service.create(dirsOf(name));
  clearInterval((svc as unknown as { timer: ReturnType<typeof setInterval> }).timer);
  return svc;
}

it('Run 15: a new group starts on protocol0 0.2, and a rename shows the name before and after', async () => {
  const svc = await serviceAt('rename');
  svc.makeKey('Pia');
  const id = svc.startGroup({ name: 'Garden', threshold: 'half', inside: false } as StartGroupInput).id;
  expect(svc.group(id).view.settings.protocol).toEqual(PROTOCOL_0_2);
  expect(svc.status().protocols.map((x) => x.version)).toEqual(['0.1', '0.2']);
  const r = svc.act(id, { type: 'rename', name: '  Garden club  ', title: 'Rename the group to Garden club' });
  expect(r.ok).toBe(true);
  const d = svc.group(id);
  expect(d.view.name).toBe('Garden club');
  expect(svc.status().groups.find((g) => g.id === id)?.name).toBe('Garden club');
  const p = d.view.proposals.find((x) => x.change.type === 'group.rename')!;
  expect(nameBefore(d.view, d.startName, p)).toBe('Garden');
});

it('Run 15: a closed group reads only, and an objection to the closing opens it again', async () => {
  const svc = await serviceAt('close');
  svc.makeKey('Pia');
  const id = svc.startGroup({ name: 'Garden', threshold: 'half', inside: false } as StartGroupInput).id;
  const close = svc.act(id, { type: 'close', title: 'Close the group' });
  expect(close.ok).toBe(true);
  expect(svc.group(id).view.closed).toBe(true);
  expect(svc.group(id).view.canWrite).toBe(false);
  expect(svc.status().groups.find((g) => g.id === id)?.closed).toBe(true);
  expect(svc.act(id, { type: 'post', subchat: svc.group(id).view.subchats[0]!.id, text: 'Hello' }).ok).toBe(false);
  const obj = svc.act(id, { type: 'object', target: close.code!, reason: 'We still need it.' });
  expect(obj.ok).toBe(true);
  expect(svc.group(id).view.closed).toBe(false);
  expect(svc.group(id).view.canWrite).toBe(true);
});

it('Run 15: a group of protocol0 0.1 moves to 0.2 by a constitution change, then renames', async () => {
  const names = dirsOf('move');
  const first = await serviceAt('move');
  first.makeKey('Pia');
  // A group made before this run: the same key starts it on 0.1, in the shared folder.
  const key = new FileKeyStore(names.testKeyFile).get('me')!;
  const old = Copy.start({ key, me: { name: 'Pia' }, name: 'Old group', runs: PROTOCOL_0_1, subchats: [{ id: 'general', name: 'General' }] });
  new FolderStore(join(names.home, 'records')).save(old);
  const svc = await serviceAt('move');
  const id = old.id;
  expect(svc.group(id).view.settings.protocol).toEqual(PROTOCOL_0_1);
  expect(svc.group(id).view.canWrite).toBe(true);
  expect(svc.act(id, { type: 'rename', name: 'New name', title: 'Rename' }).ok).toBe(false);
  const move = svc.act(id, { type: 'propose', change: { type: 'constitution', settings: { protocol: { ...PROTOCOL_0_2 } } }, title: 'Move to protocol0 0.2' });
  expect(move.ok).toBe(true);
  expect(svc.group(id).view.settings.protocol).toEqual(PROTOCOL_0_2);
  expect(svc.act(id, { type: 'rename', name: 'New name', title: 'Rename' }).ok).toBe(true);
  expect(svc.group(id).view.name).toBe('New name');
});

it('Run 15: a member who leaves reads only', async () => {
  const svc = await serviceAt('leave');
  svc.makeKey('Pia');
  const id = svc.startGroup({ name: 'Garden', threshold: 'half', inside: false } as StartGroupInput).id;
  expect(svc.act(id, { type: 'leave' }).ok).toBe(true);
  const v = svc.group(id).view;
  expect(v.me.role).toBe('left');
  expect(v.canWrite).toBe(false);
});

it('Run 15: remove from this computer moves the record out of the shared folder, writes no entry, and Bring back moves it back', async () => {
  const names = dirsOf('remove');
  const svc = await serviceAt('remove');
  svc.makeKey('Pia');
  const id = svc.startGroup({ name: 'Garden', threshold: 'half', inside: false } as StartGroupInput).id;
  const entries = svc.group(id).view.entries.length;
  const shared = join(names.home, 'records', id);
  expect(existsSync(shared)).toBe(true);
  const after = await svc.removeFromComputer(id);
  expect(existsSync(shared)).toBe(false);
  expect(existsSync(join(names.dataDir, 'removed', id))).toBe(true);
  expect(after.groups.some((g) => g.id === id)).toBe(false);
  expect(after.removed.map((r) => [r.id, r.name])).toEqual([[id, 'Garden']]);
  // A new start of the app keeps it removed.
  const again = await serviceAt('remove');
  expect(again.status().groups.some((g) => g.id === id)).toBe(false);
  expect(again.status().removed).toHaveLength(1);
  const back = await again.bringBack(id);
  expect(existsSync(shared)).toBe(true);
  expect(back.removed).toHaveLength(0);
  expect(back.groups.some((g) => g.id === id)).toBe(true);
  // No entry was written by removing it.
  expect(again.group(id).view.entries.length).toBe(entries);
});
