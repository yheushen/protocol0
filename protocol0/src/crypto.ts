// Crypto helpers. protocol0 writes no cryptography of its own:
// signatures and hashes come from @noble, sealing from libsodium.
import * as ed from '@noble/ed25519';
import { sha256, sha512 } from '@noble/hashes/sha2.js';
import { bytesToHex, hexToBytes } from '@noble/hashes/utils.js';
import sodium from 'libsodium-wrappers';

ed.hashes.sha512 = sha512;

let isReady = false;

/** Call once before using protocol0. It loads the sealing library. */
export async function ready(): Promise<void> {
  if (isReady) return;
  await sodium.ready;
  isReady = true;
}

function needReady(): void {
  if (!isReady) throw new Error('protocol0: call ready() first');
}

export const enc = new TextEncoder();
export const dec = new TextDecoder();

export const toHex = bytesToHex;
export const fromHex = hexToBytes;

export function toB64(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString('base64');
}
export function fromB64(text: string): Uint8Array {
  return new Uint8Array(Buffer.from(text, 'base64'));
}

/** JSON with sorted keys, so the same value always gives the same bytes. */
export function canonical(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).filter((k) => obj[k] !== undefined).sort();
  return '{' + keys.map((k) => JSON.stringify(k) + ':' + canonical(obj[k])).join(',') + '}';
}

export function hashText(text: string): string {
  return bytesToHex(sha256(enc.encode(text)));
}
export function hashBytes(bytes: Uint8Array): string {
  return bytesToHex(sha256(bytes));
}

/** A key of 1 computer or 1 app. The secret halves never leave the computer. */
export interface KeyPair {
  sign: { pub: string; sec: string };
  box: { pub: string; sec: string };
}
export interface PublicKey {
  sign: string;
  box: string;
}

export function newKeyPair(): KeyPair {
  needReady();
  const sec = ed.utils.randomSecretKey();
  const pub = ed.getPublicKey(sec);
  const box = sodium.crypto_box_keypair();
  return {
    sign: { pub: bytesToHex(pub), sec: bytesToHex(sec) },
    box: { pub: bytesToHex(box.publicKey), sec: bytesToHex(box.privateKey) },
  };
}

/** A key made from a 32-byte seed (hex), so recovery words can make the same key again. */
export function keyPairFromSeed(seedHex: string): KeyPair {
  needReady();
  const seed = hexToBytes(seedHex);
  const sec = sha256(new Uint8Array([...enc.encode('protocol0 sign '), ...seed]));
  const box = sodium.crypto_box_seed_keypair(sha256(new Uint8Array([...enc.encode('protocol0 box '), ...seed])));
  return {
    sign: { pub: bytesToHex(ed.getPublicKey(sec)), sec: bytesToHex(sec) },
    box: { pub: bytesToHex(box.publicKey), sec: bytesToHex(box.privateKey) },
  };
}

/** A signing key made from a seed, used for one-time invite codes. */
export function signKeyFromSeed(seed: string): { pub: string; sec: string } {
  const sec = sha256(enc.encode('protocol0 invite ' + seed));
  return { pub: bytesToHex(ed.getPublicKey(sec)), sec: bytesToHex(sec) };
}

export function publicOf(k: KeyPair): PublicKey {
  return { sign: k.sign.pub, box: k.box.pub };
}

export function signText(text: string, secHex: string): string {
  return bytesToHex(ed.sign(enc.encode(text), hexToBytes(secHex)));
}

export function verifyText(text: string, sigHex: string, pubHex: string): boolean {
  try {
    return ed.verify(hexToBytes(sigHex), enc.encode(text), hexToBytes(pubHex));
  } catch {
    return false;
  }
}

/** A short code for showing a key or an entry to a person. */
export function shortCode(hex: string): string {
  return hashText(hex).slice(0, 6);
}

export function randomKey(): string {
  needReady();
  return bytesToHex(sodium.randombytes_buf(sodium.crypto_secretbox_KEYBYTES));
}

export function randomId(bytes = 16): string {
  needReady();
  return bytesToHex(sodium.randombytes_buf(bytes));
}

/** The 32 letters of invite and link codes: no 0, 1, I or O, which are easy to mix up. */
export const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * n letters of CODE_ALPHABET from the cryptographic random source (libsodium).
 * Each letter takes the low 5 bits of 1 random byte. 256 is 8 x 32, so every letter is equally likely (no bias).
 */
export function randomCodeWords(n: number): string {
  needReady();
  const raw = sodium.randombytes_buf(n);
  let out = '';
  for (let i = 0; i < n; i++) out += CODE_ALPHABET[raw[i] & 31];
  return out;
}

/** Seal bytes with a shared key. Without the key the result cannot be read. */
export function sealWithKey(plain: string, keyHex: string): string {
  needReady();
  const nonce = sodium.randombytes_buf(sodium.crypto_secretbox_NONCEBYTES);
  const box = sodium.crypto_secretbox_easy(enc.encode(plain), nonce, hexToBytes(keyHex));
  const out = new Uint8Array(nonce.length + box.length);
  out.set(nonce);
  out.set(box, nonce.length);
  return toB64(out);
}

export function openWithKey(sealed: string, keyHex: string): string | null {
  needReady();
  try {
    const raw = fromB64(sealed);
    const n = sodium.crypto_secretbox_NONCEBYTES;
    const plain = sodium.crypto_secretbox_open_easy(raw.slice(n), raw.slice(0, n), hexToBytes(keyHex));
    return dec.decode(plain);
  } catch {
    return null;
  }
}

/** Seal bytes for 1 public box key. Only the holder of its secret half can open it. */
export function sealTo(plain: string, boxPubHex: string): string {
  needReady();
  return toB64(sodium.crypto_box_seal(enc.encode(plain), hexToBytes(boxPubHex)));
}

export function openSealed(sealed: string, box: { pub: string; sec: string }): string | null {
  needReady();
  try {
    return dec.decode(sodium.crypto_box_seal_open(fromB64(sealed), hexToBytes(box.pub), hexToBytes(box.sec)));
  } catch {
    return null;
  }
}

/** A box key pair made from a shared key, used for the door of a group. */
export function boxKeyFromSecret(keyHex: string): { pub: string; sec: string } {
  needReady();
  const seed = sha256(enc.encode('protocol0 door ' + keyHex));
  const kp = sodium.crypto_box_seed_keypair(seed);
  return { pub: bytesToHex(kp.publicKey), sec: bytesToHex(kp.privateKey) };
}
