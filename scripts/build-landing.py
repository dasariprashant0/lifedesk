# Builds the landing page (index.html, index-hi.html) from site/src/landing.html, a Markdown copy of
# every page for agents, sitemap.xml and llms.txt in site/public.
# Run: python3 scripts/build-landing.py site/public
import datetime
import hashlib
import json
import os
import re
import sys
from html.parser import HTMLParser

sys.path.insert(0, os.path.dirname(__file__))
from landing_hi import DOW, PAIRS, QUICK  # noqa: E402

OUT = sys.argv[1]
SRC = os.path.join(os.path.dirname(__file__), '..', 'site', 'src', 'landing.html')
REPO = 'https://github.com/dasariprashant0/lifedesk'
REL = REPO + '/releases'
SITE = 'https://lifedesk.prashantdasari.com/'
VERSION = '1.0.0'
VOID = {'img', 'br', 'hr', 'input', 'meta', 'link', 'use', 'circle', 'rect', 'path', 'line', 'ellipse', 'source'}

META = {
    'en': dict(
        file='index.html', md='index.md', url=SITE, here='/',
        title='Lifedesk: a ledger that rings',
        desc='Renewals, bills, loans, staff pay, birthdays, medicine and alarms months ahead, in one list on your Android phone. Free, open source, no account, no server.',
        mode=('View this page as', 'Humans', 'Robots'),
        md_ui=('This is the Markdown that search engines and AI agents can read.', 'Copy', 'Copied', 'Open the .md file'),
    ),
    'hi': dict(
        file='index-hi.html', md='index-hi.md', url=SITE + 'index-hi', here='/index-hi',
        title='Lifedesk: बही-खाता जो घंटी बजाए',
        desc='नवीनीकरण, बिल, किस्तें, घरेलू कर्मचारियों का वेतन, जन्मदिन, दवा और महीनों आगे के अलार्म, आपके Android फ़ोन पर एक सूची में। निःशुल्क, मुक्त स्रोत, न खाता, न सर्वर।',
        mode=('यह पृष्ठ किसके लिए दिखाएँ', 'मनुष्य', 'मशीन'),
        md_ui=('यह वही पाठ है जिसे खोज सेवाएँ और स्वचालित सहायक पढ़ते हैं।', 'प्रतिलिपि', 'प्रतिलिपि बनी', '.md फ़ाइल खोलिए'),
    ),
}


def switch(m):
    """Humans / Robots switch. Without JavaScript, Robots is a plain link to the Markdown copy."""
    label, humans, robots = m['mode']
    note, copy, copied, raw = m['md_ui']
    return (
        f'<div class="mode" role="group" aria-label="{label}" data-note="{note}" data-copy="{copy}" '
        f'data-copied="{copied}" data-raw="{raw}"><a href="{m["here"]}" aria-current="true">{humans}</a>'
        f'<a href="/{m["md"]}" type="text/markdown">{robots}</a></div>'
    )


def faq(page):
    """Question and answer pairs from the Notes section, for FAQPage structured data."""
    notes = re.search(r'<ol class="notes[^"]*">(.*?)</ol>', page, re.S).group(1)
    return re.findall(r'<h3>(.*?)</h3><p>(.*?)</p>', notes)


