// Run 10: the fixes before the pilot, tested on the service behind the bridge and on the helpers of the screens.
// Electron is replaced by a stub. The key lives in a plain test key file in a folder that the test deletes at the end.
import { it, expect, vi, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { ready, TWO_OF_THREE } from 'protocol0';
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
  svc.startGroup({ name, kit: 'keep', threshold: 'half', inside: false } as StartGroupInput).id;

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
