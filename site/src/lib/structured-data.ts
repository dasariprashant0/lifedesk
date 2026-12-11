// schema.org JSON-LD for the home page: the site, the page, the app, its author and the FAQ.
import { pagePath, type Lang, useTranslations } from '../i18n';
import { absoluteUrl, ANDROID_PACKAGE, APP_VERSION, author, links } from './site';

export function homeStructuredData(lang: Lang) {
  const t = useTranslations(lang);
  const site = absoluteUrl('/');
  const pageUrl = absoluteUrl(pagePath('home', lang));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${site}#site`, url: site, name: 'Lifedesk', inLanguage: ['en', 'hi'] },
      {
        '@type': 'WebPage',
        '@id': pageUrl,
        url: pageUrl,
        name: t.meta.title,
        description: t.meta.description,
        inLanguage: lang,
        isPartOf: { '@id': `${site}#site` },
        about: { '@id': `${site}#app` },
        primaryImageOfPage: absoluteUrl('/og.png'),
      },
      {
        '@type': 'MobileApplication',
        '@id': `${site}#app`,
        name: 'Lifedesk',
        description: t.meta.description,
        url: site,
        image: absoluteUrl('/icon.png'),
        screenshot: ['01-today', '03-alarm-check', '06-salary-plan'].map((shot) =>
          absoluteUrl(`/shots/${shot}.webp`),
        ),
        operatingSystem: 'Android',
        applicationCategory: 'LifestyleApplication',
        applicationSubCategory: 'Reminders and household budgeting',
        downloadUrl: links.releases,
        installUrl: links.releases,
        softwareVersion: APP_VERSION,
        identifier: ANDROID_PACKAGE,
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        inLanguage: ['en', 'hi'],
        license: 'https://opensource.org/license/mit',
        author: { '@id': `${site}#author` },
      },
      {
        '@type': 'Person',
        '@id': `${site}#author`,
        name: author.name,
        url: links.author,
        sameAs: [links.authorGitHub],
      },
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        inLanguage: lang,
        mainEntity: t.faq.items.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
    ],
  };
}
