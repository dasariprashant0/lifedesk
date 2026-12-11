// llms.txt: a plain summary of the site and links to every Markdown copy (https://llmstxt.org).
import type { APIRoute } from 'astro';
import { en } from '../i18n/en';
import { absoluteUrl, links } from '../lib/site';

export const GET: APIRoute = () => {
  const text = `# Lifedesk

> ${en.meta.description}

Lifedesk is a free, open-source (MIT) Android app. It keeps one list of everything with a date, an amount due or a daily routine: renewals, bills, loans, household staff pay and attendance, money lent, birthdays, and alarms booked months ahead. Reminders go through Android's exact alarms, at a loudness the user picks. There is no account and no server; data stays on the phone. English and Hindi. The APK is published on GitHub releases, and the app tells the user when a new version is out.

## Pages

- [Home](${absoluteUrl('/index.md')}): what the app does, with examples and FAQ
- [Home, Hindi](${absoluteUrl('/index-hi.md')}): the same page in Hindi
- [Privacy policy](${absoluteUrl('/privacy.md')}): what the app stores and where (nothing about you leaves the phone)
- [Terms of use](${absoluteUrl('/terms.md')})

## Optional

- [Source code](${links.source}): React Native and Expo app, Kotlin alarms module, docs/ holds the spec and decisions
- [Releases](${links.releases}): downloadable APKs
- [Report a problem](${links.issues})
`;
  return new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
