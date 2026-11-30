// The user's key in the key store of the system, through Electron safeStorage.
// Tests never use this; they pass a plain key file instead.
import { safeStorage } from 'electron';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import type { KeyPair, KeyStore } from 'protocol0';

export class SafeKeyStore implements KeyStore {
  constructor(private readonly file: string) {}
  private read(): Record<string, KeyPair> {
    if (!existsSync(this.file)) return {};
    return JSON.parse(safeStorage.decryptString(readFileSync(this.file))) as Record<string, KeyPair>;
  }
  get(name: string): KeyPair | null {
    return this.read()[name] ?? null;
  }
  put(name: string, key: KeyPair): void {
    const all = this.read();
    all[name] = key;
    writeFileSync(this.file, safeStorage.encryptString(JSON.stringify(all)), { mode: 0o600 });
  }
  names(): string[] {
    return Object.keys(this.read());
  }
}
