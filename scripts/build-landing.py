# Builds site/public/index.html and index-hi.html (the landing page). Run: python3 scripts/build-landing.py site/public
import html, sys
OUT = sys.argv[1]
REPO = 'https://github.com/dasariprashant0/lifedesk'
REL = REPO + '/releases'
SITE = 'https://lifedesk.prashantdasari.com/'
T = {
'en': dict(
  file='index.html', other='index-hi.html', otherlabel='हिन्दी', privacy='privacy', terms='terms',
  title='Lifedesk: reminders, bills and renewals that never slip',
  desc='Lifedesk keeps track of renewals, bills, EMIs, home help and alarms months ahead. Reminders that actually ring. No account, no ads, data stays on your phone.',
  nav=['Features','Privacy','FAQ'], get='Get the app',
  eyebrow='Life admin for your household · <b>Android</b>',
  h1='Nothing due <em>slips</em> past you.',
  lede='Passport renewals, credit card bills, the maid’s salary, Amma’s birthday, an alarm for a flight six months away. Lifedesk keeps all of it in one list and reminds you before it’s late.',
  play='Google Play', playtag='Coming soon', apk='Try the preview APK',
  facts=['Free','No account','No ads','English and हिन्दी'],
  ticker=['Passport renewal','Rent on the 1st','Maid salary','Car insurance','Amma’s birthday','SIP on the 16th','Electricity bill','Lent ₹3,000 to Rahul','Vitamin D at 9','Flight at 06:00','School fees','Fridge warranty','Diwali','Milk bill','PUC renewal'],
  s1n='01 / Add', s1h='Add anything in seconds',
  s1p='Pick from over 60 ready-made templates, or just type it the way you’d say it: “electricity bill on the 5th”, “kal subah 7 baje”. Each template knows what to ask and when to remind you.',
  chips=['Dates and alarms','Bills and EMIs','Documents','Vehicle','Home','Home help','Lent and borrowed','Health','Tax dates'],
  s2n='02 / Remind', s2h='Reminders that actually ring',
  s2p='Every reminder is booked as a real alarm, months ahead if you like. Choose how loud each one is. If your phone’s battery saver is blocking them, the Alarm check says so and shows how to fix it.',
  levels=[('Quiet','On the list, no sound'),('Notify','A normal notification'),('Nag until done','Repeats every 30 minutes until you tick it off'),('Ring','Full screen, like an alarm clock')],
  s3n='03 / Money', s3h='Money, without the spreadsheet',
  s3p='See what’s due, paid and overdue this month. Mark the maid’s attendance and get her salary worked out after leaves and advances. Split your salary into a plan and see what’s left in each part. Remind whoever owes you with a WhatsApp message and a UPI link.',
  s4n='04 / Private', s4h='Your data stays on your phone',
  s4p='There is no Lifedesk server. Nothing you type is uploaded, tracked or sold, and the code is open for anyone to check.',
  priv=[('No account','Open the app and start. No email, no phone number.'),('No tracking','No analytics, no ads, no network calls from the app.'),('Your backups','One file you keep, optionally locked with a passphrase.'),('Open source','MIT licensed. <a href="%s">Read the code</a>.' % REPO)],
  galh='Every screen, light and dark',
  caps=['Today: everything due, in one list','Light or dark, it follows your phone','Alarm check','Bills, home help and money owed to you','Your month at a glance','Salary plan','Add from 60+ templates','Backups you control'],
  faqh='Questions',
  faq=[('Is it free?','Yes. No ads, no subscription, no in-app purchases.'),
       ('Will it work on Xiaomi, Vivo, iQOO, OnePlus or Samsung?','Yes. These phones are known for stopping reminders to save battery, which is why Lifedesk has an Alarm check. It shows which switch is off and takes you to it.'),
       ('What if I change phones?','Tap Back up now, save the file to Drive or WhatsApp it to yourself, and restore it on the new phone. Every alarm is booked again.'),
       ('Does it read my SMS or bank accounts?','No. Lifedesk only knows what you add. It asks for notification and alarm permissions, nothing else.'),
       ('Is there an iPhone version?','Not yet. Lifedesk is Android only for now.'),
       ('Is it only for India?','No. It starts in English and Hindi with rupees and UPI, and you can switch the currency.')],
  closeh='Stop keeping it all in your head.', closep='Free, private and built to ring on time.',
  foot='Made by Prashant Dasari. Open source under the MIT licence.', fpriv='Privacy', fterms='Terms', fsrc='Source code', fhelp='Help',
),
'hi': dict(
  file='index-hi.html', other='index.html', otherlabel='English', privacy='privacy-hi', terms='terms-hi',
  title='Lifedesk: याद, बिल और रिन्यूअल जो कभी न छूटें',
  desc='Lifedesk रिन्यूअल, बिल, EMI, घर के काम वालों और महीनों आगे के अलार्म का ध्यान रखता है। याद जो सच में बजे। न अकाउंट, न विज्ञापन, डेटा आपके फ़ोन पर।',
  nav=['खूबियाँ','गोपनीयता','सवाल'], get='ऐप पाएँ',
  eyebrow='घर के कामकाज का हिसाब · <b>Android</b>',
  h1='कोई भी काम अब <em>छूटेगा</em> नहीं।',
  lede='पासपोर्ट का रिन्यूअल, क्रेडिट कार्ड का बिल, बाई की तनख्वाह, अम्मा का जन्मदिन, छह महीने बाद की फ़्लाइट का अलार्म। Lifedesk सब कुछ एक सूची में रखता है और देर होने से पहले याद दिलाता है।',
  play='Google Play', playtag='जल्द आ रहा है', apk='प्रीव्यू APK आज़माएँ',
  facts=['मुफ़्त','न अकाउंट','न विज्ञापन','हिन्दी और English'],
  ticker=['पासपोर्ट रिन्यूअल','1 तारीख को किराया','बाई की तनख्वाह','गाड़ी का बीमा','अम्मा का जन्मदिन','16 को SIP','बिजली का बिल','राहुल को ₹3,000 उधार','9 बजे विटामिन D','सुबह 6 बजे की फ़्लाइट','स्कूल फ़ीस','फ़्रिज की वारंटी','दिवाली','दूध का बिल','PUC रिन्यूअल'],
  s1n='01 / जोड़ें', s1h='सेकंडों में कुछ भी जोड़ें',
  s1p='60 से ज़्यादा तैयार टेम्पलेट में से चुनें, या जैसे बोलते हैं वैसे लिख दें: “बिजली का बिल 5 तारीख”, “कल सुबह 7 बजे”। हर टेम्पलेट जानता है क्या पूछना है और कब याद दिलाना है।',
  chips=['तारीख और अलार्म','बिल और EMI','दस्तावेज़','गाड़ी','घर','घर के काम वाले','उधार लेन-देन','सेहत','टैक्स की तारीखें'],
  s2n='02 / याद', s2h='याद जो सच में बजे',
  s2p='हर याद एक असली अलार्म की तरह लगती है, चाहे महीनों आगे की हो। हर चीज़ के लिए आवाज़ आप चुनें। अगर फ़ोन का बैटरी सेवर उन्हें रोक रहा है, तो अलार्म जाँच बताती है और ठीक करने का तरीका दिखाती है।',
  levels=[('चुपचाप','सूची में, बिना आवाज़'),('सूचना','आम नोटिफ़िकेशन'),('काम होने तक','हर 30 मिनट पर, जब तक आप टिक न करें'),('घंटी','पूरी स्क्रीन पर, अलार्म घड़ी की तरह')],
  s3n='03 / पैसा', s3h='पैसों का हिसाब, बिना स्प्रेडशीट',
  s3p='इस महीने क्या बाकी है, क्या चुका और क्या देर से है, एक नज़र में। बाई की हाज़िरी लगाएँ और छुट्टी व एडवांस के बाद तनख्वाह अपने आप निकलवाएँ। तनख्वाह को हिस्सों में बाँटें और देखें हर हिस्से में कितना बचा। उधार लेने वाले को WhatsApp संदेश और UPI लिंक से याद दिलाएँ।',
  s4n='04 / निजी', s4h='आपका डेटा आपके फ़ोन पर',
  s4p='Lifedesk का कोई सर्वर नहीं है। आप जो लिखते हैं वह न अपलोड होता है, न ट्रैक होता है, न बिकता है, और कोड कोई भी जाँच सकता है।',
  priv=[('न अकाउंट','ऐप खोलें और शुरू करें। न ईमेल, न फ़ोन नंबर।'),('न ट्रैकिंग','न एनालिटिक्स, न विज्ञापन, ऐप से कोई नेटवर्क कॉल नहीं।'),('आपका बैकअप','एक फ़ाइल जो आप रखते हैं, चाहें तो पासफ़्रेज़ से लॉक।'),('ओपन सोर्स','MIT लाइसेंस। <a href="%s">कोड पढ़ें</a>।' % REPO)],
  galh='हर स्क्रीन, लाइट और डार्क',
  caps=['आज: जो भी बाकी है, एक सूची में','लाइट या डार्क, फ़ोन के हिसाब से','अलार्म जाँच','बिल, घर के काम वाले और उधार','पूरा महीना एक नज़र में','तनख्वाह का प्लान','60+ टेम्पलेट से जोड़ें','बैकअप आपके हाथ में'],
  faqh='सवाल',
  faq=[('क्या यह मुफ़्त है?','हाँ। न विज्ञापन, न सब्सक्रिप्शन, न ऐप में खरीदारी।'),
       ('क्या यह Xiaomi, Vivo, iQOO, OnePlus या Samsung पर चलेगा?','हाँ। ये फ़ोन बैटरी बचाने के लिए याद रोक देते हैं, इसीलिए Lifedesk में अलार्म जाँच है। वह बताती है कौन सा स्विच बंद है और आपको वहाँ ले जाती है।'),
       ('फ़ोन बदलूँ तो?','अभी बैकअप लें दबाएँ, फ़ाइल Drive में रखें या खुद को WhatsApp करें, और नए फ़ोन पर रीस्टोर करें। सारे अलार्म फिर से लग जाते हैं।'),
       ('क्या यह मेरे SMS या बैंक खाते पढ़ता है?','नहीं। Lifedesk सिर्फ़ वही जानता है जो आप जोड़ते हैं। यह सिर्फ़ सूचना और अलार्म की अनुमति माँगता है।'),
       ('क्या iPhone पर है?','अभी नहीं। फ़िलहाल Lifedesk सिर्फ़ Android पर है।'),
       ('क्या यह सिर्फ़ भारत के लिए है?','नहीं। यह हिन्दी और English, रुपये और UPI से शुरू होता है, और आप मुद्रा बदल सकते हैं।')],
  closeh='सब कुछ दिमाग में रखना बंद करें।', closep='मुफ़्त, निजी, और समय पर बजने के लिए बना।',
  foot='प्रशांत दसारी ने बनाया। MIT लाइसेंस के तहत ओपन सोर्स।', fpriv='गोपनीयता', fterms='शर्तें', fsrc='सोर्स कोड', fhelp='मदद',
)}
shots=['01-today','02-today-dark','03-alarm-check','04-bills-home-help','05-money-month','06-salary-plan','07-add','08-backup']
def phone(i, cls='', eager=False):
    return f'<div class="phone {cls}"><img src="shots/{shots[i]}.webp" width="540" height="1104" alt="" {"" if eager else "loading=\"lazy\""} decoding="async"></div>'
