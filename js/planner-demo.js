// Інтерактивне демо таблиці «Bijou · Wedding Planner» у стилі сайту.
// Курсор сам клікає: перемикає аркуші, обирає RSVP у списку, ставить галочки в чеклісті,
// а «Головна» показує, як змінилися підсумки. Працює лише коли блок видно на екрані.
(function () {
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function num(n) { return Math.round(n).toLocaleString('uk-UA').replace(/\s/g, ' '); }

  var GUESTS = [['Іваненко Олена та Петро', 'Наречена', 2, 'Так'], ['Коваль Андрій з родиною', 'Наречена', 4, 'Очікуємо'],
                ['Бондар Марія', 'Наречений', 1, 'Очікуємо'], ['Шевчук Ірина та Дмитро', 'Наречений', 2, 'Так'], ['Мельник Олег', 'Наречена', 1, 'Очікуємо']];
  var TASKS = [['Забронювати локацію', '03.03.2027', true], ['Обрати фотографа', '05.03.2027', false], ['Підібрати сукню та костюм', '04.02.2027', false],
               ['Скласти список гостей', '06.03.2027', false], ['Замовити запрошення Bijou', '02.09.2027', false]];
  // що робить курсор за одне коло
  var SCRIPT = [['tab', 'guests'], ['rsvp', 1, 'Так'], ['rsvp', 2, 'Ні'], ['rsvp', 4, 'Так'],
                ['tab', 'check'], ['check', 1], ['check', 2], ['check', 3], ['tab', 'home']];
  var CHIP = { 'Так': 'yes', 'Очікуємо': 'wait', 'Ні': 'no' };

  function init(root) {
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var visible = false;
    root.setAttribute('aria-hidden', 'true');
    root.textContent = '';

    var state;
    function fresh() { state = { rsvp: GUESTS.map(function (g) { return g[3]; }), done: TASKS.map(function (t) { return t[2]; }) }; }
    function totals() {
      var conf = 0, ppl = 0, wait = 0, no = 0;
      GUESTS.forEach(function (g, i) { var r = state.rsvp[i]; if (r === 'Так') { conf++; ppl += g[2]; } else if (r === 'Ні') no++; else wait++; });
      var d = state.done.filter(Boolean).length;
      return { inv: GUESTS.length, conf: conf, ppl: ppl, wait: wait, no: no, tables: Math.ceil(ppl / 10), pct: Math.round(d / TASKS.length * 100) };
    }

    // каркас
    var head = el('div', 'pd__head', 'WEDDING PLANNER');
    var couple = el('div', 'pd__couple', 'Пара: Олена та Петро');
    var body = el('div', 'pd__body');
    var tabs = el('div', 'pd__tabs'), tabEl = {};
    [['home', 'Головна'], ['guests', 'Гості'], ['check', 'Чекліст']].forEach(function (t) { var b = el('span', 'pd__tab', t[1]); tabs.append(b); tabEl[t[0]] = b; });
    var cursor = el('div', 'pd__cursor');
    cursor.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 2l15 10.5-6.6 1.2 3.9 7.4-2.8 1.4-3.8-7.5L4 19.4z" fill="#2f2e2d" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    root.append(head, couple, body, tabs, cursor);

    var views = {}, refs = {};
    function row(label, key) { var r = el('div', 'pd__row'), v = el('b', 'pd__val'); r.append(el('span', null, label), v); refs[key] = v; return r; }
    function sec(title, rows) { var s = el('div', 'pd__sec'); s.append(el('div', 'pd__cap', title)); rows.forEach(function (r) { s.append(r); }); return s; }

    // Головна
    var home = el('div', 'pd__view pd__grid');
    home.append(
      sec('ВІДЛІК', [row('Днів до весілля', 'days'), row('Дата весілля', 'date')]),
      sec('ГОСТІ', [row('Запрошено', 'inv'), row('Осіб підтвердили', 'ppl'), row('Відмовили', 'no'), row('Столів потрібно', 'tables')]),
      sec('БЮДЖЕТ', [row('Заплановано', 'plan'), row('Оплачено', 'paid'), row('Лишилось оплатити', 'left')]),
      sec('ЧЕКЛІСТ', [row('Виконано', 'pct'), row('Прострочено', 'late'), row('Найближчий дедлайн', 'next')])
    );
    views.home = home;

    // Гості
    var guests = el('div', 'pd__view');
    var gk = el('div', 'pd__kpis');
    [['Підтвердили', 'g_conf'], ['Очікуємо', 'g_wait'], ['Відмовили', 'g_no'], ['Осіб', 'g_ppl']].forEach(function (k) {
      var b = el('div', 'pd__kpi'), v = el('b'); b.append(v, el('span', null, k[0])); gk.append(b); refs[k[1]] = v;
    });
    var gt = el('div', 'pd__table');
    var gh = el('div', 'pd__tr pd__th'); ["Гість / сім'я", 'Сторона', 'Осіб', 'RSVP'].forEach(function (t, i) { gh.append(el('span', i === 1 ? 'pd__hm' : null, t)); }); gt.append(gh);
    var rsvpCells = [];
    GUESTS.forEach(function (g) {
      var tr = el('div', 'pd__tr'), cell = el('span', 'pd__rsvp');
      tr.append(el('span', null, g[0]), el('span', 'pd__hm', g[1]), el('span', 'pd__num', String(g[2])), cell);
      gt.append(tr); rsvpCells.push(cell);
    });
    var menu = el('div', 'pd__menu');
    ['Так', 'Очікуємо', 'Ні'].forEach(function (o) { var m = el('span', 'pd__opt'); m.append(el('i', 'pd__chip pd__chip--' + CHIP[o], o)); menu.append(m); });
    guests.append(gk, gt, menu);
    views.guests = guests;

    // Чекліст
    var check = el('div', 'pd__view');
    var ck = el('div', 'pd__progress'), pctLab = el('b'), barFill = el('i'), bar = el('div', 'pd__bar');
    bar.append(barFill); ck.append(el('span', null, 'Виконано'), pctLab, bar);
    var ct = el('div', 'pd__table'), boxes = [], taskRows = [];
    var ch = el('div', 'pd__tr pd__th pd__tr--c'); ['', 'Задача', 'Дедлайн'].forEach(function (t) { ch.append(el('span', null, t)); }); ct.append(ch);
    TASKS.forEach(function (t) {
      var tr = el('div', 'pd__tr pd__tr--c'), bx = el('span', 'pd__box'), c1 = el('span');
      c1.append(bx); tr.append(c1, el('span', 'pd__task', t[0]), el('span', 'pd__num', t[1]));
      ct.append(tr); boxes.push(bx); taskRows.push(tr);
    });
    check.append(ck, ct);
    views.check = check;
    Object.keys(views).forEach(function (k) { body.append(views[k]); });

    var last = {};
    function render(pop) {
      var t = totals();
      var v = { days: '381', date: '31.12.2027', inv: t.inv, ppl: t.ppl, no: t.no, tables: t.tables, plan: num(485000) + ' ₴', paid: num(212500) + ' ₴', left: num(272500) + ' ₴',
                pct: t.pct + '%', late: '0', next: '04.02.2027', g_conf: t.conf, g_wait: t.wait, g_no: t.no, g_ppl: t.ppl };
      Object.keys(v).forEach(function (k) {
        var s = String(v[k]);
        if (refs[k].textContent !== s) {
          refs[k].textContent = s;
          if (pop && last[k] != null) { var r = refs[k]; r.classList.remove('pd--pop'); void r.offsetWidth; r.classList.add('pd--pop'); }
        }
        last[k] = s;
      });
      rsvpCells.forEach(function (c, i) { c.textContent = ''; c.append(el('i', 'pd__chip pd__chip--' + CHIP[state.rsvp[i]], state.rsvp[i])); });
      boxes.forEach(function (b, i) { b.classList.toggle('on', state.done[i]); taskRows[i].classList.toggle('done', state.done[i]); });
      pctLab.textContent = t.pct + '%'; barFill.style.width = t.pct + '%';
    }
    function show(name) {
      Object.keys(views).forEach(function (k) { views[k].classList.toggle('is-on', k === name); tabEl[k].classList.toggle('is-on', k === name); });
    }

    function sleep(ms) {
      if (ms <= 0 || reduce) return Promise.resolve();
      return new Promise(function (res) {
        var left = ms, lastT = performance.now();
        (function tick() {
          if (!root.isConnected) return;
          var now = performance.now(); if (visible) left -= now - lastT; lastT = now;
          if (left <= 0) res(); else setTimeout(tick, Math.min(left, 100));
        })();
      });
    }
    var cx = 0, cy = 0;
    async function moveTo(target) {
      var r = target.getBoundingClientRect(), o = root.getBoundingClientRect();
      cx = r.left - o.left + Math.min(r.width * 0.5, 40); cy = r.top - o.top + r.height * 0.55;
      cursor.style.transform = 'translate(' + cx + 'px,' + cy + 'px)';
      await sleep(700);
    }
    async function click() {
      cursor.classList.add('is-down');
      var ring = el('span', 'pd__ring'); ring.style.left = cx + 'px'; ring.style.top = cy + 'px'; root.append(ring);
      setTimeout(function () { ring.remove(); }, 700);
      await sleep(160); cursor.classList.remove('is-down'); await sleep(200);
    }
    async function step(a) {
      if (a[0] === 'tab') {
        await moveTo(tabEl[a[1]]); await click(); show(a[1]); render(a[1] === 'home'); await sleep(a[1] === 'home' ? 600 : 500);
      } else if (a[0] === 'rsvp') {
        var cell = rsvpCells[a[1]];
        await moveTo(cell); await click();
        var cr = cell.getBoundingClientRect(), gr = guests.getBoundingClientRect();
        menu.style.left = (cr.left - gr.left) + 'px'; menu.style.top = (cr.bottom - gr.top + 2) + 'px';
        menu.classList.add('is-open'); await sleep(350);
        var opt = menu.children[['Так', 'Очікуємо', 'Ні'].indexOf(a[2])];
        await moveTo(opt); opt.classList.add('is-hl'); await click();
        menu.classList.remove('is-open'); opt.classList.remove('is-hl');
        state.rsvp[a[1]] = a[2]; render(true); await sleep(450);
      } else if (a[0] === 'check') {
        await moveTo(boxes[a[1]]); await click();
        state.done[a[1]] = true; render(true); await sleep(350);
      }
    }

    fresh(); render(false); show('home');
    if (reduce) { cursor.style.display = 'none'; return; }
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.3 }).observe(root);
    requestAnimationFrame(function () { cursor.style.transform = 'translate(' + (root.clientWidth * 0.6) + 'px,' + (root.clientHeight * 0.45) + 'px)'; });
    (async function loop() {
      for (;;) {
        await sleep(1800);
        for (var i = 0; i < SCRIPT.length; i++) await step(SCRIPT[i]);
        await sleep(3800);
        body.classList.add('is-fade'); await sleep(400);
        fresh(); last = {}; render(false); show('home');
        body.classList.remove('is-fade');
      }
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
