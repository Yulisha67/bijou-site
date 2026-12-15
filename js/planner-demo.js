// Анімація таблиці Wedding planner: курсор заповнює аркуші «Гості» і «Бюджет»,
// підсумки вгорі перераховуються самі. Працює лише коли блок видно на екрані.
(function () {
  var T = {
    uk: {
      file: 'Bijou · Wedding Planner', tabs: ['Головна', 'Гості', 'Бюджет', 'Чекліст'],
      g: { k: ['Запрошено', 'Підтвердили', 'Осіб підтверджено'], h: ['№', 'Гість / сім’я', 'Сторона', 'RSVP', 'Осіб'],
        rows: [['Іваненко Олена та Петро', 'Наречена', 'yes', 2], ['Бондар Марія', 'Наречений', 'yes', 1],
               ['Коваль Андрій з родиною', 'Наречена', 'wait', 4], ['Шевчук Ірина та Дмитро', 'Наречений', 'yes', 2]],
        rsvp: { yes: 'Так', wait: 'Очікуємо', no: 'Ні' }, note: 'Підтверджені особи й столи рахуються самі' },
      b: { k: ['Заплановано', 'Сплачено', 'Лишилось'], h: ['Стаття', 'Валюта', 'Сума', 'Сума ₴'],
        rows: [['Фотограф', 'USD', 800, 0.5], ['Ресторан', 'UAH', 180000, 0.3], ['Сукня', 'UAH', 42000, 1], ['Декор', 'USD', 1200, 0]],
        note: 'Гривня рахується сама за курсом з «Налаштувань»' },
      c: { k: ['Днів до весілля', 'Виконано', 'Прострочено'], h: ['', 'Задача', 'Дедлайн'],
        rows: [['Обрати дату і локацію', '−12 міс'], ['Забронювати фотографа', '−10 міс'], ['Розіслати запрошення Bijou', '−3 міс'], ['Зібрати RSVP гостей', '−6 тиж'], ['Скласти розсадку', '−2 тиж']],
        note: 'Дедлайни рахуються від дати весілля' },
      cur: ' ₴', loc: 'uk-UA'
    },
    en: {
      file: 'Bijou · Wedding Planner', tabs: ['Home', 'Guests', 'Budget', 'Checklist'],
      g: { k: ['Invited', 'Confirmed', 'People confirmed'], h: ['#', 'Guest / family', 'Side', 'RSVP', 'People'],
        rows: [['Olena & Petro Ivanenko', 'Bride', 'yes', 2], ['Maria Bondar', 'Groom', 'yes', 1],
               ['Andrii Koval & family', 'Bride', 'wait', 4], ['Iryna & Dmytro Shevchuk', 'Groom', 'yes', 2]],
        rsvp: { yes: 'Yes', wait: 'Pending', no: 'No' }, note: 'Confirmed people and tables are counted for you' },
      b: { k: ['Planned', 'Paid', 'Left to pay'], h: ['Item', 'Currency', 'Amount', 'Amount ₴'],
        rows: [['Photographer', 'USD', 800, 0.5], ['Venue', 'UAH', 180000, 0.3], ['Dress', 'UAH', 42000, 1], ['Decor', 'USD', 1200, 0]],
        note: 'UAH is converted automatically at the rate from Settings' },
      c: { k: ['Days to go', 'Done', 'Overdue'], h: ['', 'Task', 'Deadline'],
        rows: [['Pick the date and venue', '−12 mo'], ['Book the photographer', '−10 mo'], ['Send Bijou invitations', '−3 mo'], ['Collect guest RSVPs', '−6 wk'], ['Plan the seating', '−2 wk']],
        note: 'Deadlines are counted from your wedding date' },
      cur: ' ₴', loc: 'en-US'
    }
  };
  var RATE = 41.5;

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  function init(root) {
    var L = T[root.getAttribute('data-lang')] || T.uk;
    var fmt = function (n) { return Math.round(n).toLocaleString(L.loc).replace(/,/g, ' ') + L.cur; };
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var visible = false, waiters = [];

    root.setAttribute('aria-hidden', 'true');
    var bar = el('div', 'pdemo__bar');
    var tabs = el('div', 'pdemo__tabs');
    var tabEls = L.tabs.map(function (t) { var x = el('span', 'pdemo__tab', t); tabs.append(x); return x; });
    bar.append(el('span', 'pdemo__title', L.file), tabs);
    var body = el('div', 'pdemo__body');
    root.append(bar, body);

    function sleep(ms) {
      if (ms <= 0) return Promise.resolve();
      return new Promise(function (res) {
        var left = ms, last = performance.now();
        (function tick() {
          if (!root.isConnected) return;
          var now = performance.now();
          if (visible) left -= now - last;
          last = now;
          if (left <= 0) res(); else setTimeout(tick, Math.min(left, 120));
        })();
      });
    }
    function setTab(i) { tabEls.forEach(function (t, j) { t.classList.toggle('is-on', i === j); }); }
    function kpis(labels) {
      var w = el('div', 'pdemo__kpi'), vals = [];
      labels.forEach(function (l) { var k = el('div', 'pdemo__k'), b = el('b', null, '0'); k.append(b, el('span', null, l)); w.append(k); vals.push(b); });
      return { w: w, set: function (i, v) { if (vals[i].textContent !== String(v)) { vals[i].textContent = v; vals[i].classList.add('bump'); setTimeout(function () { vals[i].classList.remove('bump'); }, 250); } } };
    }
    function table(heads, widths, hideIdx, n, cls) {
      var t = el('table', cls), cg = el('colgroup'), hr = el('tr'), rows = [];
      heads.forEach(function (h, i) { var c = el('col'); c.style.width = widths[i]; if (i === hideIdx) c.className = 'hide-m'; cg.append(c); var th = el('th', i === hideIdx ? 'hide-m' : null, h); hr.append(th); });
      var th = el('thead'); th.append(hr); t.append(cg, th);
      var tb = el('tbody');
      for (var r = 0; r < n; r++) { var tr = el('tr'), cells = []; heads.forEach(function (_, i) { var td = el('td', i === hideIdx ? 'hide-m' : null); tr.append(td); cells.push(td); }); tb.append(tr); rows.push(cells); }
      t.append(tb); return { t: t, rows: rows };
    }
    async function type(td, text) {
      td.classList.add('act');
      if (reduce) { td.textContent = text; }
      else for (var i = 1; i <= text.length; i++) { td.textContent = text.slice(0, i); await sleep(45 + Math.random() * 45); }
      await sleep(reduce ? 0 : 260);
      td.classList.remove('act'); td.classList.add('in');
    }
    function chip(kind, label) { var c = el('span', 'pdemo__chip pdemo__chip--' + kind, label); return c; }
    function flash(td) { td.classList.remove('flash'); void td.offsetWidth; td.classList.add('flash'); }

    async function guests() {
      setTab(1); body.textContent = '';
      var k = kpis(L.g.k), tb = table(L.g.h, ['9%', '43%', '20%', '16%', '12%'], 2, 5, 'pdemo__g'), note = el('div', 'pdemo__note', '');
      body.append(k.w, tb.t, note);
      var inv = 0, conf = 0, ppl = 0;
      tb.rows.forEach(function (r, i) { r[0].textContent = i + 1; });
      for (var i = 0; i < L.g.rows.length; i++) {
        var d = L.g.rows[i], r = tb.rows[i];
        await type(r[1], d[0]); k.set(0, ++inv);
        await type(r[2], d[1]);
        r[3].classList.add('act'); await sleep(reduce ? 0 : 450);
        r[3].textContent = ''; r[3].append(chip(d[2], L.g.rsvp[d[2]])); r[3].classList.remove('act');
        await type(r[4], String(d[3]));
        if (d[2] === 'yes') { k.set(1, ++conf); ppl += d[3]; k.set(2, ppl); }
        if (i === 1) note.textContent = L.g.note;
        await sleep(reduce ? 0 : 300);
      }
    }
    async function budget() {
      setTab(2); body.textContent = '';
      var k = kpis(L.b.k), prog = el('div', 'pdemo__prog'), pi = el('i'); prog.append(pi);
      var tb = table(L.b.h, ['36%', '18%', '20%', '26%'], 1, 5, 'pdemo__bt'), note = el('div', 'pdemo__note', '');
      body.append(k.w, prog, tb.t, note);
      var plan = 0, paid = 0;
      for (var i = 0; i < L.b.rows.length; i++) {
        var d = L.b.rows[i], r = tb.rows[i];
        await type(r[0], d[0]);
        await type(r[1], d[1]);
        await type(r[2], d[2].toLocaleString(L.loc).replace(/,/g, ' '));
        var uah = d[1] === 'USD' ? d[2] * RATE : d[2];
        r[3].textContent = fmt(uah); flash(r[3]);
        plan += uah; paid += uah * d[3];
        k.set(0, fmt(plan)); k.set(1, fmt(paid)); k.set(2, fmt(plan - paid));
        pi.style.width = Math.round(paid / plan * 100) + '%';
        if (i === 0) note.textContent = L.b.note;
        await sleep(reduce ? 0 : 400);
      }
    }

    async function checklist() {
      setTab(3); body.textContent = '';
      var k = kpis(L.c.k), prog = el('div', 'pdemo__prog'), pi = el('i'); prog.append(pi);
      var tb = table(L.c.h, ['10%', '62%', '28%'], -1, 5, 'pdemo__ct'), note = el('div', 'pdemo__note', '');
      body.append(k.w, prog, tb.t, note);
      L.c.rows.forEach(function (d, i) { tb.rows[i][1].textContent = d[0]; tb.rows[i][2].textContent = d[1]; tb.rows[i][0].append(el('span', 'pdemo__box')); });
      k.set(1, '0 / ' + L.c.rows.length); k.set(2, '0');
      var days = 381;
      for (var n = 0; n < 12; n++) { days -= 3; k.set(0, String(days)); await sleep(reduce ? 0 : 70); }
      note.textContent = L.c.note;
      for (var i = 0; i < 4; i++) {
        var r = tb.rows[i];
        r[0].classList.add('act-row'); await sleep(reduce ? 0 : 420);
        r[0].classList.remove('act-row'); r[0].firstChild.classList.add('on'); r[1].classList.add('done');
        k.set(1, (i + 1) + ' / ' + L.c.rows.length);
        pi.style.width = Math.round((i + 1) / L.c.rows.length * 100) + '%';
        await sleep(reduce ? 0 : 380);
      }
    }

    if (reduce) { guests(); return; }
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.2 }).observe(root);
    (async function loop() {
      for (;;) { await guests(); await sleep(2600); await budget(); await sleep(2600); await checklist(); await sleep(3000); }
    })();
  }

  function reveal() {
    var cards = document.querySelectorAll('.pl');
    if (!('IntersectionObserver' in window) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('pl--in'); io.unobserve(e.target); } }); }, { threshold: 0.15 });
    cards.forEach(function (c) { c.classList.add('pl--pre'); io.observe(c); });
  }
  function start() { reveal(); document.querySelectorAll('.pdemo').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