for lang,t in T.items():
    ctas=f'''<div class="ctas">
  <span class="btn solid soon">{t['play']} <span class="tag">{t['playtag']}</span></span>
  <a class="btn" href="{REL}">{t['apk']}</a>
</div>'''
    ticker=''.join(f'<span>{html.escape(x)}</span>' for x in t['ticker'])
    gal=''.join(f'<figure>{phone(i)}<figcaption>{t["caps"][i]}</figcaption></figure>' for i in range(8))
    faq=''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in t['faq'])
    levels=''.join(f'<li><b>{a}</b><span>{b}</span></li>' for a,b in t['levels'])
    chips=''.join(f'<li>{c}</li>' for c in t['chips'])
    priv=''.join(f'<div><b>{a}</b><p>{b}</p></div>' for a,b in t['priv'])
    page=f'''<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t['title']}</title>
<meta name="description" content="{t['desc']}">
<link rel="canonical" href="{SITE}{'' if lang=='en' else 'index-hi'}">
<link rel="alternate" hreflang="en" href="{SITE}">
<link rel="alternate" hreflang="hi" href="{SITE}index-hi">
<meta property="og:title" content="{t['title']}">
<meta property="og:description" content="{t['desc']}">
<meta property="og:image" content="{SITE}og.png">
<meta property="og:url" content="{SITE}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FF4500">
<link rel="icon" href="icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Space+Mono:wght@700&family=Noto+Sans+Devanagari:wght@400;500;700&display=swap">
<link rel="stylesheet" href="landing.css">
<script type="application/ld+json">{{"@context":"https://schema.org","@type":"MobileApplication","name":"Lifedesk","operatingSystem":"Android","applicationCategory":"ProductivityApplication","offers":{{"@type":"Offer","price":"0","priceCurrency":"INR"}},"url":"{SITE}","author":{{"@type":"Person","name":"Prashant Dasari","url":"https://www.prashantdasari.com/"}}}}</script>
</head>
<body>
<header class="bar"><div class="wrap">
  <a class="brand" href="{t['file'].replace('.html','') if lang=='hi' else './'}"><img src="icon.png" alt="" width="32" height="32">Lifedesk</a>
  <nav>
    <a class="hide-sm" href="#features">{t['nav'][0]}</a>
    <a class="hide-sm" href="#private">{t['nav'][1]}</a>
    <a class="hide-sm" href="#faq">{t['nav'][2]}</a>
    <a href="{t['other'].replace('.html','') if t['other']!='index.html' else './'}" lang="{'hi' if lang=='en' else 'en'}">{t['otherlabel']}</a>
    <a class="btn small solid" href="#get">{t['get']}</a>
  </nav>
</div></header>
<main>
<section class="hero"><div class="wrap">
  <div>
    <p class="eyebrow">{t['eyebrow']}</p>
    <h1>{t['h1']}</h1>
    <p class="lede">{t['lede']}</p>
    {ctas}
    <ul class="facts">{''.join(f'<li>{f}</li>' for f in t['facts'])}</ul>
  </div>
  <div class="phones">{phone(0,'p1',True)}{phone(2,'p2',True)}</div>
</div></section>
<div class="ticker" aria-hidden="true"><div class="track">{ticker}{ticker}</div></div>

<section class="feature" id="features"><div class="wrap">
  <div class="copy reveal"><span class="num">{t['s1n']}</span><h2>{t['s1h']}</h2><p>{t['s1p']}</p><ul class="chips">{chips}</ul></div>
  <div class="shot reveal">{phone(6)}</div>
</div></section>

<section class="feature flip"><div class="wrap">
  <div class="copy reveal"><span class="num">{t['s2n']}</span><h2>{t['s2h']}</h2><p>{t['s2p']}</p><ul class="levels">{levels}</ul></div>
  <div class="shot reveal">{phone(2)}</div>
</div></section>

<section class="feature"><div class="wrap">
  <div class="copy reveal"><span class="num">{t['s3n']}</span><h2>{t['s3h']}</h2><p>{t['s3p']}</p></div>
  <div class="shot reveal">{phone(3)}{phone(5)}</div>
</div></section>

<section class="private" id="private"><div class="wrap reveal">
  <span class="num">{t['s4n']}</span><h2>{t['s4h']}</h2><p>{t['s4p']}</p>
  <div class="grid">{priv}</div>
</div></section>

<section class="gallery"><div class="wrap"><h2 class="reveal">{t['galh']}</h2></div>
  <div class="strip">{gal}</div>
</section>

<section class="faq" id="faq"><div class="wrap">
  <h2>{t['faqh']}</h2>{faq}
</div></section>

<section class="closer" id="get"><div class="wrap">
  <h2>{t['closeh']}</h2><p>{t['closep']}</p>{ctas}
</div></section>
</main>
<footer class="site"><div class="wrap">
  <span>{t['foot']}</span>
  <nav><a href="{t['privacy']}">{t['fpriv']}</a><a href="{t['terms']}">{t['fterms']}</a><a href="{REPO}">{t['fsrc']}</a><a href="{REPO}/issues">{t['fhelp']}</a></nav>
</div></footer>
<script>
(() => {{
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {{ els.forEach(e => e.classList.add('in')); return; }}
  const io = new IntersectionObserver(es => es.forEach(e => {{ if (e.isIntersecting) {{ e.target.classList.add('in'); io.unobserve(e.target); }} }}), {{ rootMargin: '0px 0px -10% 0px' }});
  els.forEach(e => io.observe(e));
}})();
</script>
</body>
</html>
'''
    open(f'{OUT}/{t["file"]}','w').write(page)
print('ok')
