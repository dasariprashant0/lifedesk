/* Lifedesk landing. GSAP + ScrollTrigger only for the sort; everything else is plain JS.
   Every motion explains the product: days counting down, paper filed into the list,
   a line struck off and the sum worked out, a sentence read into a form, a reminder ringing. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const DAY = 864e5;
  const LOC = document.documentElement.lang === 'hi' ? 'hi-IN' : 'en-GB';

  /* ---------- today ---------- */
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dl = $('[data-today]');
  if (dl)
    dl.textContent = today.toLocaleDateString(LOC, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  /* ---------- money format ---------- */
  const fmt = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  /* ---------- odometer: digits roll like a counter in a ticket machine ---------- */
  function odo(el, str, from) {
    const cur = el._odo;
    if (reduce) {
      el.textContent = str;
      return;
    }
    if (!cur || cur.length !== str.length) {
      const src = from && from.length === str.length ? from : str;
      let html = '<span class="sr">' + str + '</span><span class="odo" aria-hidden="true">';
      let j = 0;
      for (let k = 0; k < str.length; k++) {
        if (/\d/.test(str[k])) {
          const c = /\d/.test(src[k]) ? src[k] : 0;
          html += '<span class="dg"><span class="st" style="--v:' + c + ';--j:' + j++ + '">';
          for (let d = 0; d < 10; d++) html += '<span>' + d + '</span>';
          html += '</span></span>';
        } else html += '<span class="ch">' + str[k] + '</span>';
      }
      el.innerHTML = html + '</span>';
      el._odo = src;
      return;
    }
    const strips = $$('.st', el);
    let i = 0;
    for (let k = 0; k < str.length; k++) {
      if (/\d/.test(str[k])) strips[i++].style.setProperty('--v', str[k]);
    }
    $('.sr', el).textContent = str;
    el._odo = str;
  }

  /* ---------- page setting: reveal on entry ---------- */
  const onSet = new Map();
  const io =
    'IntersectionObserver' in window && !reduce
      ? new IntersectionObserver(
          (es) => {
            es.forEach((e) => {
              if (e.isIntersecting) set(e.target);
            });
          },
          { rootMargin: '0px 0px -12% 0px', threshold: 0.15 },
        )
      : null;
  const pending = new Set();
  function set(el) {
    if (!pending.delete(el)) return;
    el.classList.add('is-set');
    if (io) io.unobserve(el);
    const fn = onSet.get(el);
    if (fn) fn();
  }
  function watch(el, fn) {
    if (fn) onSet.set(el, fn);
    if (pending.has(el) || el.classList.contains('is-set')) return;
    pending.add(el);
    if (io) io.observe(el);
    else set(el);
  }
  // the last lines of the page never reach the trigger line, so set whatever is on screen at the bottom
  if (io)
    addEventListener(
      'scroll',
      () => {
        if (innerHeight + scrollY < document.documentElement.scrollHeight - 8) return;
        pending.forEach((el) => {
          if (el.getBoundingClientRect().top < innerHeight) set(el);
        });
      },
      { passive: true },
    );

  /* ---------- hero board: days until each item ---------- */
  const board = $('.board');
  const rows = $$('.brow', board);
  function daysTo(code) {
    let t;
    if (code[0] === 'm') {
      // day of month, monthly
      const d = +code.slice(1);
      t = new Date(today.getFullYear(), today.getMonth(), d);
      if (t < today) t = new Date(today.getFullYear(), today.getMonth() + 1, d);
    } else {
      const [m, d] = code.split('-').map(Number);
      t = new Date(today.getFullYear(), m - 1, d);
      if (t < today) t = new Date(today.getFullYear() + 1, m - 1, d);
    }
    return Math.round((t - today) / DAY);
  }
  const pad = (n) => String(n).padStart(3, '0');
  rows.forEach((r) => {
    const el = $('.days', r);
    r._d = daysTo(el.dataset.due);
    el.textContent = pad(r._d);
  });
  rows
    .sort((a, b) => a._d - b._d)
    .forEach((r, i) => {
      r.style.setProperty('--i', i);
      r.parentNode.appendChild(r);
    });
  // sit at 000 until the board is set, then count up to each date
  if (!reduce) rows.forEach((r) => odo($('.days', r), '000'));
  watch(board, () => rows.forEach((r) => odo($('.days', r), pad(r._d))));

  /* ---------- 01 ledger: settle a row, the total is worked out ---------- */
  const ledger = $('#ledger');
  const lrows = $$('.lrow[data-kind]', ledger);
  const dueEl = $('#due'),
    owedEl = $('#owed');
  let touched = false;
  function totals() {
    let due = 0,
      owed = 0;
    lrows.forEach((r) => {
      if (r.classList.contains('settled') || r.classList.contains('unfiled')) return;
      const a = parseFloat(r.dataset.amt) || 0;
      if (r.dataset.kind === 'due') due += a;
      else if (r.dataset.kind === 'owed') owed += a;
    });
    odo(dueEl, fmt(due));
    odo(owedEl, fmt(owed));
  }
  function settle(r, on) {
    const b = $('.settle', r);
    if (!b._label) b._label = b.textContent;
    r.classList.toggle('settled', on);
    b.textContent = on ? ledger.dataset.undo : b._label;
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    totals();
  }
  lrows.forEach((r) => {
    const b = $('.settle', r);
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      touched = true;
      settle(r, !r.classList.contains('settled'));
    });
  });
  odo(dueEl, dueEl.textContent.trim());
  odo(owedEl, owedEl.textContent.trim());
  // once the list is complete, one line is struck off to show how
  let demoed = false;
  function demo(delay) {
    if (reduce || demoed) return;
    demoed = true;
    setTimeout(() => {
      if (!touched) settle(lrows[0], true);
    }, delay);
  }

  /* ---------- 01 the sort: paper lifts off the desk and files itself into its line ---------- */
  const sorted = (function sortStage() {
    if (reduce || !window.gsap || !window.ScrollTrigger) return false;
    gsap.registerPlugin(ScrollTrigger);
    const stage = $('#stage'),
      desk = $('#desk'),
      note = $('.desk__note', desk);
    const objs = $$('.obj', desk);
    const cDesk = $('#c-desk'),
      cList = $('#c-list');
    stage.classList.add('is-pinnable');

    const off = (el) => {
      let x = 0,
        y = 0,
        e = el;
      while (e && e !== stage) {
        x += e.offsetLeft;
        y += e.offsetTop;
        e = e.offsetParent;
      }
      return { x, y };
    };
    const order = [3, 2, 0, 6, 1, 4, 7, 5]; // as they lie on the desk, top left first
    const STEP = 0.8,
      FLY = 1.1;
    const pairs = order.map((k) => {
      const row = $('.lrow[data-for="' + k + '"]', ledger);
      return {
        obj: objs.find((o) => +o.dataset.k === k),
        row,
        slot: $('.slot', row),
        svg: $('.slot svg', row),
      };
    });
    const total = pairs.length;
    // the line is written in from the left; the ruled line under it is always there, like a ledger page
    const CLIP = (x) => 'polygon(-3% 0%, ' + x + '% 0%, ' + x + '% 96%, 100% 96%, 100% 100%, -3% 100%)';
    pairs.forEach((p) => p.row.classList.add('unfiled'));
    gsap.set(
      pairs.map((p) => p.row),
      { clipPath: CLIP(0) },
    );
    gsap.set(
      pairs.map((p) => p.svg),
      { autoAlpha: 0 },
    );
    objs.forEach((o) => {
      const r = parseFloat(getComputedStyle(o).getPropertyValue('--r')) || 0;
      o.style.transform = 'none';
      gsap.set(o, { rotation: r });
    });
    cDesk.textContent = total;
    cList.textContent = 0;
    totals();

    function geo(p) {
      const a = off(p.obj),
        b = off(p.slot);
      const ow = p.obj.offsetWidth,
        oh = p.obj.offsetHeight,
        sw = p.slot.offsetWidth,
        sh = p.slot.offsetHeight;
      return {
        x: b.x + sw / 2 - (a.x + ow / 2),
        y: b.y + sh / 2 - (a.y + oh / 2),
        s: Math.min(sw / ow, sh / oh) * 0.96,
      };
    }
    const mastH = () => ($('.mast') || {}).offsetHeight || 0;
    let filed = -1;
    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: {
        trigger: stage,
        start: () => 'top ' + mastH(),
        end: () => '+=' + Math.round(window.innerHeight * 2.4),
        pin: true,
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate(self) {
          const t = self.progress * tl.duration();
          let n = 0;
          pairs.forEach((p, i) => {
            const on = t >= i * STEP + FLY - 0.1;
            p.row.classList.toggle('unfiled', !on);
            if (on) n++;
          });
          if (n !== filed) {
            filed = n;
            cList.textContent = n;
            cDesk.textContent = total - n;
            totals();
          }
        },
        onLeave: () => demo(500),
      },
    });
    pairs.forEach((p, i) => {
      const at = i * STEP;
      tl.to(p.obj, { scale: 1.08, rotation: 0, zIndex: 10, duration: 0.25, ease: 'power1.out' }, at);
      tl.to(
        p.obj,
        { x: () => geo(p).x, y: () => geo(p).y, scale: () => geo(p).s, duration: FLY - 0.25 },
        at + 0.25,
      );
      tl.to(p.row, { clipPath: CLIP(100), duration: 0.5, ease: 'power2.out' }, at + FLY - 0.1);
      tl.fromTo(
        p.row,
        { backgroundColor: 'rgba(255,69,0,0.18)' },
        { backgroundColor: 'rgba(255,69,0,0)', duration: 0.7, ease: 'none', immediateRender: false },
        at + FLY - 0.1,
      );
    });
    tl.to(note, { opacity: 1, duration: 0.5 }, '>-0.2');
    tl.to({}, { duration: 0.5 });
    addEventListener('load', () => ScrollTrigger.refresh());
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
    return true;
  })();
  if (!sorted) watch(ledger, () => demo(1700));

  /* ---------- 02 quick add: a sentence becomes a form ---------- */
  const EX = JSON.parse($('#quick-data').textContent);
  const qa = $('.qa'),
    line = $('.qa__text', qa),
    fields = $$('dd', qa),
    pbtn = $$('.phrases button');
  let run = 0,
    cur = 0,
    cycle = null,
    userPicked = false;
  const wait = (ms) => new Promise((res) => setTimeout(res, ms));
  function spans(ex) {
    return ex.s
      .map((p) => (typeof p === 'string' ? p.replace(/ /g, ' ') : '<span class="tk">' + p[0] + '</span>'))
      .join('');
  }
  async function show(i) {
    const my = ++run;
    cur = i;
    pbtn.forEach((b, k) => b.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
    const ex = EX[i],
      text = ex.s.map((p) => (typeof p === 'string' ? p : p[0])).join('');
    if (reduce) {
      line.innerHTML = spans(ex);
      $$('.tk', line).forEach((t) => t.classList.add('on'));
      fields.forEach((d, k) => (d.textContent = ex.f[k]));
      return;
    }
    fields.forEach((d) => (d.innerHTML = '<span style="opacity:.25">&#8212;</span>'));
    line.textContent = '';
    for (let c = 1; c <= text.length; c++) {
      if (my !== run) return;
      line.textContent = text.slice(0, c);
      await wait(c === 1 ? 120 : 38 + Math.random() * 40);
    }
    await wait(260);
    if (my !== run) return;
    line.innerHTML = spans(ex);
    const tks = $$('.tk', line);
    for (let k = 0; k < tks.length; k++) {
      if (my !== run) return;
      tks[k].classList.add('on');
      const kind = ex.s.filter((p) => typeof p !== 'string')[k][1];
      const fi = kind === 'w' ? 0 : kind === 't' ? 1 : 2;
      fields[fi].innerHTML = '<span class="fill-in">' + ex.f[fi] + '</span>';
      await wait(280);
    }
    // anything not taken from a word is inferred
    fields.forEach((d, k) => {
      if (d.textContent === '—') d.innerHTML = '<span class="fill-in">' + ex.f[k] + '</span>';
    });
  }
  pbtn.forEach((b, k) =>
    b.addEventListener('click', () => {
      userPicked = true;
      clearInterval(cycle);
      show(k);
    }),
  );
  watch(qa, () => {
    show(0);
    if (!reduce)
      cycle = setInterval(() => {
        if (!userPicked && document.visibilityState === 'visible') show((cur + 1) % EX.length);
      }, 6500);
  });

  /* ---------- 04 money: days off come out of the pay ---------- */
  const cal = $('#cal');
  const salary = +cal.dataset.salary,
    adv = +cal.dataset.advance,
    days = +cal.dataset.days;
  const offEl = $('#off'),
    cutEl = $('#cut'),
    netEl = $('#net'),
    envEl = $('#env-amt');
  function pay() {
    const off = $$('button[aria-pressed="true"]', cal).length;
    const cut = Math.round((salary / days) * off * 100) / 100;
    offEl.textContent = off;
    odo(cutEl, fmt(cut));
    odo(netEl, fmt(salary - cut - adv));
    if (envEl) envEl.textContent = fmt(salary - cut - adv);
  }
  $$('button', cal).forEach((b) =>
    b.addEventListener('click', () => {
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      pay();
    }),
  );
  odo(cutEl, cutEl.textContent.trim());
  odo(netEl, netEl.textContent.trim());

  /* ---------- 03 the clock rings only while the Ring row is on screen ---------- */
  const vol = $('.vol');
  if (vol && 'IntersectionObserver' in window && !reduce) {
    new IntersectionObserver((es) => es.forEach((e) => vol.classList.toggle('is-live', e.isIntersecting)), {
      threshold: 0.25,
    }).observe($('.v4', vol));
  }

  /* ---------- the rest just sets on entry ---------- */
  /* ---------- reveal layer: printed text, written rows, paper set down, numbers rolled ---------- */
  const ROWS = '.perm, .notes, .phrases, .qa__form, .calc, .links, .kicker';
  const PRINT = '.sec .body, .sec .h3, .board__foot, .closer__cta .small, .foot > *';
  const done = (el, ms) => setTimeout(() => el.classList.add('is-done'), ms);
  $$(ROWS).forEach((c) => {
    const kids = Array.from(c.children);
    kids.forEach((k, i) => k.style.setProperty('--i', i));
    watch(c, () => done(c, 150 + kids.length * 70 + 900));
  });
  $$(PRINT).forEach((el) => {
    const sib = Array.from(el.parentNode.children).filter((k) => k.matches(PRINT));
    el.style.setProperty('--i', sib.indexOf(el));
    watch(el, () => done(el, 1500 + sib.indexOf(el) * 80));
  });
  $$('.fig, .plate').forEach((el) => watch(el));
  const calEl = $('.cal');
  if (calEl) {
    Array.from($('.cal__grid', calEl).children).forEach((k, i) =>
      k.style.setProperty('--d', (i % 7) + Math.floor(i / 7)),
    );
    watch(calEl, () => done(calEl, 1600));
  }
  const cta = $('.closer__cta');
  if (cta) watch(cta, () => done(cta, 1400));
  // section numbers roll up from 00 when their section is set
  $$('.sec__hd').forEach((hd) => {
    const n = $('.num span', hd);
    if (!n || reduce) return;
    const v = n.textContent.trim();
    odo(n, v.replace(/\d/g, '0'));
    onSet.set(hd, () => setTimeout(() => odo(n, v), 200));
  });

  $$('[data-set], .sec__hd').forEach((el) => {
    if (el !== board) watch(el);
  });
})();
