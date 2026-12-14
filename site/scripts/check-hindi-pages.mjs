// Fails the build if a Hindi page has English left in its visible text or labels.
// Hindi copy must be pure Hindi; only names are allowed in Latin script.
// Run after `astro build`: node scripts/check-hindi-pages.mjs
import { readFileSync } from 'node:fs';

const HINDI_PAGES = ['dist/index-hi.html', 'dist/privacy-hi.html', 'dist/terms-hi.html'];
const ALLOWED = new Set(
  // names, and technical terms the Hindi policy keeps as they are (file formats, ciphers)
  'Lifedesk Android APK Google Play GitHub MIT English Drive WhatsApp Files md CSV PIN IP AES GCM scrypt'.split(
    ' ',
  ),
);

let failed = false;
for (const file of HINDI_PAGES) {
  const html = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
  const body = html
    .split(/<body[^>]*>/)[1]
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/&[#\w]+;/g, ' ');
  const visible = [
    ...body.matchAll(/>([^<]+)</g),
    ...body.matchAll(
      /\s(?:aria-label|alt|title|data-note|data-copy|data-copied|data-open-file|data-undo-label)="([^"]+)"/g,
    ),
  ].map((match) => match[1]);
  // links and elements marked as another language are fine
  const words = visible
    .join(' ')
    .replace(/https?:\/\/\S+|[\w-]+(?:[./][\w-]+)+/g, ' ') // URLs, domains, package names
    .match(/[A-Za-z]+/g);
  const english = [...new Set(words ?? [])].filter((word) => !ALLOWED.has(word));
  if (english.length) {
    failed = true;
    console.error(`${file}: English left on a Hindi page: ${english.join(', ')}`);
  }
}

if (failed) process.exit(1);
console.log(`Hindi pages checked: ${HINDI_PAGES.length}, no English left.`);
