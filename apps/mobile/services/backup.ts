// Backup to a file the user keeps (Files, Drive, WhatsApp to self), restore from one, and delete all.
// Every path replans afterwards so booked alarms match the data.

import {
  deleteAllData,
  exportBackup,
  exportCsv,
  getSettings,
  isLocked,
  lockBackup,
  readBackup,
  restoreBackup,
  type Backup,
  type BackupError,
  type UnlockError,
  unlockBackup,
} from '@munshi/db';
import Constants from 'expo-constants';
import { getRandomBytes } from 'expo-crypto';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { getKv, setKv, type AppDb } from '@/db';
import i18n from '@/i18n';
import { applySettings, deviceTimeZone } from '@/lib/format';

import { lastAlarmError, replan } from './planner';

function backupJson({ db, ctx }: AppDb, now: number): string {
  const backup = exportBackup(db, { spaceId: ctx.spaceId, ownerId: ctx.ownerId }, now);
  return JSON.stringify({ ...backup, app: Constants.expoConfig?.version ?? null });
}

/**
 * Shared files stay in the cache until the next share: on Android the share sheet returns before the
 * chosen app (Drive, Files, WhatsApp) has finished reading, so deleting straight away could hand it a
 * missing file. Older copies are cleared here, at the start of the next share.
 */
export function clearShared(prefix: string): void {
  try {
    for (const entry of Paths.cache.list()) {
      if (entry instanceof File && entry.name.startsWith(prefix)) entry.delete();
    }
  } catch {
    // A file another app still holds open: it goes with the next cache clear.
  }
}

/**
 * Writes the backup to the cache and opens the share sheet. With a passphrase the file is encrypted
 * (ADR 0019) and can't be restored without it.
 */
export async function shareBackup(appDb: AppDb, passphrase?: string): Promise<void> {
  clearShared('lifedesk-backup-');
  const now = Date.now();
  const stamp = new Date(now).toISOString().slice(0, 10);
  const file = new File(Paths.cache, `lifedesk-backup-${stamp}.json`);
  file.create();
  const json = backupJson(appDb, now);
  await file.write(passphrase ? await lockBackup(json, passphrase, (n) => getRandomBytes(n)) : json);
  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/json',
    dialogTitle: i18n.t('you:backup.shareTitle'),
  });
  // The share sheet can't tell us where the file went, so a finished share counts as a backup.
  setKv(appDb.db, 'backup.lastAt', new Date(now).toISOString());
}

const DAY = 86_400_000;
export const BACKUP_EVERY_DAYS = 30;

export function lastBackupAt(appDb: AppDb): string | null {
  return getKv<string>(appDb.db, 'backup.lastAt') ?? null;
}

/**
 * Everything lives on this phone, so Today asks for a backup once there is something to lose:
 * a month after the last one, or a week after the first item if there has never been one.
 * "Later" quiets it for a week.
 */
export function backupDue(appDb: AppDb, now: number, firstItemAt: string | null): boolean {
  if (!firstItemAt) return false;
  const quietUntil = getKv<string>(appDb.db, 'backup.quietUntil');
  if (quietUntil && Date.parse(quietUntil) > now) return false;
  const last = lastBackupAt(appDb);
  const since = last ? Date.parse(last) : Date.parse(firstItemAt);
  return now - since > (last ? BACKUP_EVERY_DAYS : 7) * DAY;
}

export function quietBackupNudge(appDb: AppDb, now: number) {
  setKv(appDb.db, 'backup.quietUntil', new Date(now + 7 * DAY).toISOString());
}

// Before Delete everything or a restore, the app keeps one copy of what was there, so a wrong tap or the
// wrong file can be taken back. Private app storage only, never shared.
const snapshotFile = () => new File(Paths.document, 'lifedesk-before-last-change.json');

async function takeSnapshot(appDb: AppDb): Promise<void> {
  const file = snapshotFile();
  if (file.exists) file.delete();
  file.create();
  await file.write(backupJson(appDb, Date.now()));
}

