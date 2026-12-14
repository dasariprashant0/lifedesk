// Markdown copy of every page: /index.md, /index-hi.md, /privacy.md, /privacy-hi.md, /terms.md, /terms-hi.md
import type { APIRoute, GetStaticPaths } from 'astro';
import { languages, markdownPath, type Lang, type PageKey } from '../i18n';
import { homeMarkdown, legalMarkdown } from '../lib/markdown';

const pages: PageKey[] = ['home', 'privacy', 'terms'];

export const getStaticPaths = (() =>
  pages.flatMap((page) =>
    languages.map((lang) => ({
      params: { page: markdownPath(page, lang).slice(1, -'.md'.length) },
      props: { page, lang },
    })),
  )) satisfies GetStaticPaths;

export const GET: APIRoute<{ page: PageKey; lang: Lang }> = async ({ props }) => {
  const { page, lang } = props;
  const body = page === 'home' ? homeMarkdown(lang) : await legalMarkdown(page, lang);
  return new Response(body, { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
};
