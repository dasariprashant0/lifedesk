// Which GitHub release, if any, an installed build should offer to update to (ADR 0022).
// Tags look like v1.1.0 or v1.1.0-preview.7; a tag with a hyphen is a prerelease.

export type GithubRelease = {
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
  body?: string | null;
  assets: { name: string; browser_download_url: string }[];
};

export type Update = { tag: string; notes: string; url: string };

export const APK_ASSET = 'lifedesk.apk';

type Parsed = { core: [number, number, number]; pre: string[] };

function parse(tag: string): Parsed | undefined {
  const m = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/.exec(tag.trim());
  if (!m) return undefined;
  return { core: [Number(m[1]), Number(m[2]), Number(m[3])], pre: m[4] ? m[4].split('.') : [] };
}

/** Semver order: negative when a is older than b. Unparseable tags sort oldest. */
export function compareTags(a: string, b: string): number {
  const x = parse(a);
  const y = parse(b);
  if (!x || !y) return x ? 1 : y ? -1 : 0;
  for (let i = 0; i < 3; i++) if (x.core[i] !== y.core[i]) return x.core[i]! - y.core[i]!;
  // A release is newer than its own prereleases.
  if (x.pre.length === 0 || y.pre.length === 0) return y.pre.length - x.pre.length;
  for (let i = 0; i < Math.max(x.pre.length, y.pre.length); i++) {
    const p = x.pre[i];
    const q = y.pre[i];
    if (p === undefined || q === undefined) return p === undefined ? -1 : 1;
    if (p === q) continue;
    const pn = /^\d+$/.test(p);
    const qn = /^\d+$/.test(q);
    if (pn && qn) return Number(p) - Number(q);
    if (pn !== qn) return pn ? -1 : 1;
    return p < q ? -1 : 1;
  }
  return 0;
}

/**
 * The newest release with an APK that is newer than `installed`, or undefined. Someone on a stable build
 * is only offered stable releases; someone on a preview is offered previews and stable ones alike.
 * `skipped` is a tag the user said Later to; it is not offered again, but a newer one is.
 */
export function pickUpdate(
  releases: readonly GithubRelease[],
  installed: string,
  skipped?: string,
): Update | undefined {
  const current = parse(installed);
  if (!current) return undefined;
  const wantPre = current.pre.length > 0;
  let best: Update | undefined;
  for (const r of releases) {
    if (r.draft || (r.prerelease && !wantPre) || !parse(r.tag_name)) continue;
    if (compareTags(r.tag_name, installed) <= 0) continue;
    const apk = r.assets.find((a) => a.name === APK_ASSET);
    if (!apk || !apk.browser_download_url.startsWith('https://github.com/')) continue;
    if (!best || compareTags(r.tag_name, best.tag) > 0)
      best = { tag: r.tag_name, notes: (r.body ?? '').trim(), url: apk.browser_download_url };
  }
  if (best && skipped && compareTags(best.tag, skipped) <= 0) return undefined;
  return best;
}
