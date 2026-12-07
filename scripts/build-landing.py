# Builds the landing page (index.html, index-hi.html), a Markdown copy of every page for agents,
# sitemap.xml and llms.txt in site/public.
# Run: python3 scripts/build-landing.py site/public
import calendar
import datetime
import html
import json
import re
import sys
from html.parser import HTMLParser

OUT = sys.argv[1]
REPO = 'https://github.com/dasariprashant0/lifedesk'
REL = REPO + '/releases'
SITE = 'https://lifedesk.prashantdasari.com/'
SALARY, ADVANCE, OFF_DAYS = 3100, 500, (8, 21)
YEAR, MONTH = 2026, 12
VERSION = '1.0.0'


def r(n):
    """A plain ledger amount with no currency symbol: the app works in any currency."""
    return f'{n:,.2f}'


T = {
    'en': dict(
        file='index.html', htmllang='en', home='./', other='index-hi', otherlang='hi', otherlabel='हिन्दी',
        privacy='privacy', terms='terms',
        title='Lifedesk: a household ledger that rings on time',
        desc='Renewals, bills, household staff and alarms months ahead, in one list that reminds you before it’s late. Android. No account, no ads, your data stays on your phone.',
        nav=['How it works', 'Privacy', 'Questions'],
        eyebrow='A ledger for your household · <b>Android</b>',
        h1='Nothing due <em>slips</em> past you.',
        lede='Rent on the 1st. The nanny’s pay. Maya’s birthday. An alarm for a flight six months away. Write it down once; Lifedesk rings before it’s late.',
        apk='Download the preview APK', soon='On Google Play soon',
        footline='Free · No account · No ads · Open source · Any currency',
        today='Today', todayhint='Try it: settle a row.',
        rows=[
            ('2 days ago', True, 'Loan to Sam', 300, 'owed', 'Got it', 'Got it ✓'),
            ('Yesterday', True, 'Credit card bill', 1845, 'due', 'Paid', 'Paid ✓'),
            ('Today · 09:00', False, 'Vitamin D', 0, '', 'Done', 'Done ✓'),
            ('In 2 days', False, 'Rent', 2500, 'due', 'Paid', 'Paid ✓'),
            ('In 5 days', False, 'Electricity', 184, 'due', 'Paid', 'Paid ✓'),
        ],
        due='Still due', owed='Owed to you',
        q_label='01 · Add', q_h='Write it the way you’d say it.',
        q_p='No forms to fill first. Type one line and Lifedesk works out what it is, when it’s due and how to remind you.',
        q_note='Illustrations of how a line becomes a reminder. The app does this on the phone, offline.',
        quick=[
            ('electricity bill on the 5th', [('What', 'Electricity bill'), ('When', 'Every month on the 5th'), ('Reminds', '3 days before, then the day before')]),
            ('alarm tomorrow at 7am', [('What', 'Alarm'), ('When', 'Tomorrow, 07:00'), ('Reminds', 'Rings like an alarm clock')]),
            ('car insurance renews 14 March', [('What', 'Car insurance'), ('When', '14 March, every year'), ('Reminds', '30, 7 and 1 day before')]),
            ('Maya’s birthday 8 December', [('What', 'Birthday · Maya'), ('When', 'Every 8 December'), ('Reminds', 'The evening before, and that morning')]),
            ('vitamin D tablet daily at 9am', [('What', 'Medicine · Vitamin D'), ('When', 'Daily, 09:00'), ('Reminds', 'Every 15 minutes until you tick it')]),
        ],
        packs_l='Or start from over 50 templates for', packs='dates and alarms, bills and loans, documents, vehicles, home, household staff, money lent and borrowed, health, tax dates.',
        l_label='02 · Remind', l_h='You choose how loud.',
        l_p='Every reminder is booked as a real alarm with Android, months ahead if you like. Many phones silence apps to save battery; the Alarm check shows which setting is off and takes you to it.',
        levels=[('Quiet', 'On the list. No sound.'), ('Notify', 'A normal notification.'), ('Nag until done', 'Again every 30 minutes until you tick it off.'), ('Ring', 'Full screen over the lock screen, like an alarm clock.')],
        fig='Fig. 2 · Alarm check on Android 14',
        s_label='03 · Money', s_h='The nanny’s pay, worked out.',
        s_p='Mark a day off when it happens. At the end of the month Lifedesk takes off the days missed and any advance, so you pay the right amount.',
        dow=['M', 'T', 'W', 'T', 'F', 'S', 'S'], monthname='December · Ana, nanny',
        monthly='Monthly pay', leaves='Days off', advance='Advance taken', pay='To pay',
        s_hint='Tap a day to mark it off.',
        s_more='The same tab splits your own income into a plan, shows what’s due this month, and sends a friendly reminder to anyone who owes you.',
        rc_h='There is no server', rc_meta='Lifedesk · data receipt',
        rc=[('Account needed', 'None'), ('Data sent from the app', '0 bytes'), ('Ads', '0'), ('Trackers and analytics', '0')],
        rc_total=('What we know about you', 'Nothing'),
        rc_p='Everything lives on your phone. Back up to a file you keep, locked with a passphrase if you like. <a href="%s">Read the code</a>.' % REPO,
        sc_label='04 · Screens', sc_h='What it looks like.',
        shots=[('01-today', '02-today-dark', 'Today'), ('04-bills-home-help', None, 'Bills, household staff, money owed'), ('06-salary-plan', None, 'Income plan')],
        faqh='Questions',
        faq=[
            ('Is it free?', 'Yes. No ads, no subscription, no in-app purchases.'),
            ('Will reminders work on my phone?', 'Many phones stop apps in the background to save battery, which is why Lifedesk has an Alarm check. It shows which setting is off and takes you straight to it.'),
            ('What if I change phones?', 'Tap Back up now, save the file somewhere you keep, and restore it on the new phone. Every alarm is booked again.'),
            ('Which currencies does it use?', 'Pick yours in settings. Amounts are kept exactly, to the smallest unit, never rounded.'),
            ('Does it read my messages or bank accounts?', 'No. Lifedesk only knows what you add. It asks for notification and alarm permissions, nothing else.'),
            ('Why is it a download and not on Google Play yet?', 'Google requires two weeks of closed testing before a new app can be listed. The preview APK on GitHub is a test build of the same app; it installs as “Lifedesk (Preview)”, separately from the Play version.'),
            ('Is there an iPhone version?', 'Not yet. Lifedesk is Android only for now.'),
        ],
        close_h='Write it once. Forget it until it rings.',
        foot='Made by Prashant Dasari.', fpriv='Privacy', fterms='Terms', fsrc='Source code', fhelp='Help',
        mode=('View this page as', 'Humans', 'Robots'),
        md=('This is the Markdown that search engines and AI agents can read.', 'Copy', 'Copied', 'Open the .md file'),
        md_try='Examples', md_links='Links',
    ),
    'hi': dict(
        file='index-hi.html', htmllang='hi', home='index-hi', other='./', otherlang='en', otherlabel='English',
        privacy='privacy-hi', terms='terms-hi',
        title='Lifedesk: घर का बही-खाता जो समय पर याद दिलाए',
        desc='नवीनीकरण, बिल, घरेलू कर्मचारी और महीनों आगे के अलार्म, एक ही सूची में जो देर होने से पहले याद दिलाए। न खाता, न विज्ञापन, आपकी जानकारी आपके फ़ोन पर।',
        nav=['कैसे चलता है', 'निजता', 'प्रश्न'],
        eyebrow='घर का बही-खाता · <b>Android</b>',
        h1='अब कोई काम <em>छूटेगा</em> नहीं।',
        lede='पहली तारीख का किराया। आया का वेतन। माया का जन्मदिन। छह महीने बाद की यात्रा का अलार्म। एक बार लिख दीजिए; देर होने से पहले Lifedesk याद दिलाएगा।',
        apk='परीक्षण संस्करण डाउनलोड करें (APK)', soon='शीघ्र ही Google Play पर',
        footline='निःशुल्क · खाता नहीं · विज्ञापन नहीं · मुक्त स्रोत · कोई भी मुद्रा',
        today='आज', todayhint='आज़माइए: कोई काम निपटाइए।',
        rows=[
            ('2 दिन पहले', True, 'समीर को उधार', 300, 'owed', 'मिल गया', 'मिल गया ✓'),
            ('कल', True, 'क्रेडिट कार्ड का बिल', 1845, 'due', 'चुकाया', 'चुकाया ✓'),
            ('आज · 09:00', False, 'विटामिन डी', 0, '', 'हो गया', 'हो गया ✓'),
            ('2 दिन में', False, 'किराया', 2500, 'due', 'चुकाया', 'चुकाया ✓'),
            ('5 दिन में', False, 'बिजली', 184, 'due', 'चुकाया', 'चुकाया ✓'),
        ],
        due='अभी बाकी', owed='आपको मिलना है',
        q_label='01 · जोड़िए', q_h='जैसे बोलते हैं, वैसे ही लिखिए।',
        q_p='पहले कोई प्रपत्र नहीं भरना। एक पंक्ति लिखिए, और Lifedesk समझ लेता है कि क्या है, कब है और कैसे याद दिलाना है।',
        q_note='एक पंक्ति कैसे स्मरण बनती है, इसके उदाहरण। यह सब फ़ोन पर ही होता है, बिना इंटरनेट के।',
        quick=[
            ('हर महीने 5 तारीख को बिजली का बिल', [('क्या', 'बिजली का बिल'), ('कब', 'हर महीने 5 तारीख'), ('याद', '3 दिन पहले, फिर एक दिन पहले')]),
            ('कल सुबह 7 बजे अलार्म', [('क्या', 'अलार्म'), ('कब', 'कल, सुबह 07:00'), ('याद', 'अलार्म घड़ी की तरह बजेगा')]),
            ('गाड़ी का बीमा 14 मार्च', [('क्या', 'गाड़ी का बीमा'), ('कब', 'हर वर्ष 14 मार्च'), ('याद', '30, 7 और 1 दिन पहले')]),
            ('माया का जन्मदिन 8 दिसंबर', [('क्या', 'जन्मदिन · माया'), ('कब', 'हर वर्ष 8 दिसंबर'), ('याद', 'एक शाम पहले, और उसी सुबह')]),
            ('रोज़ 9 बजे विटामिन डी की गोली', [('क्या', 'दवा · विटामिन डी'), ('कब', 'प्रतिदिन, 09:00'), ('याद', 'पूरा होने तक हर 15 मिनट')]),
        ],
        packs_l='या 50 से अधिक तैयार ढाँचों से शुरू कीजिए:', packs='तारीखें और अलार्म, बिल और ऋण, दस्तावेज़, वाहन, घर, घरेलू कर्मचारी, उधार लेन-देन, स्वास्थ्य, कर की तारीखें।',
        l_label='02 · स्मरण', l_h='आवाज़ आप चुनिए।',
        l_p='हर स्मरण Android में एक सच्चे अलार्म की तरह लगता है, चाहे महीनों आगे का हो। कई फ़ोन बैटरी बचाने के लिए ऐप को चुप करा देते हैं; अलार्म जाँच बताती है कौन सी अनुमति बंद है और आपको सीधे वहाँ ले जाती है।',
        levels=[('चुपचाप', 'सूची में। कोई आवाज़ नहीं।'), ('सूचना', 'एक सामान्य सूचना।'), ('पूरा होने तक', 'जब तक आप पूरा न करें, हर 30 मिनट पर फिर से।'), ('घंटी', 'बंद स्क्रीन पर भी पूरे पर्दे पर, अलार्म घड़ी की तरह।')],
        fig='चित्र 2 · Android 14 पर अलार्म जाँच',
        s_label='03 · पैसा', s_h='आया का वेतन, पूरे हिसाब के साथ।',
        s_p='जिस दिन छुट्टी हो, उसी दिन दर्ज कीजिए। महीने के अंत में Lifedesk छूटे दिन और पेशगी घटा देता है, ताकि आप सही राशि दें।',
        dow=['सो', 'मं', 'बु', 'गु', 'शु', 'श', 'र'], monthname='दिसंबर · आना, आया',
        monthly='मासिक वेतन', leaves='छुट्टी के दिन', advance='ली गई पेशगी', pay='देना है',
        s_hint='किसी दिन पर दबाकर छुट्टी दर्ज कीजिए।',
        s_more='यही भाग आपकी अपनी आय को हिस्सों में बाँटता है, इस महीने क्या बाकी है दिखाता है, और जिस पर आपका उधार है उसे विनम्र स्मरण भेजता है।',
        rc_h='आपकी जानकारी कहीं नहीं जाती', rc_meta='Lifedesk · जानकारी की रसीद',
        rc=[('खाता चाहिए', 'नहीं'), ('ऐप से भेजी गई जानकारी', '0 बाइट'), ('विज्ञापन', '0'), ('निगरानी और विश्लेषण', '0')],
        rc_total=('हम आपके बारे में क्या जानते हैं', 'कुछ नहीं'),
        rc_p='सब कुछ आपके फ़ोन पर ही रहता है। अपनी रखी फ़ाइल में प्रति सहेजिए, चाहें तो गुप्त वाक्य से ताला लगाइए। <a href="%s">स्रोत कोड पढ़िए</a>।' % REPO,
        sc_label='04 · झलक', sc_h='ऐसा दिखता है।',
        shots=[('01-today', '02-today-dark', 'आज'), ('04-bills-home-help', None, 'बिल, घरेलू कर्मचारी, उधार'), ('06-salary-plan', None, 'आय की योजना')],
        faqh='प्रश्न',
        faq=[
            ('क्या यह निःशुल्क है?', 'हाँ। न विज्ञापन, न सदस्यता शुल्क, न ऐप के भीतर कोई ख़रीद।'),
            ('क्या मेरे फ़ोन पर स्मरण काम करेंगे?', 'कई फ़ोन बैटरी बचाने के लिए पीछे चल रहे ऐप रोक देते हैं, इसीलिए Lifedesk में अलार्म जाँच है। वह बताती है कौन सी अनुमति बंद है और आपको सीधे वहाँ ले जाती है।'),
            ('फ़ोन बदलूँ तो क्या होगा?', '“अभी प्रति सहेजें” दबाइए, फ़ाइल कहीं सुरक्षित रखिए, और नए फ़ोन पर वापस लाइए। सारे अलार्म फिर से लग जाते हैं।'),
            ('यह कौन सी मुद्रा में चलता है?', 'सेटिंग में अपनी मुद्रा चुनिए। राशियाँ पूरी सटीकता से रखी जाती हैं, कभी गोल नहीं की जातीं।'),
            ('क्या यह मेरे संदेश या बैंक खाते पढ़ता है?', 'नहीं। Lifedesk केवल वही जानता है जो आप जोड़ते हैं। यह केवल सूचना और अलार्म की अनुमति माँगता है।'),
            ('यह अभी Google Play पर क्यों नहीं है?', 'नए ऐप को सूची में आने से पहले Google दो सप्ताह का बंद परीक्षण माँगता है। GitHub पर दिया संस्करण इसी ऐप का परीक्षण संस्करण है; यह “Lifedesk (Preview)” नाम से, Play वाले ऐप से अलग स्थापित होता है।'),
            ('क्या यह iPhone पर है?', 'अभी नहीं। फ़िलहाल Lifedesk केवल Android पर है।'),
        ],
        close_h='एक बार लिखिए। याद दिलाने का काम हमारा।',
        foot='प्रशांत दसारी द्वारा निर्मित।', fpriv='निजता', fterms='शर्तें', fsrc='स्रोत कोड', fhelp='सहायता',
        mode=('यह पृष्ठ किसके लिए दिखाएँ', 'मनुष्य', 'मशीन'),
        md=('यह वही पाठ है जिसे खोज सेवाएँ और स्वचालित सहायक पढ़ते हैं।', 'प्रतिलिपि', 'प्रतिलिपि बनी', '.md फ़ाइल खोलिए'),
        md_try='उदाहरण', md_links='कड़ियाँ',
    ),
}


