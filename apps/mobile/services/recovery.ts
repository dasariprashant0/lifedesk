// When the database won't open (a corrupt file, a full disk mid-write, a failed migration), the app must
// not dead-end on a raw error. These keep the unreadable file: one shares a copy, the other moves it aside
// so the app can start with an empty database. Nothing here deletes the user's data.

import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { defaultDatabaseDirectory } from 'expo-sqlite';

import { DB_NAME } from '@/db';
import i18n from '@/i18n';

const dbFile = (suffix = '') => new File(defaultDatabaseDirectory as string, DB_NAME + suffix);
const stamp = () => new Date().toISOString().replace(/[:.]/g, '-');

/** Opens the share sheet with a copy of the database file, for the user to keep or send for help. */
export async function shareUnreadableDb(): Promise<void> {
  const src = dbFile();
  if (!src.exists) throw new Error('no database file');
  for (const entry of Paths.cache.list())
    if (entry instanceof File && entry.name.startsWith('lifedesk-unreadable-')) entry.delete();
  const copy = new File(Paths.cache, `lifedesk-unreadable-${stamp()}.db`);
  await src.copy(copy);
  await Sharing.shareAsync(copy.uri, {
    mimeType: 'application/octet-stream',
    dialogTitle: i18n.t('recovery.shareTitle'),
  });
}

/**
 * Moves the database and its journal files into the app's own storage under `unreadable/`, so the next
 * open creates a fresh one. The old files stay on the phone until the app is uninstalled.
 */
export async function setAsideUnreadableDb(): Promise<void> {
  const dir = new Directory(Paths.document, 'unreadable');
  if (!dir.exists) dir.create();
  const at = stamp();
  for (const suffix of ['', '-wal', '-shm']) {
    const f = dbFile(suffix);
    if (f.exists) await f.move(new File(dir, `${at}-${DB_NAME}${suffix}`));
  }
}
