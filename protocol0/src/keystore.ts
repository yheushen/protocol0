// Key stores. The app keeps the user's key in the system key store (outside protocol0).
// Tests and example members use these: in memory, or a plain file in the test folder.
import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
import { dirname } from 'node:path';
import type { KeyPair } from './crypto.js';

export interface KeyStore {
  get(name: string): KeyPair | null;
  put(name: string, key: KeyPair): void;
  names(): string[];
}

export class MemoryKeyStore implements KeyStore {
  private keys = new Map<string, KeyPair>();
  get(name: string): KeyPair | null {
    return this.keys.get(name) ?? null;
  }
  put(name: string, key: KeyPair): void {
    this.keys.set(name, key);
  }
  names(): string[] {
    return [...this.keys.keys()];
  }
}

/** A key store in 1 plain JSON file. Only for tests and made-up example members. */
export class FileKeyStore implements KeyStore {
  constructor(readonly path: string) {}
  private read(): Record<string, KeyPair> {
    if (!existsSync(this.path)) return {};
    return JSON.parse(readFileSync(this.path, 'utf8')) as Record<string, KeyPair>;
  }
  get(name: string): KeyPair | null {
    return this.read()[name] ?? null;
  }
  put(name: string, key: KeyPair): void {
    const all = this.read();
    all[name] = key;
    mkdirSync(dirname(this.path), { recursive: true });
    const tmp = this.path + '.tmp';
    writeFileSync(tmp, JSON.stringify(all), { mode: 0o600 });
    renameSync(tmp, this.path);
  }
  names(): string[] {
    return Object.keys(this.read());
  }
}
