# 0019. Backup files can be locked with a passphrase

- Status: accepted
- Date: 2026-12-06
- Amends: [0014](0014-backup-encryption.md)

## Context

ADR 0014 assumed backups would go to the Google Drive app data folder, with a Standard mode (random key kept next to the file) and a Private mode (passphrase). v1 ships without a Drive integration: backups are a file the user shares to Files, Drive or WhatsApp, and Android Auto Backup copies the database to the user's Google account. A random key stored next to the file adds nothing for a file the user carries around, and ADR 0014 named a native KDF library, which we would rather not add for one screen.

## Decision

- A backup file is plain JSON by default. The Backup screen offers **Lock with a passphrase** (at least 8 characters, typed twice). The screen says plainly that without the passphrase nobody can open the file, and there is no reset.
- Locked files use scrypt (N=2^14, r=8, p=1, 16-byte salt) to derive a 256-bit key and AES-256-GCM (12-byte nonce) to encrypt the backup JSON. The file records format `lifedesk-backup-locked`, its version, the KDF and its parameters, so the cost can be raised later and old files still open. The GCM tag rejects a wrong passphrase or a changed file.
- Both are pure JavaScript from `@noble/ciphers` and `@noble/hashes` (audited, no dependencies), so there is no native code. Randomness comes from `expo-crypto`.
- Restore detects a locked file and asks for its passphrase before the usual "Replace this phone's data?" step. KDF parameters above N=2^16 or r=8 are refused, so a crafted file can't exhaust memory.
- No recovery code in v1. Standard mode returns with a Drive integration, if one is built.

## Consequences

- One extra screen state to test on a real phone, including how long scrypt takes on a low-end device. If it is over about 5 seconds, lower N for new files (old files keep theirs).
- The safety copy kept before Delete everything or a restore stays plain, in private app storage.
- Android Auto Backup is unchanged: Google encrypts it with the phone's screen lock on Android 9 and later.
