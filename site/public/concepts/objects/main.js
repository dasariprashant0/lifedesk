/* Lifedesk concept "objects": every motion explains a product behaviour.
   01 sort: paper on the desk files itself into the list, by date.
   02 quick add: a typed line is read into What / When / Reminds.
   03 loudness: each level does what it says; Ring physically rings.
   04 money: days off and the advance come off the pay, live. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 02 quick add ---------- */
  (function quickAdd() {
    var root = document.getElementById('say');
    if (!root) return;
    var buttons = Array.prototype.slice.call(root.querySelectorAll('.say-picker button'));
    var items = Array.prototype.slice.call(root.querySelectorAll('.say-ex'));
    var current = 0, typingTimer = null, autoTimer = null, auto = true, visible = false;

    function show(i, animate) {
      current = i;
      buttons.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      items.forEach(function (it, j) { it.classList.toggle('is-on', j === i); });
      var it = items[i];
      var typed = it.querySelector('.typed');
      var full = typed.getAttribute('data-full') || typed.textContent;
      typed.setAttribute('data-full', full);
      clearInterval(typingTimer);
      if (!animate || reduce) { typed.textContent = full; it.classList.remove('is-typing'); return; }
      it.classList.add('is-typing');
      typed.textContent = '';
      var n = 0;
      typingTimer = setInterval(function () {
        n++;
        typed.textContent = full.slice(0, n);
        if (n >= full.length) {
          clearInterval(typingTimer);
          setTimeout(function () { it.classList.remove('is-typing'); }, 180);
        }
      }, 42);
    }
    function schedule() {
      clearTimeout(autoTimer);
      if (!auto || reduce || !visible) return;
      autoTimer = setTimeout(function () { show((current + 1) % items.length, true); schedule(); }, 4200);
    }
    buttons.forEach(function (b, i) {
      b.addEventListener('click', function () { auto = false; clearTimeout(autoTimer); show(i, true); });
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var was = visible; visible = e.isIntersecting;
          if (visible && !was && auto) { show(current, true); schedule(); }
          if (!visible) clearTimeout(autoTimer);
        });
      }, { threshold: 0.4 }).observe(root);
    }
    show(0, false);
  })();

  /* ---------- 03 + alarm check: start when seen ---------- */
  (function live() {
    var els = [document.getElementById('levels'), document.getElementById('check')].filter(Boolean);
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('live'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.target.id === 'levels') e.target.classList.toggle('live', e.isIntersecting);
        else if (e.isIntersecting) { e.target.classList.add('live'); io.unobserve(e.target); }
      });
    }, { threshold: 0.35 });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- 04 money: the sum is worked out in front of you ---------- */
  (function money() {
    var pay = document.getElementById('pay');
    var out = document.getElementById('topay');
    if (!pay || !out) return;
    if (reduce || !('IntersectionObserver' in window)) { pay.classList.add('static'); return; }
    var offs = pay.querySelectorAll('.days li.off');
    var deds = pay.querySelectorAll('.sum tr.ded');
    var fmt = function (v) { return v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
    out.textContent = fmt(3100);
    function count(from, to, ms, done) {
      var t0 = performance.now();
      (function step(t) {
        var p = Math.min(1, (t - t0) / ms);
        var e = 1 - Math.pow(1 - p, 3);
        out.textContent = fmt(Math.round((from + (to - from) * e) * 100) / 100);
        if (p < 1) requestAnimationFrame(step); else if (done) done();
      })(t0);
    }
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      setTimeout(function () {
        offs[0].classList.add('punch');
        count(3100, 3000, 450, function () {
          offs[1].classList.add('punch'); deds[0].classList.add('punch');
          count(3000, 2900, 450, function () {
            setTimeout(function () {
              pay.querySelector('.advance').classList.add('punch'); deds[1].classList.add('punch');
              count(2900, 2400, 900);
            }, 300);
          });
        });
      }, 400);
    }, { threshold: 0.45 });
    io.observe(pay);
  })();

  /* ---------- 01 the sort (GSAP + ScrollTrigger) ---------- */
  function sort() {
    if (reduce || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    var stage = document.getElementById('stage');
    var desk = document.getElementById('desk');
    var note = desk.querySelector('.desk-note');
    var objs = Array.prototype.slice.call(desk.querySelectorAll('.obj'));
    var cDesk = document.getElementById('c-desk');
    var cList = document.getElementById('c-list');
    var foot = document.getElementById('sheet-foot');

    function offsetIn(el) {
      var x = 0, y = 0, e = el;
      while (e && e !== stage) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
      return { x: x, y: y };
    }

    // order of filing: as they lie on the desk, top-left first
    var order = [3, 2, 0, 6, 1, 4, 7, 5];
    var STEP = 0.8, FLY = 1.1;
    var pairs = order.map(function (k) {
      var obj = objs.filter(function (o) { return +o.dataset.k === k; })[0];
      var row = document.querySelector('.row[data-for="' + k + '"]');
      return { obj: obj, row: row, slot: row.querySelector('.slot'), rowIn: row.querySelector('.row-in'), slotSvg: row.querySelector('.slot svg') };
    });

    gsap.set(pairs.map(function (p) { return p.rowIn; }), { clipPath: 'inset(0 100% 0 0)' });
    gsap.set(pairs.map(function (p) { return p.slotSvg; }), { autoAlpha: 0 });
    gsap.set(foot, { autoAlpha: 0 });
    objs.forEach(function (o) {
      o.style.transform = 'none';
      gsap.set(o, { rotation: parseFloat(getComputedStyle(o).getPropertyValue('--r')) || 0 });
    });

    function geo(p) {
      var a = offsetIn(p.obj), b = offsetIn(p.slot);
      var ow = p.obj.offsetWidth, oh = p.obj.offsetHeight;
      var sw = p.slot.offsetWidth, sh = p.slot.offsetHeight;
      var s = Math.min(sw / ow, sh / oh) * 0.96;
      return { x: b.x + sw / 2 - (a.x + ow / 2), y: b.y + sh / 2 - (a.y + oh / 2), s: s };
    }

    var mm = gsap.matchMedia();
    mm.add('(min-width: 0px)', function () {
      var tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: function () { return '+=' + Math.round(window.innerHeight * 2.4); },
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: function (self) {
            var t = self.progress * tl.duration();
            var n = 0;
            for (var i = 0; i < pairs.length; i++) if (t >= i * STEP + FLY) n++;
            cList.textContent = n; cDesk.textContent = pairs.length - n;
          }
        }
      });
      pairs.forEach(function (p, i) {
        var at = i * STEP;
        // lift off the desk
        tl.to(p.obj, { scale: 1.08, rotation: 0, zIndex: 10, duration: 0.25, ease: 'power1.out' }, at);
        // travel to its row, shrinking to the row's thumbnail size
        tl.to(p.obj, {
          x: function () { return geo(p).x; },
          y: function () { return geo(p).y; },
          scale: function () { return geo(p).s; },
          duration: FLY - 0.25
        }, at + 0.25);
        // the row unfolds out of the object
        tl.to(p.rowIn, { clipPath: 'inset(0 0% 0 0)', duration: 0.55, ease: 'power2.out' }, at + FLY - 0.1);
        tl.fromTo(p.row, { backgroundColor: 'rgba(255,69,0,0.16)' }, { backgroundColor: 'rgba(255,69,0,0)', duration: 0.6, ease: 'none', immediateRender: false }, at + FLY - 0.1);
      });
      tl.to(foot, { autoAlpha: 1, duration: 0.4 }, '>-0.2');
      tl.to(note, { opacity: 1, duration: 0.5 }, '<');
      tl.to({}, { duration: 0.6 });
      return function () { gsap.set(pairs.map(function (p) { return p.row; }), { clearProps: 'backgroundColor' }); };
    });
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }
  sort();
})();
