// Progressive enhancement for the landing page: the HTML already shows a finished state.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const money = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // 1. Today ledger: settle a row, strike it through, recount what's still due.
  const ledger = $('#today');
  if (ledger) {
    const recount = () => {
      let due = 0,
        owed = 0;
      for (const r of $$('.row', ledger)) {
        if (r.classList.contains('done')) continue;
        const a = Number(r.dataset.amt || 0);
        if (r.dataset.kind === 'due') due += a;
        if (r.dataset.kind === 'owed') owed += a;
      }
      $('#due').textContent = money(due);
      $('#owed').textContent = money(owed);
    };
    ledger.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const row = b.closest('.row');
      if (row.classList.contains('done')) return;
      row.classList.add('done');
      b.textContent = b.dataset.doneLabel;
      b.setAttribute('aria-disabled', 'true');
      recount();
    });
  }

  // 2. Quick add: type a phrase, then show what the app makes of it.
  const demo = $('#quick');
  if (demo) {
    const out = $('.typed span', demo),
      parsed = $('.parsed', demo);
    const data = JSON.parse($('#quick-data').textContent);
    let timer;
    const show = (i) => {
      clearInterval(timer);
      $$('.phrases button', demo).forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
      const { say, rows } = data[i];
      const fill = () => {
        parsed.replaceChildren(
          ...rows.map(([k, v]) => {
            const d = document.createElement('div'),
              t = document.createElement('dt'),
              dd = document.createElement('dd');
            t.textContent = k;
            dd.textContent = v;
            d.append(t, dd);
            return d;
          }),
        );
        parsed.hidden = false;
      };
      if (reduce) {
        out.textContent = say;
        fill();
        return;
      }
      parsed.hidden = true;
      let n = 0;
      out.textContent = '';
      timer = setInterval(() => {
        out.textContent = say.slice(0, ++n);
        if (n >= say.length) {
          clearInterval(timer);
          setTimeout(fill, 180);
        }
      }, 30);
    };
    $$('.phrases button', demo).forEach((b, i) => b.addEventListener('click', () => show(i)));
  }

  // 3. Attendance: tap a day to mark a leave; the salary recomputes.
  const month = $('#month');
  if (month) {
    const base = Number(month.dataset.salary),
      adv = Number(month.dataset.advance),
      days = Number(month.dataset.days);
    const recount = () => {
      const off = $$('button[aria-pressed="false"]', month).length;
      const cut = Math.round((base * off * 100) / days) / 100;
      $('#leaves').textContent = off;
      $('#cut').textContent = '−' + money(cut);
      $('#net').textContent = money(base - cut - adv);
    };
    month.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      recount();
    });
  }
})();
