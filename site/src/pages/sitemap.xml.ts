// sitemap.xml: every page in both languages, each pointing at its other-language alternate.
import type { APIRoute } from 'astro';
import { languages, pagePath, type PageKey } from '../i18n';
import { absoluteUrl } from '../lib/site';

const pages: PageKey[] = ['home', 'privacy', 'terms'];

export const GET: APIRoute = () => {
  const lastModified = new Date().toISOString().slice(0, 10);
  const urls = pages.flatMap((page) => {
    const alternates = [
      ...languages.map(
        (lang) =>
          `<xhtml:link rel="alternate" hreflang="${lang}" href="${absoluteUrl(pagePath(page, lang))}"/>`,
      ),
      `<xhtml:link rel="alternate" hreflang="x-default" href="${absoluteUrl(pagePath(page, 'en'))}"/>`,
    ].join('');
    return languages.map(
      (lang) =>
        `  <url><loc>${absoluteUrl(pagePath(page, lang))}</loc><lastmod>${lastModified}</lastmod>${alternates}</url>`,
    );
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
};