def ld(lang, m, page):
    app = {
        '@type': 'MobileApplication',
        '@id': SITE + '#app',
        'name': 'Lifedesk',
        'description': m['desc'],
        'url': SITE,
        'image': SITE + 'icon.png',
        'screenshot': [SITE + 'shots/' + s + '.webp' for s in ('01-today', '03-alarm-check', '06-salary-plan')],
        'operatingSystem': 'Android',
        'applicationCategory': 'LifestyleApplication',
        'applicationSubCategory': 'Reminders and household budgeting',
        'downloadUrl': REL,
        'installUrl': REL,
        'softwareVersion': VERSION,
        'isAccessibleForFree': True,
        'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'},
        'inLanguage': ['en', 'hi'],
        'license': 'https://opensource.org/license/mit',
        'author': {'@id': SITE + '#author'},
    }
    url = m['url']
    return {
        '@context': 'https://schema.org',
        '@graph': [
            {'@type': 'WebSite', '@id': SITE + '#site', 'url': SITE, 'name': 'Lifedesk', 'inLanguage': ['en', 'hi']},
            {'@type': 'WebPage', '@id': url, 'url': url, 'name': m['title'], 'description': m['desc'], 'inLanguage': lang,
             'isPartOf': {'@id': SITE + '#site'}, 'about': {'@id': SITE + '#app'}, 'primaryImageOfPage': SITE + 'og.png'},
            app,
            {'@type': 'Person', '@id': SITE + '#author', 'name': 'Prashant Dasari', 'url': 'https://www.prashantdasari.com/',
             'sameAs': ['https://github.com/dasariprashant0']},
            {'@type': 'FAQPage', '@id': url + '#faq', 'inLanguage': lang, 'mainEntity': [
                {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faq(page)]},
        ],
    }


def head(lang, m, page):
    return f'''<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{m['title']}</title>
<meta name="description" content="{m['desc']}">
<link rel="canonical" href="{m['url']}">
<link rel="alternate" hreflang="en" href="{SITE}">
<link rel="alternate" hreflang="hi" href="{SITE}index-hi">
<link rel="alternate" hreflang="x-default" href="{SITE}">
<link rel="alternate" type="text/markdown" href="/{m['md']}" title="Markdown">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Lifedesk">
<meta property="og:title" content="{m['title']}">
<meta property="og:description" content="{m['desc']}">
<meta property="og:url" content="{m['url']}">
<meta property="og:image" content="{SITE}og.png">
<meta property="og:image:width" content="1024">
<meta property="og:image:height" content="500">
<meta property="og:image:alt" content="Lifedesk">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FAFAF5" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#16120E" media="(prefers-color-scheme: dark)">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/icon.png" type="image/png" sizes="512x512">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Space+Grotesk:wght@500;700&family=Space+Mono:wght@400;700{'&family=Noto+Sans+Devanagari:wght@400;500;600;700' if lang == 'hi' else ''}&display=swap">
<link rel="stylesheet" href="/landing.css">
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">{json.dumps(ld(lang, m, page), ensure_ascii=False)}</script>'''


def to_hindi(page):
    """Swap every English text node and label for its Hindi pair; fail loudly on any miss."""
    page = page.replace('<html lang="en">', '<html lang="hi">')
    page = page.replace('<a href="/index-hi" lang="hi" hreflang="hi">हिन्दी</a>', '<a href="/" lang="en" hreflang="en">English</a>')
    page = page.replace('<a class="mark" href="/"', '<a class="mark" href="/index-hi"')
    assert page.count('<span class="dot">.</span>') == 2
    page = page.replace('<span class="dot">.</span>', '<span class="dot">।</span>')
    page = page.replace('<span data-today>Monday 7 December 2026</span>', '<span data-today>सोमवार, 7 दिसंबर 2026</span>')
    svg_en = ''.join(f'<text x="{x}" y="18">{d}</text>' for x, d in zip(range(24, 187, 27), DOW['en']))
    assert svg_en in page, 'blister weekday row changed'
    page = page.replace(svg_en, ''.join(f'<text x="{x}" y="18">{d}</text>' for x, d in zip(range(24, 187, 27), DOW['hi'])))
    page = re.sub(r'aria-label="Day off, December (\d+)"', r'aria-label="छुट्टी, \1 दिसंबर"', page)
    dow_en = ''.join(f'<span class="dow" aria-hidden="true">{d}</span>' for d in DOW['en'])
    assert dow_en in page, 'calendar weekday row changed'
    page = page.replace(dow_en, ''.join(f'<span class="dow" aria-hidden="true">{d}</span>' for d in DOW['hi']))
    for en, hi in PAIRS:
        esc = re.escape(en)
        pat = re.compile(rf'(>\s*){esc}(\s*<)|((?:aria-label|alt|title|data-undo)=")({esc})(")|(>\s*){re.escape(en.replace("’", "&rsquo;"))}(\s*<)')
        n = 0

        def sub(mo):
            nonlocal n
            n += 1
            if mo.group(1) is not None:
                return mo.group(1) + hi + mo.group(2)
            if mo.group(3) is not None:
                return mo.group(3) + hi + mo.group(5)
            return mo.group(6) + hi + mo.group(7)

        page = pat.sub(sub, page)
        assert n, f'Hindi pair matched nothing: {en!r}'
    return page


ALLOWED_LATIN = {'Lifedesk', 'Android', 'APK', 'Google', 'Play', 'GitHub', 'MIT', 'English', 'D', 'OK', 'Robots', 'Humans'}


def check_hindi(page):
    body = re.sub(r'<script.*?</script>|<!--.*?-->|&\w+;', '', page.split('<body>', 1)[1], flags=re.S)
    texts = re.findall(r'>([^<]+)<', body) + re.findall(r'(?:aria-label|alt)="([^"]+)"', body)
    left = {w for t in texts for w in re.findall(r'[A-Za-z]+', t)} - ALLOWED_LATIN - {'ि'}
    left -= {'mode', 'md'}
    assert not left, f'English left on the Hindi page: {sorted(left)}'


class _MD(HTMLParser):
    """Just enough HTML to Markdown for the legal pages: headings, paragraphs, lists, tables, links."""

    def __init__(self):
        super().__init__()
        self.out, self.href, self.main, self.skip, self.row, self.rows, self.hide = [], None, False, False, None, 0, 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if self.hide:
            if tag not in VOID:
                self.hide += 1
            return
        if tag in ('svg', 'script', 'button', 'style') or a.get('aria-hidden') == 'true' or 'skip' in (a.get('class') or '').split():
            if tag not in VOID:
                self.hide = 1
            return
        if tag == 'main':
            self.main = True
        if tag == 'footer' or (tag == 'header' and not self.main):
            self.skip = True
        if not self.main or self.skip:
            return
        if tag in ('span', 'small', 'b') and self.out and not self.out[-1].endswith((' ', '\n', '[', '**', '- ')):
            self._put(' ')
        if tag == 'dt':
            self._put('\n- ')
        if tag == 'dd':
            self._put(': ' if self.out and not self.out[-1].endswith(': ') else '')
        if tag in ('h1', 'h2', 'h3'):
            self._put('\n\n' + '#' * int(tag[1]) + ' ')
        elif tag == 'figcaption':
            self._put('\n\n')
        elif tag == 'p':
            self._put('\n\n')
        elif tag == 'li':
            self._put('\n- ')
        elif tag in ('ul', 'ol', 'table'):
            self._put('\n')
            self.rows = 0
        elif tag == 'tr':
            self.row = []
        elif tag in ('td', 'th'):
            self.row.append('')
        elif tag in ('strong', 'b'):
            self._put('**')
        elif tag == 'a':
            self.href = dict(attrs).get('href', '')
            if self.out and not self.out[-1].endswith((' ', '\n', '(')):
                self._put(' ')
            self._put('[')

    def handle_endtag(self, tag):
        if self.hide:
            self.hide -= 1
            return
        if self.skip and (tag == 'footer' or (tag == 'header' and not self.main)):
            self.skip = False
            return
        if tag == 'main':
            self.main = False
        if not self.main or self.skip:
            return
        if tag in ('ul', 'ol'):
            self._put('\n\n')
        elif tag in ('strong', 'b'):
            self._put('**')
        elif tag == 'a':
            href = self.href
            if not href.startswith(('http', 'mailto:', '#')):
                href = SITE + re.sub(r'(index)?\.html$', '', href).lstrip('/')
            self._put(f']({href})')
        elif tag == 'tr':
            cells, self.row = [c.strip() for c in self.row], None
            self._put('\n| ' + ' | '.join(cells) + ' |')
            self.rows += 1
            if self.rows == 1:
                self._put('\n|' + ' --- |' * len(cells))

    def _put(self, x):
        if self.row:
            self.row[-1] += x
        else:
            self.out.append(x)

    def handle_data(self, data):
        if self.main and not self.skip and not self.hide:
            self._put(re.sub(r'\s+', ' ', data))


def html_to_md(src):
    p = _MD()
    p.feed(src)
    text = ''.join(p.out)
    text = re.sub(r'[ \t]+\n', '\n', text)
    text = re.sub(r'\n[ \t]+', '\n', text)
    text = re.sub(r'\n{3,}', '\n\n', text)
    text = re.sub(r'^- +', '- ', text, flags=re.M)
    text = re.sub(r'^- *\n+(#+ )', r'\n\1', text, flags=re.M)
    text = re.sub(r'^(#+) +', r'\1 ', text, flags=re.M)
    text = re.sub(r' +([.,;!?])(?=\s|$)', r'\1', text, flags=re.M)
    text = re.sub(r'\[ +| +\]', lambda mo: mo.group(0).strip(), text)
    text = re.sub(r'(\S) {2,}', r'\1 ', text)
    return re.sub(r'\n{3,}', '\n\n', text).strip() + '\n'


template = open(SRC).read()
for lang, m in META.items():
    page = template if lang == 'en' else to_hindi(template)
    page = page.replace('<!--SWITCH-->', switch(m))
    page = page.replace('<!--QUICK-->', f'<script type="application/json" id="quick-data">{json.dumps(QUICK[lang], ensure_ascii=False)}</script>')
    if lang == 'hi':
        check_hindi(page)
    page = page.replace('<!--HEAD-->', head(lang, m, page))
    # version the shared assets so a new deploy never pairs new HTML with yesterday's cached CSS or JS
    for asset in ('landing.css', 'landing.js', 'mode.js'):
        v = hashlib.sha256(open(f'{OUT}/{asset}', 'rb').read()).hexdigest()[:10]
        page = re.sub(rf'(href|src)="/?{re.escape(asset)}"', rf'\1="/{asset}?v={v}"', page)
    with open(f'{OUT}/{m["file"]}', 'w') as f:
        f.write(page)
    with open(f'{OUT}/{m["md"]}', 'w') as f:
        f.write(f'---\nurl: {m["url"]}\nlang: {lang}\n---\n\n# {m["title"]}\n\n> {m["desc"]}\n\n' + html_to_md(page))



# Legal pages are hand-written HTML; their Markdown copies are derived from them.
LEGAL = [('privacy', 'en'), ('privacy-hi', 'hi'), ('terms', 'en'), ('terms-hi', 'hi')]
for name, lang in LEGAL:
    with open(f'{OUT}/{name}.html') as f:
        src = f.read()
    with open(f'{OUT}/{name}.md', 'w') as f:
        f.write(f'---\nurl: {SITE}{name}\nlang: {lang}\n---\n\n' + html_to_md(src))

today = datetime.date.today().isoformat()
pairs = [('', 'index-hi'), ('privacy', 'privacy-hi'), ('terms', 'terms-hi')]
urls = ''
for en, hi in pairs:
    alt = (
        f'<xhtml:link rel="alternate" hreflang="en" href="{SITE}{en}"/>'
        f'<xhtml:link rel="alternate" hreflang="hi" href="{SITE}{hi}"/>'
        f'<xhtml:link rel="alternate" hreflang="x-default" href="{SITE}{en}"/>'
    )
    for path in (en, hi):
        urls += f'  <url><loc>{SITE}{path}</loc><lastmod>{today}</lastmod>{alt}</url>\n'
with open(f'{OUT}/sitemap.xml', 'w') as f:
    f.write(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
        f'{urls}</urlset>\n'
    )

with open(f'{OUT}/llms.txt', 'w') as f:
    f.write(f'''# Lifedesk

> {META['en']['desc']}

Lifedesk is a free, open-source (MIT) Android app. It keeps one list of everything with a date, an amount due or a daily routine: renewals, bills, loans, household staff pay and attendance, money lent, birthdays, and alarms booked months ahead. Reminders go through Android's exact alarms, at a loudness the user picks. There is no account and no server; data stays on the phone. English and Hindi. Not yet on Google Play; a preview APK is published on GitHub releases.

## Pages

- [Home]({SITE}index.md): what the app does, with examples and FAQ
- [Home, Hindi]({SITE}index-hi.md): the same page in Hindi
- [Privacy policy]({SITE}privacy.md): what the app stores and where (nothing about you leaves the phone)
- [Terms of use]({SITE}terms.md)

## Optional

- [Source code]({REPO}): React Native and Expo app, Kotlin alarms module, docs/ holds the spec and decisions
- [Releases]({REL}): downloadable APKs
- [Report a problem]({REPO}/issues)
''')
print('ok')
