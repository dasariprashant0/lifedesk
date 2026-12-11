# Lifedesk website

The site at **https://lifedesk.prashantdasari.com**: the home page, the privacy policy and the terms, each in English and Hindi, plus a Markdown copy of every page for search engines and AI agents.

Built with [Astro](https://astro.build) into static files, served by a small Cloudflare Worker. No framework runs in the browser; the home page has a little TypeScript for its demos and GSAP for the scroll-driven sort. Why Astro: [ADR 0021](../docs/decisions/0021-website-on-astro.md).

## Commands

Run from this folder (`site/`). Node 22.23 or later.

| Command           | What it does                                                                                         |
| ----------------- | ---------------------------------------------------------------------------------------------------- |
| `npm install`     | Install dependencies (the site has its own `package.json`, separate from the app's workspaces)       |
| `npm run dev`     | Local server with live reload at http://localhost:4321                                               |
| `npm run build`   | Build into `dist/`, then fail if any Hindi page still has English in it                              |
| `npm run check`   | Type check (`astro check`), formatting check, and build. CI runs this on every pull request          |
| `npm run format`  | Format everything with Prettier (Astro files included)                                               |
| `npm run preview` | Build, then serve `dist/` through the real Worker with `wrangler dev`, Markdown negotiation included |
| `npm run deploy`  | Build and deploy to Cloudflare (needs `wrangler login`)                                              |

## Where things live

```
site/
├── astro.config.mjs        Site URL, clean URLs (/privacy, not /privacy.html), readable asset names
├── wrangler.jsonc          Cloudflare Worker "lifedesk-site": serves dist/ on the custom domain
├── worker/index.js         The Worker: Markdown content negotiation, security and cache headers
├── scripts/
│   └── check-hindi-pages.mjs   Build check: no English left on Hindi pages
├── public/                 Copied as-is: icons, og.png, app screenshots (shots/), robots.txt,
│                           humans.txt, site.webmanifest, and the noindex design concepts (concepts/)
└── src/
    ├── pages/              One file per URL (see "Pages" below)
    ├── layouts/
    │   └── BaseLayout.astro    <head> (SEO, social cards, hreflang), header, footer, global styles
    ├── components/
    │   ├── site/           Used on every page: SiteHeader, SiteFooter, ViewModeSwitch (Humans / Robots)
    │   ├── landing/        The home page, one component per section, top to bottom
    │   └── pages/          Whole pages shared by both languages: HomePage, LegalPage
    ├── content/legal/      Privacy policy and terms as Markdown: privacy.en.md, privacy.hi.md, ...
    ├── i18n/               All copy: en.ts, hi.ts, and the page-to-URL map in index.ts
    ├── lib/                Build-time helpers: site facts, JSON-LD, Markdown copies
    ├── scripts/            Browser code: reveals, odometer, view mode; landing/ for the home page demos
    └── styles/             Tokens, base, layout, motion, then one file per component (see styles/README.md)
```

## Pages

| URL                         | Source                                                     |
| --------------------------- | ---------------------------------------------------------- |
| `/`, `/index-hi`            | `src/pages/index.astro`, `index-hi.astro` → `HomePage`     |
| `/privacy`, `/privacy-hi`   | `src/pages/privacy*.astro` → `LegalPage` → `content/legal` |
| `/terms`, `/terms-hi`       | `src/pages/terms*.astro` → `LegalPage` → `content/legal`   |
| `/<page>.md`                | `src/pages/[page].md.ts` (built from the same copy)        |
| `/sitemap.xml`, `/llms.txt` | `src/pages/sitemap.xml.ts`, `llms.txt.ts`                  |
| any missing page            | `src/pages/404.astro` (both languages on one page)         |

The URLs are the ones the site launched with, so links already shared keep working. English has no prefix; Hindi adds `-hi`. The map is in `src/i18n/index.ts`.

## Common changes

**Change any wording on the home page.** Edit `src/i18n/en.ts`, then the same key in `src/i18n/hi.ts`. Both files have the same shape, so a key missing from Hindi is a type error, and the build fails if English is left on a Hindi page. The Markdown copy updates itself.

**Change the privacy policy or terms.** Edit the Markdown in `src/content/legal/`. Change `effective` in the front matter when the meaning changes. Keep the English and Hindi files saying the same thing.

**Add a home page section.** Add `src/components/landing/NewSection.astro` with its styles in `src/styles/landing/new-section.css` (imported at the top of the component), add its copy to both dictionaries, and place it in `src/components/pages/HomePage.astro`. If it has interaction, add a `setUp...` function in `src/scripts/landing/` and call it from `src/scripts/landing/index.ts`.

**Add a page.** Add its key and URLs to `paths` in `src/i18n/index.ts`, create `src/pages/<name>.astro` and `<name>-hi.astro`, and add it to `pages` in `[page].md.ts` and `sitemap.xml.ts`.

**Hindi copy.** Pure Hindi, no English words mixed in; only names stay in Latin script (Lifedesk, Android, Google Play, GitHub, MIT, APK). Glossary: backup = प्रति, data = जानकारी, passphrase = गुप्त वाक्य, account = खाता.

## Naming

Class names say what a thing is, in [BEM](https://getbem.com/naming/) form: `block__element--modifier`.

- A block is a component or a named part of the page: `.ledger`, `.upcoming-board`, `.attendance-calendar`.
- An element is a part of that block: `.ledger__row`, `.ledger__settle`, `.attendance-calendar__day`.
- A modifier is a variant: `.ledger__row--later`, `.loudness-level--ring`, `.button--large`.
- State set by JavaScript uses `is-`: `.is-revealed`, `.is-settled`, `.is-ringing`.
- Hooks for JavaScript that carry data use `data-` attributes: `data-paper="bill"`, `data-total="due"`, `data-reveal="rows"`.

Class names are written out in full; no abbreviations. Styles are plain global CSS (no Astro scoped styles), so the class names in the code are exactly the ones in the browser, with no generated suffixes. Built CSS and JS files are named after their source (`home-page.<hash>.js`).

## How the page moves

Motion is part of the explanation, so each movement shows what the app does: days count down on the board, paper files itself into the ledger, a line is struck through and the sum is redone, a sentence is read into a form, Ring fills the screen.

- `src/scripts/reveal.ts` adds `.is-revealed` once an element scrolls into view. What that does is set by `data-reveal` (`rows`, `print`, `set-down`, `fade-up`) in `src/styles/motion.css`, or by the section's own CSS.
- `src/scripts/landing/drawer-sort.ts` pins section 01 and files the paper as you scroll (GSAP ScrollTrigger, bundled; no CDN).
- Everything checks `prefers-reduced-motion`. With reduced motion, or without JavaScript, every element is shown in its final state.

## Deploying

The Worker `lifedesk-site` serves `dist/`. `npm run deploy` builds and deploys; the custom domain route creates the DNS record. Deploys are manual for now: merging to `main` does not deploy.

What the Worker adds on top of static files:

- A request with `Accept: text/markdown` for a page gets its Markdown copy. Markdown copies are `noindex`, with a canonical link to the HTML page.
- Security headers on every response, and caching: files under `/assets/` are fingerprinted, so they are cached for a year; images for a week.