def switch(t, here, md_name):
    """Humans / Robots switch. Without JavaScript, Robots is a plain link to the Markdown copy."""
    label, humans, robots = t['mode']
    note, copy, copied, raw = t['md']
    return (
        f'<div class="mode" role="group" aria-label="{label}" data-note="{note}" data-copy="{copy}" '
        f'data-copied="{copied}" data-raw="{raw}"><a href="{here}" aria-current="true">{humans}</a>'
        f'<a href="{md_name}" type="text/markdown">{robots}</a></div>'
    )


def ld(lang, t, url):
    app = {
        '@type': 'MobileApplication',
        '@id': SITE + '#app',
        'name': 'Lifedesk',
        'description': t['desc'],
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
    return {
        '@context': 'https://schema.org',
        '@graph': [
            {'@type': 'WebSite', '@id': SITE + '#site', 'url': SITE, 'name': 'Lifedesk', 'inLanguage': ['en', 'hi']},
            {'@type': 'WebPage', '@id': url, 'url': url, 'name': t['title'], 'description': t['desc'], 'inLanguage': lang,
             'isPartOf': {'@id': SITE + '#site'}, 'about': {'@id': SITE + '#app'}, 'primaryImageOfPage': SITE + 'og.png'},
            app,
            {'@type': 'Person', '@id': SITE + '#author', 'name': 'Prashant Dasari', 'url': 'https://www.prashantdasari.com/',
             'sameAs': ['https://github.com/dasariprashant0']},
            {'@type': 'FAQPage', '@id': url + '#faq', 'inLanguage': lang, 'mainEntity': [
                {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in t['faq']]},
        ],
    }


def strip(x):
    """Inline HTML from the copy dict to Markdown."""
    x = re.sub(r'<a href="([^"]+)">(.*?)</a>', r'[\2](\1)', x)
    x = re.sub(r'</?(b|strong)>', '**', x)
    x = re.sub(r'</?(em|i)>', '*', x)
    return html.unescape(re.sub(r'<[^>]+>', '', x))


def landing_md(t, url, due, owed, cut, ndays):
    out = ['---', f'url: {url}', f'lang: {t["htmllang"]}', '---', '', f'# {strip(t["title"])}', '', f'> {strip(t["desc"])}', '',
           f'**{strip(t["h1"])}**', '', strip(t['lede']), '',
           f'- [{t["apk"]}]({REL})', f'- {t["soon"]}', f'- {t["footline"]}', '']
    out += [f'## {t["today"]}', '']
    out += [f'- {w}: {what}' + (f', {r(a)}' if a else '') for w, _, what, a, _, _, _ in t['rows']]
    out += ['', f'{t["due"]}: {r(due)} · {t["owed"]}: {r(owed)}', '']
    out += [f'## {t["q_h"]}', '', strip(t['q_p']), '', f'{t["md_try"]}:', '']
    for say, rows in t['quick']:
        out.append(f'- "{say}": ' + '; '.join(f'{k}: {v}' for k, v in rows))
    out += ['', f'{t["packs_l"]} {t["packs"]}', '']
    out += [f'## {t["l_h"]}', '', strip(t['l_p']), '']
    out += [f'- **{a}**: {b}' for a, b in t['levels']]
    out += ['', f'## {t["s_h"]}', '', strip(t['s_p']), '',
            f'| {t["monthly"]} | {r(SALARY)} |', '| --- | ---: |',
            f'| {t["leaves"]}: {len(OFF_DAYS)} | −{r(cut)} |', f'| {t["advance"]} | −{r(ADVANCE)} |',
            f'| **{t["pay"]}** | **{r(SALARY - cut - ADVANCE)}** |', '', strip(t['s_more']), '']
    out += [f'## {t["rc_h"]}', '']
    out += [f'- {a}: {b}' for a, b in t['rc']] + [f'- **{t["rc_total"][0]}: {t["rc_total"][1]}**', '', strip(t['rc_p']), '']
    out += [f'## {t["faqh"]}', '']
    for q, a in t['faq']:
        out += [f'### {q}', '', strip(a), '']
    out += [f'## {t["md_links"]}', '', f'- [{t["fpriv"]}]({SITE}{t["privacy"]})', f'- [{t["fterms"]}]({SITE}{t["terms"]})',
            f'- [{t["fsrc"]}]({REPO})', f'- [{t["fhelp"]}]({REPO}/issues)', '', strip(t['close_h']), '']
    return '\n'.join(out)


class _MD(HTMLParser):
    """Just enough HTML to Markdown for the legal pages: headings, paragraphs, lists, tables, links."""

    def __init__(self):
        super().__init__()
        self.out, self.href, self.main, self.skip, self.row, self.rows = [], None, False, False, None, 0

    def handle_starttag(self, tag, attrs):
        if tag == 'main':
            self.main = True
        if tag in ('header', 'footer'):
            self.skip = True
        if not self.main or self.skip:
            return
        if tag in ('h1', 'h2', 'h3'):
            self._put('\n\n' + '#' * int(tag[1]) + ' ')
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
            self._put('[')

    def handle_endtag(self, tag):
        if tag in ('header', 'footer'):
            self.skip = False
            return
        if tag == 'main':
            self.main = False
        if not self.main or self.skip:
            return
        if tag in ('strong', 'b'):
            self._put('**')
        elif tag == 'a':
            href = self.href
            if not href.startswith(('http', 'mailto:', '#')):
                href = SITE + re.sub(r'(index)?\.html$', '', href)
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
        if self.main and not self.skip:
            self._put(re.sub(r'\s+', ' ', data))


def html_to_md(src):
    p = _MD()
    p.feed(src)
    text = ''.join(p.out)
    text = re.sub(r'[ \t]+\n', '\n', text)
    text = re.sub(r'\n[ \t]+', '\n', text)
    text = re.sub(r'\n{3,}', '\n\n', text)
    text = re.sub(r'^- +', '- ', text, flags=re.M)
    return text.strip() + '\n'


DOWNLOAD = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1v10M3.5 6.5 8 11l4.5-4.5M2 14.5h12" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'

for lang, t in T.items():
    cta = f'<div class="cta"><a class="btn" href="{REL}">{DOWNLOAD}{t["apk"]}</a><span class="soon">{t["soon"]}</span></div>'

    rows = ''
    for when, late, what, amt, kind, label, done in t['rows']:
        rows += (
            f'<li class="row" data-amt="{amt}" data-kind="{kind}">'
            f'<span class="when{" late" if late else ""}">{when}</span>'
            f'<span class="what">{what}</span>'
            f'<span class="amt">{r(amt) if amt else ""}</span>'
            f'<button type="button" data-done-label="{done}">{label}</button></li>'
        )
    due = sum(a for _, _, _, a, k, _, _ in t['rows'] if k == 'due')
    owed = sum(a for _, _, _, a, k, _, _ in t['rows'] if k == 'owed')

    quick_data = [{'say': s, 'rows': rs} for s, rs in t['quick']]
    phrases = ''.join(
        f'<button type="button" aria-pressed="{"true" if i == 0 else "false"}">{s}</button>'
        for i, (s, _) in enumerate(t['quick'])
    )
    first = ''.join(f'<div><dt>{k}</dt><dd>{v}</dd></div>' for k, v in t['quick'][0][1])

    levels = ''.join(f'<li class="l{i + 1}"><b>{a}</b><span>{b}</span></li>' for i, (a, b) in enumerate(t['levels']))

    cal = ''.join(f'<span class="dow" aria-hidden="true">{d}</span>' for d in t['dow'])
    first_dow, ndays = calendar.monthrange(YEAR, MONTH)
    cal += '<span class="blank"></span>' * first_dow
    for d in range(1, ndays + 1):
        on = 'false' if d in OFF_DAYS else 'true'
        cal += f'<button type="button" aria-pressed="{on}" aria-label="{d}">{d}</button>'
    cal += '<span class="blank"></span>' * ((7 - (first_dow + ndays) % 7) % 7)
    cut = round(SALARY * len(OFF_DAYS) / ndays)

    rc = ''.join(f'<dt>{a}</dt><dd>{b}</dd>' for a, b in t['rc'])

    shots = ''
    for light, dark, cap in t['shots']:
        src = f'<source srcset="shots/{dark}.webp" media="(prefers-color-scheme: dark)">' if dark else ''
        shots += (
            f'<figure class="fig"><picture>{src}<img src="shots/{light}.webp" width="540" height="1104" alt="{cap}" loading="lazy" decoding="async"></picture>'
            f'<figcaption>{cap}</figcaption></figure>'
        )

    faq = ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in t['faq'])

    url = SITE + ('' if lang == 'en' else 'index-hi')
    md_name = 'index.md' if lang == 'en' else 'index-hi.md'
    page = f'''<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t['title']}</title>
<meta name="description" content="{t['desc']}">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="en" href="{SITE}">
<link rel="alternate" hreflang="hi" href="{SITE}index-hi">
<link rel="alternate" hreflang="x-default" href="{SITE}">
<link rel="alternate" type="text/markdown" href="{md_name}" title="Markdown">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Lifedesk">
<meta property="og:title" content="{t['title']}">
<meta property="og:description" content="{t['desc']}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}og.png">
<meta property="og:image:width" content="1024">
<meta property="og:image:height" content="500">
<meta property="og:image:alt" content="Lifedesk">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FF4500">
<link rel="icon" href="favicon.ico" sizes="48x48">
<link rel="icon" href="icon.png" type="image/png" sizes="512x512">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Space+Mono:wght@700&family=Noto+Sans+Devanagari:wght@400;500;600&display=swap">
<link rel="stylesheet" href="landing.css">
<script type="application/ld+json">{json.dumps(ld(lang, t, url), ensure_ascii=False)}</script>
</head>
<body>
<header class="bar"><div class="wrap">
  <a class="brand" href="{t['home']}"><img src="icon.png" alt="" width="28" height="28">Lifedesk</a>
  <nav>
    <a class="hide-sm" href="#how">{t['nav'][0]}</a>
    <a class="hide-sm" href="#private">{t['nav'][1]}</a>
    <a class="hide-sm" href="#faq">{t['nav'][2]}</a>
    <a href="{t['other']}" lang="{t['otherlang']}">{t['otherlabel']}</a>
  </nav>
  {switch(t, t['home'], md_name)}
</div></header>
<main>
<section class="hero ruled"><div class="wrap">
  <p class="label">{t['eyebrow']}</p>
  <h1>{t['h1']}</h1>
  <div class="hero-grid">
    <div>
      <p class="lede">{t['lede']}</p>
      {cta}
      <p class="footline">{t['footline']}</p>
    </div>
    <div class="ledger" id="today">
      <header><b>{t['today']}</b><span class="label">{t['todayhint']}</span></header>
      <ol class="write-in">{rows}</ol>
      <div class="totals" aria-live="polite">
        <span>{t['due']}</span><span class="big" id="due">{r(due)}</span>
        <span class="label">{t['owed']}</span><span class="num" id="owed">{r(owed)}</span>
      </div>
    </div>
  </div>
</div></section>

<section class="sec" id="how"><div class="wrap two">
  <div>
    <p class="label">{t['q_label']}</p>
    <h2>{t['q_h']}</h2>
    <p class="sub">{t['q_p']}</p>
    <p class="packs">{t['packs_l']} <b>{t['packs']}</b></p>
  </div>
  <div id="quick">
    <div class="phrases">{phrases}</div>
    <div class="typed" aria-live="polite"><span>{t['quick'][0][0]}</span><i class="caret" aria-hidden="true"></i></div>
    <dl class="parsed">{first}</dl>
    <p class="note">{t['q_note']}</p>
    <script type="application/json" id="quick-data">{json.dumps(quick_data, ensure_ascii=False)}</script>
  </div>
</div></section>

<section class="sec"><div class="wrap two">
  <div>
    <p class="label">{t['l_label']}</p>
    <h2>{t['l_h']}</h2>
    <p class="sub">{t['l_p']}</p>
    <ul class="scale">{levels}</ul>
  </div>
  <figure class="fig fig-col"><img src="shots/03-alarm-check.webp" width="540" height="1104" alt="" loading="lazy" decoding="async"><figcaption>{t['fig']}</figcaption></figure>
</div></section>

<section class="sec ruled"><div class="wrap two">
  <div>
    <p class="label">{t['s_label']}</p>
    <h2>{t['s_h']}</h2>
    <p class="sub">{t['s_p']}</p>
    <div class="sum" aria-live="polite">
      <dl>
        <dt>{t['monthly']}</dt><dd>{r(SALARY)}</dd>
        <dt>{t['leaves']}: <span id="leaves">{len(OFF_DAYS)}</span></dt><dd class="minus" id="cut">−{r(cut)}</dd>
        <dt>{t['advance']}</dt><dd class="minus">−{r(ADVANCE)}</dd>
        <dt class="total-l">{t['pay']}</dt><dd class="total" id="net">{r(SALARY - cut - ADVANCE)}</dd>
      </dl>
    </div>
    <p class="sub" style="margin-top:28px">{t['s_more']}</p>
  </div>
  <div>
    <p class="label" style="margin:0 0 10px">{t['monthname']}</p>
    <div class="month" id="month" data-salary="{SALARY}" data-advance="{ADVANCE}" data-days="{ndays}">{cal}</div>
    <p class="hint">{t['s_hint']}</p>
  </div>
</div></section>

<section class="receipt-sec" id="private"><div class="wrap">
  <div class="receipt">
    <h2>{t['rc_h']}</h2>
    <div class="meta">{t['rc_meta']}</div>
    <dl>{rc}<dt class="grand">{t['rc_total'][0]}</dt><dd class="grand">{t['rc_total'][1]}</dd></dl>
    <p>{t['rc_p']}</p>
  </div>
</div></section>

<section class="sec"><div class="wrap">
  <p class="label">{t['sc_label']}</p>
  <h2>{t['sc_h']}</h2>
  <div class="screens">{shots}</div>
</div></section>

<section class="sec faq" id="faq"><div class="wrap">
  <h2>{t['faqh']}</h2>{faq}
</div></section>

<section class="closer"><div class="wrap">
  <h2>{t['close_h']}</h2>
  {cta}
</div></section>
</main>
<footer class="site"><div class="wrap">
  <span>{t['foot']}</span>
  <nav><a href="{t['privacy']}">{t['fpriv']}</a><a href="{t['terms']}">{t['fterms']}</a><a href="{REPO}">{t['fsrc']}</a><a href="{REPO}/issues">{t['fhelp']}</a></nav>
</div></footer>
<script src="landing.js" defer></script>
<script src="mode.js" defer></script>
</body>
</html>
'''
    with open(f'{OUT}/{t["file"]}', 'w') as f:
        f.write(page)
    with open(f'{OUT}/{md_name}', 'w') as f:
        f.write(landing_md(t, url, due, owed, cut, ndays))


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

en = T['en']
with open(f'{OUT}/llms.txt', 'w') as f:
    f.write(f'''# Lifedesk

> {strip(en['desc'])}

Lifedesk is a free, open-source (MIT) Android app. It keeps one list of everything with a date, an amount due or a daily routine: renewals, bills, loans, household staff pay and attendance, money lent, birthdays, and alarms booked months ahead. Reminders go through Android's exact alarms, at a loudness the user picks. There is no account and no server; data stays on the phone. English and Hindi. Not yet on Google Play; a preview APK is published on GitHub releases.

## Pages

- [Home]({SITE}index.md): what the app does, with examples and FAQ
- [Home, Hindi]({SITE}index-hi.md): the same page in Hindi
- [Privacy policy]({SITE}privacy.md): what the app stores and where (nothing leaves the phone)
- [Terms of use]({SITE}terms.md)

## Optional

- [Source code]({REPO}): React Native and Expo app, Kotlin alarms module, docs/ holds the spec and decisions
- [Releases]({REL}): downloadable APKs
- [Report a problem]({REPO}/issues)
''')
print('ok')
