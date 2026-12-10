// Languages and the URL of every page in each one. Pages keep the URLs the site launched with,
// so English has no prefix and Hindi adds "-hi" (/index-hi, /privacy-hi, /terms-hi).
import { en, type Dictionary } from './en';
import { hi } from './hi';

export type Lang = 'en' | 'hi';
export type PageKey = 'home' | 'privacy' | 'terms';

export const languages: Lang[] = ['en', 'hi'];
export const defaultLang: Lang = 'en';

const dictionaries: Record<Lang, Dictionary> = { en, hi };

export function useTranslations(lang: Lang): Dictionary {
  return dictionaries[lang];
}

const paths: Record<PageKey, Record<Lang, string>> = {
  home: { en: '/', hi: '/index-hi' },
  privacy: { en: '/privacy', hi: '/privacy-hi' },
  terms: { en: '/terms', hi: '/terms-hi' },
};

/** Site-relative path of a page, e.g. pagePath('privacy', 'hi') is "/privacy-hi". */
export function pagePath(page: PageKey, lang: Lang): string {
  return paths[page][lang];
}

/** Path of the page's Markdown copy, e.g. "/index.md" or "/privacy-hi.md". */
export function markdownPath(page: PageKey, lang: Lang): string {
  const path = pagePath(page, lang);
  return (path === '/' ? '/index' : path) + '.md';
}

export function otherLang(lang: Lang): Lang {
  return lang === 'en' ? 'hi' : 'en';
}

/** Fills "{name}" placeholders: format('Day off, December {day}', { day: 8 }). */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));
}
