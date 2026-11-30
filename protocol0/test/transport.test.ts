import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { FolderStore, MemoryHub, ready, type Transport, type WireItem } from '../src/index.js';
import { group } from './helpers.js';

beforeAll(async () => {
  await ready();
});

function someItems(): { items: WireItem[]; id: string } {
  const { copies } = group(3);
  copies[0]!.post({ subchat: 'general', text: 'one' });
  copies[0]!.post({ subchat: 'general', text: 'two' });
  return { items: copies[0]!.items(), id: copies[0]!.id };
}

const codes = (items: WireItem[]) => items.map((i) => i.code).sort();

function behavesLikeATransport(make: () => Transport) {
  it('pull from a box that was never pushed to gives nothing', async () => {
    const t = make();
    const got = await t.pull('nobody', 0);
    expect(got.items).toEqual([]);
  });

  it('push then pull gives the same entries', async () => {
    const t = make();
    const { items } = someItems();
    await t.push('box', items);
    const got = await t.pull('box', 0);
    expect(codes(got.items)).toEqual(codes(items));
    expect(got.next).toBeGreaterThan(0);
  });

  it('pull with since gives only what came after', async () => {
    const t = make();
    const { items } = someItems();
    const first = items.slice(0, 2);
    const rest = items.slice(2);
    expect(rest.length).toBeGreaterThan(0);

    await t.push('box', first);
    const a = await t.pull('box', 0);
    expect(codes(a.items)).toEqual(codes(first));

    await t.push('box', rest);
    const b = await t.pull('box', a.next);
    expect(codes(b.items)).toEqual(codes(rest));

    const c = await t.pull('box', b.next);
    expect(c.items).toEqual([]);
  });

  it('boxes do not mix', async () => {
    const t = make();
    const { items } = someItems();
    await t.push('one', items.slice(0, 2));
    await t.push('two', items.slice(2));
    expect(codes((await t.pull('one', 0)).items)).toEqual(codes(items.slice(0, 2)));
    expect(codes((await t.pull('two', 0)).items)).toEqual(codes(items.slice(2)));
  });
}

describe('MemoryHub', () => {
  behavesLikeATransport(() => new MemoryHub());

  it('has a name', () => {
    expect(new MemoryHub('test hub').name).toBe('test hub');
  });
});

describe('FolderStore', () => {
  const dirs: string[] = [];
  const fresh = () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'protocol0-folder-'));
    dirs.push(dir);
    return dir;
  };
  afterAll(() => {
    for (const d of dirs) fs.rmSync(d, { recursive: true, force: true });
  });

  behavesLikeATransport(() => new FolderStore(fresh()));

  it('records() lists the record ids held in the folder', async () => {
    const store = new FolderStore(fresh());
    expect(store.records()).toEqual([]);
    const { items, id } = someItems();
    await store.push(id, items);
    expect(store.records()).toContain(id);
  });

  it('a second FolderStore on the same folder sees the same entries', async () => {
    const dir = fresh();
    const { items, id } = someItems();
    await new FolderStore(dir).push(id, items);
    const got = await new FolderStore(dir).pull(id, 0);
    expect(codes(got.items)).toEqual(codes(items));
  });
});
