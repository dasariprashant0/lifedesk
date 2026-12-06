// Passphrase-locked backup files (ADR 0019). The plain backup JSON is encrypted with AES-256-GCM under a key
// derived from the passphrase with scrypt. The file records the KDF and its parameters, so they can be raised
// later without breaking old files. Pure JS (noble), so no native library; randomness comes from the caller.

import { gcm } from '@noble/ciphers/aes.js';
import { scryptAsync } from '@noble/hashes/scrypt.js';

export const LOCKED_FORMAT = 'lifedesk-backup-locked';
const LOCKED_VERSION = 1;

/** scrypt cost. N=2^14 is a few seconds of pure JS on a mid-range phone; raise it here, old files keep theirs. */
const SCRYPT = { N: 2 ** 14, r: 8, p: 1 } as const;
export const MIN_PASSPHRASE = 8;

type Locked = {
  format: typeof LOCKED_FORMAT;
  version: number;
  kdf: { name: 'scrypt'; N: number; r: number; p: number; salt: string };
  cipher: 'aes-256-gcm';
  nonce: string;
  data: string;
};

export type UnlockError = 'wrong_passphrase' | 'not_a_backup' | 'newer_version';

// Hermes may lack TextEncoder/TextDecoder; fall back to the URI round trip, which is UTF-8.
const utf8 = (text: string): Uint8Array =>
  typeof TextEncoder === 'function'
    ? new TextEncoder().encode(text)
    : Uint8Array.from(unescape(encodeURIComponent(text)), (c) => c.charCodeAt(0));
const fromUtf8 = (bytes: Uint8Array): string =>
  typeof TextDecoder === 'function'
    ? new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    : decodeURIComponent(escape(binary(bytes)));

function binary(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return s;
}

const toBase64 = (bytes: Uint8Array): string => btoa(binary(bytes));

function fromBase64(text: string): Uint8Array {
  const s = atob(text);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

const deriveKey = (passphrase: string, salt: Uint8Array, k: { N: number; r: number; p: number }) =>
  scryptAsync(utf8(passphrase.normalize('NFKC')), salt, { ...k, dkLen: 32, maxmem: 2 ** 27 });

export function isLocked(data: unknown): boolean {
  return (data as { format?: unknown } | null)?.format === LOCKED_FORMAT;
}

/** Encrypts the backup text. `random(n)` must return n cryptographically random bytes. */
export async function lockBackup(
  plain: string,
  passphrase: string,
  random: (n: number) => Uint8Array,
): Promise<string> {
  const salt = random(16);
  const nonce = random(12);
  const key = await deriveKey(passphrase, salt, SCRYPT);
  const sealed = gcm(key, nonce).encrypt(utf8(plain));
  const file: Locked = {
    format: LOCKED_FORMAT,
    version: LOCKED_VERSION,
    kdf: { name: 'scrypt', ...SCRYPT, salt: toBase64(salt) },
    cipher: 'aes-256-gcm',
    nonce: toBase64(nonce),
    data: toBase64(sealed),
  };
  return JSON.stringify(file);
}

/** Decrypts a locked file back to the plain backup text. GCM's tag check catches a wrong passphrase. */
export async function unlockBackup(
  data: unknown,
  passphrase: string,
): Promise<{ ok: true; value: string } | { ok: false; error: UnlockError }> {
  const f = data as Partial<Locked> | null;
  if (!f || f.format !== LOCKED_FORMAT || f.kdf?.name !== 'scrypt' || f.cipher !== 'aes-256-gcm')
    return { ok: false, error: 'not_a_backup' };
  if ((f.version ?? 0) > LOCKED_VERSION) return { ok: false, error: 'newer_version' };
  if (typeof f.nonce !== 'string' || typeof f.data !== 'string') return { ok: false, error: 'not_a_backup' };
  const { N, r, p, salt } = f.kdf;
  // A crafted file can't make the phone run out of memory or spin for minutes.
  if (N > 2 ** 16 || r > 8 || p > 4) return { ok: false, error: 'not_a_backup' };
  try {
    const key = await deriveKey(passphrase, fromBase64(salt), { N, r, p });
    return { ok: true, value: fromUtf8(gcm(key, fromBase64(f.nonce)).decrypt(fromBase64(f.data))) };
  } catch {
    return { ok: false, error: 'wrong_passphrase' };
  }
}
