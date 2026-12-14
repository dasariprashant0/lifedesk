// Facts about the site and the app that more than one page uses.
export const SITE_URL = 'https://lifedesk.prashantdasari.com';
export const APP_VERSION = '1.1.0';
export const ANDROID_PACKAGE = 'com.prashantdasari.munshi';

export const links = {
  source: 'https://github.com/dasariprashant0/lifedesk',
  releases: 'https://github.com/dasariprashant0/lifedesk/releases',
  // The newest stable APK; the file name is fixed by the release workflow.
  apk: 'https://github.com/dasariprashant0/lifedesk/releases/latest/download/lifedesk.apk',
  issues: 'https://github.com/dasariprashant0/lifedesk/issues',
  author: 'https://www.prashantdasari.com/',
  authorGitHub: 'https://github.com/dasariprashant0',
};

export const author = { name: 'Prashant Dasari', nameHindi: 'प्रशांत दसारी' };

/** Absolute URL for a site path: absoluteUrl('/privacy') is "https://lifedesk.prashantdasari.com/privacy". */
export function absoluteUrl(path: string): string {
  return path === '/' ? `${SITE_URL}/` : SITE_URL + path;
}
