// Update check for builds people install from GitHub Releases (ADR 0022). On open and on resume, at most
// every six hours, the app asks GitHub's public API for the release list; that request carries nothing
// about the user and is the only time the app goes online. Builds without a release tag (development,
// previews built on CI, the emulator tours) never check.

import { pickUpdate, type GithubRelease, type Update } from '@munshi/core';
import type { Db } from '@munshi/db';
import Constants from 'expo-constants';
import { File, Paths } from 'expo-file-system';
import { getContentUriAsync } from 'expo-file-system/legacy';
import { startActivityAsync } from 'expo-intent-launcher';

import { getKv, setKv } from '@/db';

const RELEASES = 'https://api.github.com/repos/dasariprashant0/lifedesk/releases?per_page=20';
const EVERY_MS = 6 * 60 * 60 * 1000;
const TIMEOUT_MS = 15_000;
// Intent.FLAG_GRANT_READ_URI_PERMISSION, so the system installer can read the downloaded file.
const GRANT_READ = 1;

/** The release this build came from, embedded by .github/workflows/release.yml. */
export const installedTag: string | undefined = Constants.expoConfig?.extra?.releaseTag;

/** The update to offer right now, from the last check, or undefined. */
export function pendingUpdate(db: Db): Update | undefined {
  const found = getKv<Update>(db, 'update.found');
  if (!found || !installedTag) return undefined;
  // Re-run the rules on the stored find: it may since have been installed or put off.
  return pickUpdate([asRelease(found)], installedTag, getKv<string>(db, 'update.skipped'));
}

/** Asks GitHub for a newer release unless it was asked recently. Never throws. */
export async function checkForUpdate(db: Db, now: number): Promise<Update | undefined> {
  if (!installedTag) return undefined;
  const last = getKv<number>(db, 'update.checkedAt') ?? 0;
  if (now - last < EVERY_MS) return pendingUpdate(db);
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const res = await fetch(RELEASES, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller.signal,
    }).finally(() => clearTimeout(timer));
    if (!res.ok) return pendingUpdate(db);
    const releases = (await res.json()) as GithubRelease[];
    setKv(db, 'update.checkedAt', now);
    const found = pickUpdate(releases, installedTag);
    setKv(db, 'update.found', found ?? null);
    return pendingUpdate(db);
  } catch {
    // Offline or GitHub unreachable: try again on the next open.
    return pendingUpdate(db);
  }
}

/** "Later": this version isn't offered again; a newer one will be. */
export function skipUpdate(db: Db, tag: string) {
  setKv(db, 'update.skipped', tag);
}

/** Downloads the APK and hands it to Android's installer, which asks the user to confirm. */
export async function installUpdate(update: Update): Promise<void> {
  const file = new File(Paths.cache, `lifedesk-${update.tag}.apk`);
  if (file.exists) file.delete();
  const downloaded = await File.downloadFileAsync(update.url, file);
  const uri = await getContentUriAsync(downloaded.uri);
  await startActivityAsync('android.intent.action.VIEW', {
    data: uri,
    type: 'application/vnd.android.package-archive',
    flags: GRANT_READ,
  });
}

const asRelease = (u: Update): GithubRelease => ({
  tag_name: u.tag,
  draft: false,
  prerelease: u.tag.includes('-'),
  body: u.notes,
  assets: [{ name: 'lifedesk.apk', browser_download_url: u.url }],
});
