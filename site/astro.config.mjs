// @ts-check
import { defineConfig } from 'astro/config';

/** @param {string} name */
const readableName = (name) =>
  name
    .replace(/\.astro_astro_type_script.*$/, '')
    .replace(/\.(css|woff2?)$/, '')
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .toLowerCase();

// Static build into dist/, served by the Worker in worker/index.js (see wrangler.jsonc).
// Pages keep their existing URLs: /, /index-hi, /privacy, /privacy-hi, /terms, /terms-hi.
export default defineConfig({
  site: 'https://lifedesk.prashantdasari.com',
  trailingSlash: 'never',
  build: {
    format: 'file',
    assets: 'assets',
    inlineStylesheets: 'never',
  },
  compressHTML: true,
  vite: {
    environments: {
      client: {
        build: {
          rolldownOptions: {
            output: {
              // Built files read like the source they came from:
              // HomePage.astro's script -> assets/home-page.<hash>.js, BaseLayout styles -> base-layout.<hash>.css
              entryFileNames: (chunk) => `assets/${readableName(chunk.name)}.[hash].js`,
              chunkFileNames: (chunk) => `assets/${readableName(chunk.name)}.[hash].js`,
              assetFileNames: (asset) =>
                `assets/${readableName(asset.names?.[0] ?? 'asset')}.[hash][extname]`,
            },
          },
        },
      },
    },
  },
  devToolbar: { enabled: false },
});
