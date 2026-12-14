import { describe, expect, it } from 'vitest';

import { compareTags, pickUpdate, type GithubRelease } from './release';

const rel = (tag: string, extra: Partial<GithubRelease> = {}): GithubRelease => ({
  tag_name: tag,
  draft: false,
  prerelease: tag.includes('-'),
  body: `Notes for ${tag}`,
  assets: [
    {
      name: 'lifedesk.apk',
      browser_download_url: `https://github.com/o/r/releases/download/${tag}/lifedesk.apk`,
    },
  ],
  ...extra,
});

describe('compareTags', () => {
  it('orders versions and prereleases like semver', () => {
    const sorted = [
      'v1.1.0',
      'v1.0.0',
      'v1.1.0-preview.10',
      'v1.1.0-preview.7',
      'v1.2.0-preview.1',
      'v1.10.0',
    ].sort(compareTags);
    expect(sorted).toEqual([
      'v1.0.0',
      'v1.1.0-preview.7',
      'v1.1.0-preview.10',
      'v1.1.0',
      'v1.2.0-preview.1',
      'v1.10.0',
    ]);
  });
});

describe('pickUpdate', () => {
  const all = [rel('v1.1.0-preview.7'), rel('v1.1.0-preview.8'), rel('v1.1.0'), rel('v1.2.0-preview.1')];

  it('offers stable builds only stable releases', () => {
    expect(pickUpdate(all, 'v1.0.0')?.tag).toBe('v1.1.0');
    expect(pickUpdate(all, 'v1.1.0')).toBeUndefined();
  });

  it('offers preview builds the newest of either', () => {
    expect(pickUpdate(all, 'v1.1.0-preview.7')?.tag).toBe('v1.2.0-preview.1');
    expect(pickUpdate([rel('v1.1.0-preview.8')], 'v1.1.0-preview.7')).toMatchObject({
      tag: 'v1.1.0-preview.8',
      notes: 'Notes for v1.1.0-preview.8',
    });
  });

  it('ignores drafts, releases without the APK, links off GitHub and the skipped tag', () => {
    expect(pickUpdate([rel('v1.2.0', { draft: true })], 'v1.1.0')).toBeUndefined();
    expect(pickUpdate([rel('v1.2.0', { assets: [] })], 'v1.1.0')).toBeUndefined();
    expect(
      pickUpdate(
        [
          rel('v1.2.0', {
            assets: [{ name: 'lifedesk.apk', browser_download_url: 'https://evil.example/x.apk' }],
          }),
        ],
        'v1.1.0',
      ),
    ).toBeUndefined();
    expect(pickUpdate([rel('v1.2.0')], 'v1.1.0', 'v1.2.0')).toBeUndefined();
    expect(pickUpdate([rel('v1.2.0'), rel('v1.3.0')], 'v1.1.0', 'v1.2.0')?.tag).toBe('v1.3.0');
  });

  it('offers nothing to a build without a release tag', () => {
    expect(pickUpdate(all, '')).toBeUndefined();
  });
});
