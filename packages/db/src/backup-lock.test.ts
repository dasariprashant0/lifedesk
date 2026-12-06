import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';

import { isLocked, lockBackup, unlockBackup } from './backup-lock';

const random = (n: number) => new Uint8Array(randomBytes(n));
const plain = JSON.stringify({ format: 'munshi-backup', note: 'दूध ₹60 '.repeat(5000) });

describe('locked backups', () => {
  it('round-trips with the right passphrase and hides the content', async () => {
    const file = await lockBackup(plain, 'correct horse', random);
    expect(file).not.toContain('दूध');
    const data: unknown = JSON.parse(file);
    expect(isLocked(data)).toBe(true);
    expect(await unlockBackup(data, 'correct horse')).toEqual({ ok: true, value: plain });
  });

  it('refuses a wrong passphrase and a tampered file', async () => {
    const data = JSON.parse(await lockBackup(plain, 'correct horse', random)) as { data: string };
    expect(await unlockBackup(data, 'correct hors')).toEqual({ ok: false, error: 'wrong_passphrase' });
    const tampered = { ...data, data: (data.data[0] === 'A' ? 'B' : 'A') + data.data.slice(1) };
    expect(await unlockBackup(tampered, 'correct horse')).toEqual({ ok: false, error: 'wrong_passphrase' });
  });

  it('rejects files that would cost too much to open, and plain backups', async () => {
    const data = JSON.parse(await lockBackup('{}', 'correct horse', random)) as { kdf: object };
    const heavy = { ...data, kdf: { ...data.kdf, N: 2 ** 22 } };
    expect(await unlockBackup(heavy, 'correct horse')).toEqual({ ok: false, error: 'not_a_backup' });
    expect(isLocked(JSON.parse(plain))).toBe(false);
    expect(await unlockBackup(JSON.parse(plain), 'x')).toEqual({ ok: false, error: 'not_a_backup' });
  });
});

describe('locked backups without TextEncoder (older Hermes)', () => {
  it('still round-trips Hindi and ₹', async () => {
    const { TextEncoder: E, TextDecoder: D } = globalThis;
    try {
      // @ts-expect-error simulating a runtime without them
      delete globalThis.TextEncoder;
      // @ts-expect-error simulating a runtime without them
      delete globalThis.TextDecoder;
      const file = await lockBackup(plain, 'पासवर्ड बहुत लंबा', random);
      expect(await unlockBackup(JSON.parse(file), 'पासवर्ड बहुत लंबा')).toEqual({ ok: true, value: plain });
    } finally {
      Object.assign(globalThis, { TextEncoder: E, TextDecoder: D });
    }
  });
});
