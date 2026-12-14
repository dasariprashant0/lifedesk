/* Lifedesk concept: timeline. Scroll is time.
   Native scroll only. GSAP ScrollTrigger scrubs a single "now" value; if GSAP
   is missing, a plain scroll listener drives the same render functions. */
(() => {
  const doc = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- time ---------- */
  const DAY = 864e5;
  const K = 0.5;                    // log-scale knee: the first day is wide, the year compresses
  const SPAN = 365;
  const LN = Math.log(1 + SPAN / K);
  const P = (t) => Math.log(1 + Math.max(0, t) / K) / LN;   // days -> 0..1
  const T = (p) => K * (Math.exp(p * LN) - 1);              // 0..1 -> days
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  const base = new Date(); base.setHours(8, 0, 0, 0);       // the journey starts today, 08:00
  const at = (t) => new Date(base.getTime() + t * DAY);
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MOL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const pad = (n) => String(n).padStart(2, '0');
  const hm = (d0) => { const d = new Date(Math.round(d0.getTime() / 6e4) * 6e4); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const calDays = (d) => Math.round((midnight(d) - midnight(base)) / DAY);
  const short = (d) => `${WD[d.getDay()]} ${d.getDate()} ${MO[d.getMonth()]}${d.getFullYear() !== base.getFullYear() ? ' ' + d.getFullYear() : ''}`;
  const long = (d) => `${WD[d.getDay()]} ${d.getDate()} ${MO[d.getMonth()]} ${d.getFullYear()}`;
  const dayWord = (d) => {
    const n = calDays(d);
    return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : short(d);
  };

  // Fill every date label from the real calendar.
  $$('[data-at]').forEach((el) => {
    const d = at(parseFloat(el.dataset.at));
    const f = el.dataset.f;
    el.textContent = f === 'dt' ? `${dayWord(d)}, ${hm(d)}` : f === 'long' ? long(d) : dayWord(d);
  });
  $$('[data-today]').forEach((el) => {
    el.textContent = `Today is ${WDL[base.getDay()]} ${base.getDate()} ${MOL[base.getMonth()]}`;
  });

  const items = $$('.item').map((el) => ({
    el,
    t: parseFloat(el.dataset.t),
    level: el.dataset.level,
    title: $('h3', el).textContent,
    count: $('.count', el),
    stamps: $$('.stamps li', el),
    stampList: $('.stamps', el),
    ticked: $('.ticked', el),
    state: '',
  }));
  const LEVEL_NUM = { quiet: 1, notify: 2, nag: 3, ring: 4 };

  // Month boundaries inside the next year, as day offsets from base.
  const months = [];
  for (let i = 1; i <= 12; i++) {
    const d = new Date(base.getFullYear(), base.getMonth() + i, 1);
    const t = (d - base) / DAY;
    if (t > 0 && t <= SPAN) months.push({ t, d });
  }
  const monLabel = (d) => d.getMonth() === 0 ? `${MO[0]} ’${String(d.getFullYear()).slice(2)}` : MO[d.getMonth()];

  /* ---------- hero: the year strip (linear, a wall planner) ---------- */
  const strip = $('#yearStrip');
  if (strip) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', `0 0 ${SPAN} 112`);
    svg.setAttribute('preserveAspectRatio', 'none');
    let path = '';
    for (let i = 0; i <= SPAN; i++) {
      const d = at(i);
      const h = d.getDate() === 1 ? 112 : d.getDay() === 1 ? 14 : 7;
      path += `M${i} 0V${h}`;
    }
    const pth = document.createElementNS(ns, 'path');
    pth.setAttribute('d', path);
    pth.setAttribute('stroke', 'currentColor');
    pth.setAttribute('vector-effect', 'non-scaling-stroke');
    pth.setAttribute('stroke-width', '1');
    svg.appendChild(pth);
    svg.style.color = 'var(--fg-3)';
    strip.appendChild(svg);
    const today = document.createElement('span');
    today.className = 'ys-today';
    strip.appendChild(today);
    months.forEach(({ t, d }) => {
      const s = document.createElement('span');
      s.className = 'ys-mon';
      s.style.left = `${(t / SPAN) * 100}%`;
      s.textContent = MO[d.getMonth()];
      if (d.getMonth() === 0) { const y = document.createElement('small'); y.textContent = ` ’${String(d.getFullYear()).slice(2)}`; s.appendChild(y); }
      strip.appendChild(s);
    });
    const pins = items.map((it) => {
      const s = document.createElement('span');
      s.className = `ys-pin l${LEVEL_NUM[it.level]}`;
      s.style.left = `calc(${(it.t / SPAN) * 100}% ${it.t > 300 ? '- 6px' : '+ 4px'})`;
      strip.appendChild(s);
      return s;
    });
    const flag = document.createElement('span');
    flag.className = 'ys-flag';
    flag.style.left = 'calc(100% - 8px)';
    flag.textContent = '06:00 Alarm';
    const fsm = document.createElement('small');
    fsm.textContent = short(at(SPAN - 2 / 24));
    flag.appendChild(fsm);
    strip.appendChild(flag);
    // Booking: each item drops onto its day, in date order. Shows the list being filled in.
    if (!reduce && pins.length) {
      pins.forEach((pin, i) => pin.animate(
        [{ transform: 'translateY(-48px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 360, delay: 300 + i * 90, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }
      ));
      flag.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 300 + pins.length * 90, fill: 'backwards' });
    }
  }

  /* ---------- journey: the ruler ---------- */
  const ruler = $('#ruler');
  if (ruler) {
    const frag = document.createDocumentFragment();
    const spine = document.createElement('span');
    spine.className = 'spine';
    frag.appendChild(spine);
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('viewBox', '0 0 100 1000');
    // hours on the first day, days for six weeks, weeks after that
    let d = '';
    const tick = (t, len) => { d += `M${100 - len} ${(P(t) * 1000).toFixed(3)}H100`; };
    for (let h = 1; h < 24; h++) tick(h / 24, 4);
    for (let i = 1; i <= 42; i++) tick(i - 8 / 24, at(i).getDay() === 1 ? 18 : 10);
    for (let i = 43; i <= SPAN; i++) if (at(i).getDay() === 1) tick(i - 8 / 24, 10);
    months.forEach(({ t }) => tick(t, 32));
    const pth = document.createElementNS(ns, 'path');
    pth.setAttribute('d', d);
    pth.setAttribute('stroke', 'currentColor');
    pth.setAttribute('vector-effect', 'non-scaling-stroke');
    svg.appendChild(pth);
    frag.appendChild(svg);
    const label = (t, text, cls) => {
      const s = document.createElement('span');
      s.className = `rl ${cls}`;
      s.style.top = `${P(t) * 100}%`;
      s.textContent = text;
      frag.appendChild(s);
    };
    // hour labels across the first day, then a label for every day for six weeks
    [10, 12, 14, 16, 18, 20, 22].forEach((h) => label((h - 8) / 24, `${pad(h)}:00`, 'rl-hr'));
    const monthDays = new Set(months.map(({ t }) => Math.round(t + 8 / 24)));
    for (let i = 2; i <= 42; i++) {
      if (monthDays.has(i)) continue;
      const dd = at(i);
      const wk = dd.getDay() === 1;
      if (i > 21 && !wk) continue;
      label(i - 8 / 24, `${WD[dd.getDay()]} ${dd.getDate()}`, wk ? 'rl-day rl-wk' : 'rl-day');
    }
    months.forEach(({ t, d: md }) => label(t, monLabel(md), 'rl-mon'));
    [[0, 'Now'], [1 - 8 / 24, '+1 day'], [7, '+1 wk'], [14, '+2 wk'], [30, '+1 mo'], [91, '+3 mo'], [182, '+6 mo'], [SPAN, '+1 yr']]
      .forEach(([t, s]) => label(t, s, 'rl-rel'));
    ruler.appendChild(frag);
  }
  items.forEach((it) => { it.el.style.top = `${P(it.t) * 100}%`; });

  /* ---------- journey: render a moment ---------- */
  const ro = { d: $('#roD'), m: $('#roM'), w: $('#roW'), y: $('#roY'), t: $('#roT'), rel: $('#roRel'), bar: $('#roBar') };
  const elapsed = $('#elapsed');
  const roNext = $('#roNext');
  let lastKey = '';
  const set = (el, v) => { if (el && el.textContent !== v) el.textContent = v; };

  function untilText(dt) {
    if (dt < 1 / 24) return `in ${Math.max(1, Math.ceil(dt * 1440))} min`;
    if (dt < 1) return `in ${Math.ceil(dt * 24)} h`;
    const n = Math.ceil(dt);
    return n === 1 ? 'in 1 day' : `in ${n} days`;
  }

  function renderJourney(p) {
    p = clamp(p);
    const t = T(p);
    const now = at(t);
    const key = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}-${t < 2.5 ? Math.floor(t * 144) : ''}`;
    if (key !== lastKey) {
      lastKey = key;
      set(ro.d, pad(now.getDate()));
      set(ro.m, MO[now.getMonth()]);
      set(ro.w, WDL[now.getDay()]);
      set(ro.y, String(now.getFullYear()));
      const rounded = new Date(Math.floor(now.getTime() / 6e5) * 6e5);
      set(ro.t, t < 2.5 ? hm(rounded) : '');
      const n = calDays(now);
      set(ro.rel, n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `+${n} days`);
      if (ro.bar) ro.bar.style.width = `${(n / SPAN) * 100}%`;
    }
    if (roNext) {
      const nx = items.find((it) => it.t > t);
      const txt = nx ? `Next: ${nx.title}, ${untilText(nx.t - t)}` : '';
      if (roNext.dataset.v !== txt) {
        roNext.dataset.v = txt;
        roNext.textContent = '';
        if (nx) { roNext.append('Next: '); const b = document.createElement('b'); b.textContent = nx.title; roNext.append(b, `, ${untilText(nx.t - t)}`); }
      }
    }
    if (elapsed) elapsed.style.height = `${p * 100}%`;

    for (const it of items) {
      const pi = P(it.t);
      const fired = t >= it.t;
      const a = fired ? 1 : clamp(1 - (pi - p) / 0.07);
      it.el.style.setProperty('--a', a.toFixed(3));
      it.el.classList.toggle('is-near', a > 0 && !fired);
      it.el.classList.toggle('is-fired', fired);

      let label;
      if (!fired) label = a > 0 ? untilText(it.t - t) : '';
      else if (it.level === 'quiet') label = 'On the list';
      else if (it.level === 'notify') label = 'Notified';
      else if (it.level === 'ring') label = 'Ringing';
      else label = 'Nagging';

      if (it.stamps.length) {
        // one stamp per half hour since it fell due, until it's ticked
        const since = fired ? t - it.t : -1;
        const n = since < 0 ? 0 : Math.min(it.stamps.length, Math.floor(since / (1 / 48)) + 1);
        it.stamps.forEach((s, i) => s.classList.toggle('on', i < n));
        const done = since > (it.stamps.length * 30 - 19) / 1440;
        if (it.ticked) it.ticked.classList.toggle('on', done);
        if (it.stampList) it.stampList.classList.toggle('done', done);
        if (done) label = 'Done';
      }
      set(it.count, label);
    }
  }

  /* ---------- finale: the alarm takes the whole screen ---------- */
  const finale = $('.finale');
  const fill = $('#finFill');
  function renderFinale() {
    if (!finale || !fill || reduce) return;
    const vh = innerHeight;
    const line = vh * 0.4;
    const top = finale.getBoundingClientRect().top;        // finale top in viewport
    const q = clamp((line - top) / (vh * 0.9));            // 0 when it reaches now, 1 when it fills
    const e = 1 - Math.pow(1 - q, 3);
    const vTop = line - e * line;
    const vBot = line + 2 + e * (vh - line);
    const innerTop = Math.max(top, 0);
    const it = Math.max(0, vTop - innerTop);
    const ib = Math.max(0, innerTop + vh - vBot);
    fill.style.clipPath = q <= 0 ? 'inset(100% 0 0 0)' : `inset(${it}px 0 ${ib}px 0)`;
  }

  /* ---------- quick add ---------- */
  function nextDate(month, day, hour = 8) {
    for (let y = base.getFullYear(); ; y++) {
      const d = new Date(y, month, day, hour);
      if (d >= midnight(base)) return d;
    }
  }
  function nextMonthly(day) {
    let d = new Date(base.getFullYear(), base.getMonth(), day, 8);
    if (d < midnight(base)) d = new Date(base.getFullYear(), base.getMonth() + 1, day, 8);
    return d;
  }
  const nineToday = new Date(base); nineToday.setHours(9, 0, 0, 0);
  const vit = new Date() > nineToday ? new Date(nineToday.getTime() + DAY) : nineToday;
  const tomorrow7 = new Date(base.getTime() + DAY); tomorrow7.setHours(7, 0, 0, 0);
  const EX = [
    { what: 'Electricity bill', d: nextMonthly(5), rep: 'Every month' },
    { what: 'Alarm', d: tomorrow7, rep: 'Once', time: true },
    { what: 'Car insurance', d: nextDate(2, 14), rep: 'Every year' },
    { what: 'Birthday · Maya', d: nextDate(11, 8), rep: 'Every year' },
    { what: 'Medicine · Vitamin D', d: vit, rep: 'Every day', time: true },
  ];
  const typed = $('#typed');
  const fWhat = $('#fWhat'), fWhen = $('#fWhen'), fRep = $('#fRep');
  const pin = $('#miniPin');
  const mini = $('#miniRule');
  if (mini) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 1000 22');
    svg.setAttribute('preserveAspectRatio', 'none');
    let d = '';
    for (let i = 0; i <= SPAN; i++) {
      const x = (P(i) * 1000).toFixed(2);
      const h = i === 0 ? 22 : at(i).getDate() === 1 ? 14 : 6;
      if (i < 60 || at(i).getDate() === 1) d += `M${x} 22V${22 - h}`;
    }
    const pth = document.createElementNS(ns, 'path');
    pth.setAttribute('d', d);
    pth.setAttribute('stroke', 'currentColor');
    pth.setAttribute('vector-effect', 'non-scaling-stroke');
    svg.appendChild(pth);
    mini.appendChild(svg);
    [[0, 'Today'], [7, '1 wk'], [30, '1 mo'], [91, '3 mo'], [SPAN, '1 yr']].forEach(([t, s]) => {
      const l = document.createElement('span');
      l.style.left = `${P(t) * 100}%`;
      l.textContent = s;
      mini.appendChild(l);
    });
  }
  const whenText = (ex) => {
    const w = dayWord(ex.d);
    return ex.time ? `${w}, ${hm(ex.d)}` : w;
  };
  let typing = 0;
  function showExample(i, animate) {
    const ex = EX[i];
    const btns = $$('.ex');
    btns.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    const text = btns[i].textContent;
    const fields = [[fWhat, ex.what], [fWhen, whenText(ex)], [fRep, ex.rep]];
    const place = () => {
      fields.forEach(([el, v], k) => {
        el.textContent = v;
        if (animate) setTimeout(() => el.classList.remove('pending'), k * 90);
        else el.classList.remove('pending');
      });
      if (pin) {
        pin.style.left = `${P((ex.d - base) / DAY) * 100}%`;
        if (animate) { pin.classList.remove('drop'); void pin.offsetWidth; pin.classList.add('drop'); }
      }
    };
    clearInterval(typing);
    if (!animate) { typed.textContent = text; place(); return; }
    fields.forEach(([el]) => el.classList.add('pending'));
    let n = 0;
    typed.textContent = '';
    typing = setInterval(() => {
      n++;
      typed.textContent = text.slice(0, n);
      if (n >= text.length) { clearInterval(typing); setTimeout(place, 160); }
    }, 34);
  }
  $$('.ex').forEach((b, i) => b.addEventListener('click', () => showExample(i, !reduce)));
  showExample(0, false);
  let typedOnce = false;
  const parser = $('.parser');
  if (parser && 'IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting) && !typedOnce) { typedOnce = true; showExample(0, true); io.disconnect(); }
    }, { threshold: 0.5 });
    io.observe(parser);
  }

  /* ---------- money: the month is counted day by day ---------- */
  const month = $('.month');
  const OFF = [9, 22], ADV = 14, PAYDAY = 31;
  const days = [];
  if (month) {
    for (let i = 1; i <= PAYDAY; i++) {
      const li = document.createElement('li');
      li.className = `day ${OFF.includes(i) ? 'off' : i === ADV ? 'adv worked' : 'worked'}`;
      li.textContent = i;
      if (OFF.includes(i)) li.setAttribute('aria-label', `${i}: day off`);
      if (i === ADV) li.setAttribute('aria-label', `${i}: advance of 500.00`);
      month.appendChild(li);
      days.push(li);
    }
  }
  const rowOff = $('.row-off'), rowAdv = $('.row-adv'), payTot = $('#payTot');
  const money = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function renderMoney(p) {
    const upto = Math.round(clamp(p) * PAYDAY);
    days.forEach((d, i) => d.classList.toggle('lit', i < upto));
    const offs = OFF.filter((d) => d <= upto).length;
    const adv = upto >= ADV;
    if (rowOff) rowOff.classList.toggle('pending', offs === 0);
    if (rowAdv) rowAdv.classList.toggle('pending', !adv);
    if (payTot) payTot.textContent = money(3100 - offs * 100 - (adv ? 500 : 0));
  }

  /* ---------- loudness bars climb, quiet to ring ---------- */
  const bars = $$('.lv .bar');
  function renderBars(p) {
    bars.forEach((b, i) => {
      const k = clamp(p * 4 - i);
      b.style.transform = `scaleY(${(0.04 + 0.96 * k).toFixed(3)})`;
    });
  }

  /* ---------- drive everything from native scroll ---------- */
  const track = $('#track');
  const ledger = $('#ledger');
  const scale = $('.scale');

  const progressOf = (el, startFrac, endFrac) => {
    // 0 when el top reaches startFrac of the viewport, 1 when el bottom reaches endFrac
    const r = el.getBoundingClientRect();
    const vh = innerHeight;
    const start = r.top - vh * startFrac;
    const total = r.height + vh * (startFrac - endFrac);
    return clamp(-start / total);
  };

  renderJourney(0);
  const hasGsap = window.gsap && window.ScrollTrigger;
  if (hasGsap) {
    gsap.registerPlugin(ScrollTrigger);
    const smooth = reduce ? true : 0.35;
    const j = { p: 0 };
    gsap.to(j, {
      p: 1, ease: 'none', onUpdate: () => renderJourney(j.p),
      scrollTrigger: { trigger: track, start: 'top 40%', end: 'bottom 40%', scrub: smooth },
    });
    ScrollTrigger.create({
      trigger: finale, start: 'top bottom', end: 'bottom top',
      onUpdate: renderFinale, onRefresh: renderFinale,
    });
    if (ledger && !reduce) {
      const m = { p: 0 };
      gsap.to(m, {
        p: 1, ease: 'none', onUpdate: () => renderMoney(m.p),
        scrollTrigger: { trigger: ledger, start: 'top 80%', end: 'bottom 45%', scrub: 0.3 },
      });
    }
    if (scale && !reduce) {
      const s = { p: 0 };
      gsap.to(s, {
        p: 1, ease: 'none', onUpdate: () => renderBars(s.p),
        scrollTrigger: { trigger: scale, start: 'top 85%', end: 'bottom 55%', scrub: 0.3 },
      });
    }
  } else {
    let ticking = false;
    const frame = () => {
      ticking = false;
      if (track) {
        const r = track.getBoundingClientRect();
        renderJourney((innerHeight * 0.4 - r.top) / r.height);
      }
      renderFinale();
      if (ledger && !reduce) renderMoney(progressOf(ledger, 0.8, 0.45));
      if (scale && !reduce) renderBars(progressOf(scale, 0.85, 0.55));
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
    addEventListener('resize', frame);
    frame();
  }
  if (reduce) { renderMoney(1); renderBars(1); }
  renderFinale();
  doc.classList.add('ready');
})();
