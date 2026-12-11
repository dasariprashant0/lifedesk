# 0021. Website built with Astro

- Status: accepted
- Date: 2026-12-10

## Context

The website (home page, privacy policy, terms, in English and Hindi) started as one hand-written HTML file, a Python script that swapped English strings for Hindi ones by pattern matching, and one 45 KB stylesheet with short class names (`.v`, `.lrow`, `.c-side`). It worked, but every change meant editing HTML, a Python string list and CSS in step, and the code was hard to read for anyone new, person or agent. The legal pages were separate hand-written HTML with their own stylesheet. GSAP and the fonts came from third-party CDNs.

## Decision

Rebuild the site with Astro, as a static build served by the existing Cloudflare Worker, with the same design, copy and URLs.

- Copy lives in typed dictionaries (`site/src/i18n/en.ts`, `hi.ts`). Hindi must have every key English has, and the build fails if English is left on a Hindi page.
- The legal pages are Markdown in a content collection.
- Markdown copies, the sitemap and `llms.txt` are generated from the same sources as the HTML.
- One component and one stylesheet per section, with full BEM class names and design tokens.
- Fonts and GSAP are bundled and self-hosted; the site makes no third-party requests.
- The site is its own npm package under `site/`, outside the app's workspaces, with its own CI job.

## Consequences

- Changing wording is a one-file edit per language, and a missing translation is caught before deploy.
- The built pages have no client-side framework; the only JavaScript is the home page's demos.
- The site needs Node 22.23+ and `npm install` in `site/` to build; deploying still needs `wrangler` on a signed-in machine.
- The Python build script and `site/src/landing.html` are gone; `site/public/` now holds only static assets.