/** When the copy taken before the last delete or restore was made, if there is one. */
export function snapshotDate(): string | null {
  const file = snapshotFile();
  if (!file.exists) return null;
  try {
    const parsed = JSON.parse(file.textSync()) as { exportedAt?: unknown };
    return typeof parsed.exportedAt === 'string' ? parsed.exportedAt : null;
  } catch {
    return null;
  }
}

/** Puts back what was there before the last delete or restore. */
export async function undoLastChange(appDb: AppDb): Promise<number> {
  const read = readBackup(JSON.parse(await snapshotFile().text()));
  if (!read.ok) throw new Error(read.error);
  return applyBackup(appDb, read.value, false);
}

async function applyBackup(appDb: AppDb, backup: Backup, snapshot: boolean): Promise<number> {
  const { db, ctx } = appDb;
  if (snapshot) await takeSnapshot(appDb);
  const { items } = restoreBackup(db, backup);
  ctx.spaceId = backup.identity.spaceId;
  ctx.ownerId = backup.identity.ownerId;
  setKv(db, 'space.id', ctx.spaceId);
  setKv(db, 'owner.id', ctx.ownerId);
  setKv(db, 'onboarded', true);
  applySettings(getSettings(db));
  await replan(db);
  return items;
}

/** Everything logged as a spreadsheet file, for Sheets or Excel. */
export async function shareCsv({ db }: AppDb): Promise<void> {
  const stamp = new Date().toISOString().slice(0, 10);
  clearShared('lifedesk-history-');
  const file = new File(Paths.cache, `lifedesk-history-${stamp}.csv`);
  file.create();
  // The byte order mark tells Excel the file is UTF-8, so Hindi and ₹ don't turn into junk.
  await file.write('\uFEFF' + exportCsv(db, deviceTimeZone()));
  await Sharing.shareAsync(file.uri, { mimeType: 'text/csv', dialogTitle: i18n.t('you:backup.csvTitle') });
}

export type PickedBackup =
  | { ok: true; restore: () => Promise<number>; items: number; exportedAt: string }
  | { ok: 'locked'; unlock: (passphrase: string) => Promise<PickedBackup> }
  | { ok: false; error: BackupError | UnlockError | 'canceled' | 'unreadable' };

function checkBackup(appDb: AppDb, data: unknown): PickedBackup {
  const read = readBackup(data);
  if (!read.ok) return read;
  const backup = read.value;
  return {
    ok: true,
    items: backup.tables.items.length,
    exportedAt: backup.exportedAt,
    restore: () => applyBackup(appDb, backup, true),
  };
}

/** Lets the user pick a file and checks it. Nothing is replaced until `restore` is called. */
export async function pickBackup(appDb: AppDb): Promise<PickedBackup> {
  const picked = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/plain', '*/*'],
    copyToCacheDirectory: true,
  });
  if (picked.canceled || !picked.assets[0]) return { ok: false, error: 'canceled' };
  let data: unknown;
  try {
    data = JSON.parse(await new File(picked.assets[0].uri).text());
  } catch {
    return { ok: false, error: 'unreadable' };
  }
  if (!isLocked(data)) return checkBackup(appDb, data);
  return {
    ok: 'locked',
    unlock: async (passphrase) => {
      const opened = await unlockBackup(data, passphrase);
      if (!opened.ok) return opened;
      try {
        return checkBackup(appDb, JSON.parse(opened.value));
      } catch {
        return { ok: false, error: 'unreadable' };
      }
    },
  };
}

/** Rejects if alarms couldn't be cancelled, so the screen can say so; the data is gone either way. */
export async function deleteEverything(appDb: AppDb): Promise<void> {
  await takeSnapshot(appDb);
  deleteAllData(appDb.db);
  applySettings(getSettings(appDb.db));
  await replan(appDb.db);
  if (lastAlarmError) throw new Error(lastAlarmError.message);
}
