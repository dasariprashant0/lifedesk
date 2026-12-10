// Markdown copies of every page, for search engines and AI agents (served at <page>.md and through
// the Humans / Robots switch). The home page copy is written from the same strings as the HTML page,
// so the two can't drift apart. Legal pages are Markdown already.
import { getEntry } from 'astro:content';
import { markdownPath, pagePath, useTranslations, type Lang, type PageKey } from '../i18n';
import { absoluteUrl, links } from './site';

const frontmatter = (page: PageKey, lang: Lang) =>
  `---\nurl: ${absoluteUrl(pagePath(page, lang))}\nlang: ${lang}\n---\n\n`;

const list = (items: string[]) => items.map((item) => `- ${item}`).join('\n');

export function homeMarkdown(lang: Lang): string {
  const t = useTranslations(lang);
  const { hero, drawer, quickAdd, loudness, money, privacy, faq, closing } = t;
  const rows = drawer.ledger.rows;
  const heading = (lines: string[]) => lines.join(' ');

  const sections = [
    `# ${t.meta.title}`,
    `> ${t.meta.description}`,
    hero.facts.join(' · '),
    hero.summary,
    `[${t.common.downloadApk}](${links.releases}). ${hero.playStoreNote}`,
    `## ${hero.board.label}`,
    list(
      hero.board.rows.map(
        (row) => `${row.date}: ${row.title}${row.amount ? `, ${row.amount}` : ''} (${row.loudness})`,
      ),
    ),
    hero.board.note,

    `## ${heading(drawer.title)}`,
    drawer.intro,
    drawer.howTo,
    list(
      [rows.electricity, rows.birthday, rows.carLoan, rows.tablet, rows.nannyPay, rows.loanToSam].map(
        (row) => `${row.title}: ${row.note}`,
      ),
    ),
    `### ${drawer.ledger.laterGroup}`,
    list(
      [rows.insurance, rows.flightAlarm, rows.passport].map(
        (row) => `${row.day}: ${row.title} (${row.note})`,
      ),
    ),

    `## ${heading(quickAdd.title)}`,
    quickAdd.intro,
    list(
      quickAdd.examples.map((example) => {
        const sentence = example.parts.map((part) => (typeof part === 'string' ? part : part[0])).join('');
        const [what, when, repeats] = example.fields;
        return `“${sentence}”: ${quickAdd.fields.what} ${what}; ${quickAdd.fields.when} ${when}; ${quickAdd.fields.repeats} ${repeats}`;
      }),
    ),

    `## ${heading(loudness.title)}`,
    loudness.intro,
    list(
      Object.values(loudness.levels).map((level, i) => `${i + 1}. **${level.name}**: ${level.description}`),
    ),
    `### ${loudness.alarmCheck.title}`,
    loudness.alarmCheck.text,
    list([
      ...loudness.alarmCheck.permissions.map((permission) => `${permission}: ${loudness.alarmCheck.ok}`),
      `${loudness.alarmCheck.battery}: ${loudness.alarmCheck.fix}`,
    ]),

    `## ${heading(money.title)}`,
    money.intro,
    list([
      `${money.calculation.monthlyPay}: 3,100.00`,
      `${money.calculation.daysOff} × 2: −200.00`,
      `${money.calculation.advance}: −500.00`,
      `${money.calculation.toPay}: 2,400.00`,
    ]),
    `### ${money.plan.title}`,
    money.plan.text,
    money.plan.label,

    `## ${heading(privacy.title)}`,
    list(privacy.counts.map((count) => `${count}: 0`)),
    privacy.text,
    `[${privacy.readSource}](${links.source}) · [${privacy.policy}](${absoluteUrl(pagePath('privacy', lang))})`,

    `## ${heading(faq.title)}`,
    ...faq.items.map((item) => `### ${item.question}\n\n${item.answer}`),

    `## ${closing.titleLines.join(' ')}${t.common.fullStop}`,
    `[${t.common.downloadApk}](${links.releases}). ${closing.note}`,
  ];

  return frontmatter('home', lang) + sections.join('\n\n') + '\n';
}

export async function legalMarkdown(page: 'privacy' | 'terms', lang: Lang): Promise<string> {
  const entry = await getEntry('legal', `${page}.${lang}`);
  if (!entry) throw new Error(`Missing src/content/legal/${page}.${lang}.md`);
  const body = entry.body!.trim().replace(/\]\(\//g, `](${absoluteUrl('/')}`);
  return `${frontmatter(page, lang)}# ${entry.data.title}\n\n${entry.data.effective}\n\n${body}\n`;
}

export { markdownPath };
