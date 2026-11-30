import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { FileKeyStore, MemoryKeyStore, newKeyPair, ready, type KeyStore } from '../src/index.js';

beforeAll(async () => {
  await ready();
});

function behavesLikeAKeyStore(make: () => KeyStore) {
  it('gives null for a name it does not hold, and an empty list of names', () => {
    const store = make();
    expect(store.get('ann')).toBeNull();
    expect(store.names()).toEqual([]);
  });

  it('put, get and names', () => {
    const store = make();
    const ann = newKeyPair();
    const bob = newKeyPair();
    store.put('ann', ann);
    store.put('bob', bob);
    expect(store.get('ann')).toEqual(ann);
    expect(store.get('bob')).toEqual(bob);
    expect([...store.names()].sort()).toEqual(['ann', 'bob']);
  });

  it('put again under the same name replaces the key', () => {
    const store = make();
    const first = newKeyPair();
    const second = newKeyPair();
    store.put('ann', first);
    store.put('ann', second);
    expect(store.get('ann')).toEqual(second);
    expect(store.names()).toEqual(['ann']);
  });
}

describe('MemoryKeyStore', () => {
  behavesLikeAKeyStore(() => new MemoryKeyStore());
});

describe('FileKeyStore', () => {
  const dirs: string[] = [];
  const fresh = () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'protocol0-keys-'));
    dirs.push(dir);
    return path.join(dir, 'keys.json');
  };
  afterAll(() => {
    for (const d of dirs) fs.rmSync(d, { recursive: true, force: true });
  });

  behavesLikeAKeyStore(() => new FileKeyStore(fresh()));

  it('a store reopened on the same path gives the same key', () => {
    const file = fresh();
    const key = newKeyPair();
    const first = new FileKeyStore(file);
    first.put('ann', key);

    const reopened = new FileKeyStore(file);
    expect(reopened.get('ann')).toEqual(key);
    expect(reopened.names()).toEqual(['ann']);
  });
});
