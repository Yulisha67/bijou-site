// Копія таблиці «Bijou · Wedding Planner» (Google Sheets) з анімацією заповнення.
// Розміри колонок, рядків, кольори і тексти взято з оригінальної таблиці.
// Анімація йде лише коли блок видно на екрані.
(function () {
  var WINE = '#5c0e25', INK = '#48212d', BLUE = '#bacad7', CREAM = '#eae4df', MUTED = '#896e77', GREY = '#796a6f';
  var RATE = 44.9;
  var TABS = ['Головна', 'Налаштування', 'Бюджет', 'Чекліст', 'Гості', 'Розсадка', 'Бар', 'День весілля', 'Контакти підрядників'];
  var LETTERS = 'ABCDEFGHIJKLMNOP';

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function money(n) { return Math.round(n).toLocaleString('uk-UA').replace(/\s/g, ' ') + ' ₴'; }

  // Аркуші: ширини колонок і висоти рядків як у таблиці
  var SHEETS = {
    'Головна': { cols: [24, 240, 180, 75, 250, 170], rows: [8, 57, 45, 31, 28, 26, 26, 26, 26, 28, 26, 26, 26, 26, 28, 26, 26] },
    'Гості': { cols: [45, 36, 230, 130, 167, 130, 130, 130], rows: [8, 51, 48, 43, 40, 40, 22, 22, 22, 22, 22, 22] },
    'Бюджет': { cols: [35, 34, 110, 221, 108, 99, 94, 110, 109, 106, 128], rows: [8, 57, 28, 25, 20, 20, 20, 20, 20, 20, 30, 12, 44, 24, 24, 24, 24, 24, 24] },
    'Чекліст': { cols: [47, 30, 336, 110, 100, 133, 110, 119, 121], rows: [8, 45, 31, 37, 20, 36, 43, 24, 24, 24, 24, 24, 24] }
  };

  function init(root) {
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var visible = false;
    root.setAttribute('aria-hidden', 'true');
    root.textContent = '';

    // Верх: назва файлу, поле адреси і рядок формул
    var top = el('div', 'gs__top');
    top.append(el('span', 'gs__file', 'Bijou · Wedding Planner'));
    var fbar = el('div', 'gs__fbar'), nameBox = el('span', 'gs__name', 'A1'), fx = el('span', 'gs__fx', 'fx'), ftext = el('span', 'gs__ftext', '');
    fbar.append(nameBox, fx, ftext);
    var view = el('div', 'gs__view'), scaler = el('div', 'gs__scale');
    view.append(scaler);
    var tabsBar = el('div', 'gs__tabs'), tabEls = {};
    TABS.forEach(function (t) { var x = el('span', 'gs__tab', t); tabsBar.append(x); tabEls[t] = x; });
    root.append(top, fbar, view, tabsBar);

    var grid, cells, cur, scale = 1, panX = 0;
    // на вузькому екрані «камера» їде за активною клітинкою, як прокрутка в Sheets
    function pan(d) {
      var w = view.clientWidth, full = grid.offsetWidth * scale;
      if (full <= w + 1) return;
      var left = d.offsetLeft * scale, right = left + d.offsetWidth * scale, x = panX;
      if (left < x + 8 || right > x + w - 8) x = left - w * 0.25;
      x = Math.max(0, Math.min(x, full - w));
      if (x !== panX) { panX = x; scaler.style.transform = 'translateX(' + (-panX) + 'px) scale(' + scale + ')'; }
    }
    function fit() {
      if (!grid) return;
      var natural = grid.offsetWidth, w = view.clientWidth;
      var s = Math.min(1, Math.max(w / natural, 0.62));
      scale = s; panX = Math.min(panX, Math.max(0, natural * s - w));
      scaler.style.transform = 'translateX(' + (-panX) + 'px) scale(' + s + ')';
      var maxH = Math.max.apply(null, Object.keys(SHEETS).map(function (k) { return SHEETS[k].rows.reduce(function (a, b) { return a + b; }, 20); }));
      view.style.height = Math.ceil(maxH * s) + 'px';
    }
    window.addEventListener('resize', fit);

    function sheet(name) {
      cur = SHEETS[name]; cells = {}; panX = 0;
      Object.keys(tabEls).forEach(function (t) { tabEls[t].classList.toggle('is-on', t === name); });
      tabsBar.scrollLeft = Math.max(0, tabEls[name].offsetLeft - 24);
      grid = el('div', 'gs__grid');
      grid.style.gridTemplateColumns = '40px ' + cur.cols.map(function (w) { return w + 'px'; }).join(' ');
      grid.style.gridTemplateRows = '20px ' + cur.rows.map(function (h) { return h + 'px'; }).join(' ');
      var corner = el('div', 'gs__h gs__corner'); corner.style.gridArea = '1/1'; grid.append(corner);
      cur.cols.forEach(function (_, i) { var h = el('div', 'gs__h', LETTERS[i]); h.style.gridArea = '1/' + (i + 2); grid.append(h); });
      cur.rows.forEach(function (_, i) { var h = el('div', 'gs__h gs__rn', String(i + 1)); h.style.gridArea = (i + 2) + '/1'; grid.append(h); });
      scaler.textContent = ''; scaler.append(grid);
      nameBox.textContent = 'A1'; ftext.textContent = '';
      requestAnimationFrame(fit);
    }
    // c: клітинка (рядок і колонка від 1, як у таблиці), span: скільки колонок займає
    function c(r, col, text, st, span) {
      var d = el('div', 'gs__c', text == null ? '' : text);
      d.style.gridArea = (r + 1) + '/' + (col + 1) + '/span 1/span ' + (span || 1);
      if (st) d.setAttribute('style', d.getAttribute('style') + ';' + st);
      grid.append(d); cells[r + ',' + col] = d; return d;
    }
    function get(r, col) { return cells[r + ',' + col] || c(r, col, ''); }
    function set(r, col, v) { var d = get(r, col); if (d.textContent !== String(v)) { d.textContent = v; flash(d); } }
    function flash(d) { d.classList.remove('gs--flash'); void d.offsetWidth; d.classList.add('gs--flash'); }

    function sleep(ms) {
      if (ms <= 0 || reduce) return Promise.resolve();
      return new Promise(function (res) {
        var left = ms, last = performance.now();
        (function tick() {
          if (!root.isConnected) return;
          var now = performance.now(); if (visible) left -= now - last; last = now;
          if (left <= 0) res(); else setTimeout(tick, Math.min(left, 120));
        })();
      });
    }
    async function type(r, col, text, st) {
      var d = get(r, col);
      if (st) d.setAttribute('style', d.getAttribute('style') + ';' + st);
      nameBox.textContent = LETTERS[col - 1] + r;
      pan(d); d.classList.add('gs--act');
      for (var i = 1; i <= text.length; i++) { d.textContent = text.slice(0, i); ftext.textContent = d.textContent; await sleep(40 + Math.random() * 40); }
      await sleep(220);
      d.classList.remove('gs--act');
    }
    async function pick(r, col, html) {
      var d = get(r, col); nameBox.textContent = LETTERS[col - 1] + r; pan(d); d.classList.add('gs--act');
      await sleep(380); d.textContent = ''; d.append(html); ftext.textContent = html.textContent;
      await sleep(220); d.classList.remove('gs--act');
    }
    function chip(text, bg, fg) { var s = el('span', 'gs__chip', text); s.style.background = bg; s.style.color = fg; return s; }

    // стилі клітинок з оригіналу
    var S = {
      lab: 'color:' + WINE + ';font-size:11px',
      val: 'color:' + WINE + ';font-size:11px;font-weight:700;justify-content:flex-end',
      sec: 'background:' + BLUE + ';color:#fff;font-size:11px;font-weight:700;padding-left:14px',
      title: 'color:#47212c;font-size:22px',
      hint: 'color:' + GREY + ';font-size:10px',
      th: 'background:' + WINE + ';color:#fff;font-size:10px;font-weight:700;white-space:normal;line-height:1.15',
      thb: 'background:' + BLUE + ';color:#fff;font-size:10px;font-weight:700;white-space:normal;line-height:1.15',
      td: 'color:' + INK + ';font-size:10px',
      tdr: 'color:' + INK + ';font-size:10px;justify-content:flex-end'
    };

    var data = { inv: 0, conf: 0, refused: 0, wait: 0, ppl: 0, plan: 0, paid: 0, done: 0 };

    function home() {
      sheet('Головна');
      c(2, 2, 'WEDDING PLANNER', 'background:' + WINE + ';color:#fff;font-size:22px;justify-content:center;letter-spacing:.04em', 5);
      c(3, 2, 'Пара: Олена та Петро', 'background:' + CREAM + ';color:#47212c;font-size:11px;font-style:italic;justify-content:center;border-bottom:1px solid #c9bfc2', 5);
      [[5, 'ВІДЛІК', 'ГОСТІ'], [10, 'БЮДЖЕТ', 'ЧЕКЛІСТ'], [15, 'БАР', 'ТРАНСФЕР']].forEach(function (x) { c(x[0], 2, x[1], S.sec, 2); c(x[0], 5, x[2], S.sec, 2); });
      c(6, 2, 'Днів до весілля', S.lab); c(6, 3, '381', S.val);
      c(7, 2, 'Дата весілля', S.lab); c(7, 3, '31.12.2027', S.val);
      c(6, 5, 'Запрошено', S.lab); c(6, 6, String(data.inv), S.val);
      c(7, 5, 'Осіб підтвердили', S.lab); c(7, 6, String(data.ppl), S.val);
      c(8, 5, 'Відмовили', S.lab); c(8, 6, String(data.refused), S.val);
      c(9, 5, 'Столів потрібно', S.lab); c(9, 6, String(Math.ceil(data.ppl / 10)), S.val);
      c(11, 2, 'Заплановано', S.lab); c(11, 3, money(data.plan), S.val);
      c(12, 2, 'Оплачено', S.lab); c(12, 3, money(data.paid), S.val);
      c(13, 2, 'Лишилось оплатити', S.lab); c(13, 3, money(data.plan - data.paid), S.val);
      c(11, 5, 'Виконано', S.lab); c(11, 6, Math.round(data.done / 29 * 100) + '%', S.val);
      c(12, 5, 'Прострочено', S.lab); c(12, 6, '0', S.val);
      c(13, 5, 'Найближчий дедлайн', S.lab); c(13, 6, '04.02.2027', S.val);
      c(16, 2, 'Пляшок купити (з запасом)', S.lab); c(16, 3, '', S.val);
      c(17, 2, 'Вартість алкоголю', S.lab); c(17, 3, '', S.val);
      c(16, 5, 'Туди', S.lab); c(16, 6, '0', S.val);
      c(17, 5, 'Назад', S.lab); c(17, 6, '0', S.val);
    }

    async function guests() {
      sheet('Гості');
      c(2, 2, 'Гості', S.title, 2);
      var labels = ['Запрошено', 'Підтвердили', 'Відмовили', 'Очікуємо', 'Осіб підтверджено', 'Столів'];
      labels.forEach(function (l, i) { c(3, 3 + i, '0', 'color:#47212c;font-size:16px;font-weight:700;align-items:flex-end'); c(4, 3 + i, l, 'color:' + MUTED + ';font-size:9px;align-items:flex-start'); });
      ['Приклад: Іваненко Олена та Петро', 'Наречена або Наречений', 'Дата, напр. 01.06.2027', 'Вибір: Очікуємо, Так або Ні', 'Скільки людей у групі, напр. 2', 'Рахується сама з відповіді Так']
        .forEach(function (t, i) { c(5, 3 + i, t, 'color:' + MUTED + ';font-size:8px;font-style:italic;white-space:normal;line-height:1.2'); });
      ['№', "Гість / сім'я", 'Сторона', 'Запрошення надіслано', 'RSVP', 'Осіб у групі', 'Осіб підтверджено'].forEach(function (t, i) { c(6, 2 + i, t, S.thb); });
      for (var r = 7; r <= 12; r++) { c(r, 2, String(r - 6), S.td); c(r, 8, '0', S.tdr); }
      function kpi() {
        set(3, 3, data.inv); set(3, 4, data.conf); set(3, 5, data.refused); set(3, 6, data.wait); set(3, 7, data.ppl); set(3, 8, Math.ceil(data.ppl / 10));
      }
      var list = [['Іваненко Олена та Петро', 'Наречена', '01.06.2027', 'Так', 2], ['Бондар Марія', 'Наречений', '01.06.2027', 'Так', 1],
                  ['Коваль Андрій з родиною', 'Наречена', '03.06.2027', 'Очікуємо', 4], ['Шевчук Ірина та Дмитро', 'Наречений', '03.06.2027', 'Так', 2], ['Мельник Олег', 'Наречена', '05.06.2027', 'Ні', 1]];
      for (var i = 0; i < list.length; i++) {
        var g = list[i], row = 7 + i;
        await type(row, 3, g[0], S.td); data.inv++; kpi();
        await type(row, 4, g[1], S.td);
        await type(row, 5, g[2], S.tdr);
        var col = g[3] === 'Так' ? ['#d9ead3', '#274e13'] : g[3] === 'Ні' ? ['#f4cccc', '#660000'] : ['#fff2cc', '#7f6000'];
        await pick(row, 6, chip(g[3], col[0], col[1]));
        await type(row, 7, String(g[4]), S.tdr);
        if (g[3] === 'Так') { data.conf++; data.ppl += g[4]; set(row, 8, g[4]); } else if (g[3] === 'Ні') data.refused++; else data.wait++;
        kpi(); await sleep(250);
      }
    }

    async function budget() {
      sheet('Бюджет');
      c(2, 2, 'Бюджет', S.title, 3);
      c(3, 2, 'Підсумок за категоріями', S.hint, 3);
      ['', '', 'Категорія', 'Заплановано', 'Сплачено', 'Лишилось'].forEach(function (t, i) { c(4, 2 + i, t, 'background:' + CREAM + ';color:' + INK + ';font-size:9px;font-weight:700'); });
      c(4, 8, 'Частка', 'background:' + BLUE + ';color:#fff;font-size:9px;font-weight:700');
      var cats = ['Підрядники', 'Локація', 'Їжа', 'Образи', 'Додатково', 'Разом'];
      cats.forEach(function (t, i) { c(5 + i, 2, String(i + 1), S.td); c(5 + i, 4, t, S.td); c(5 + i, 5, money(0), S.tdr); c(5 + i, 6, money(0), S.tdr); c(5 + i, 7, money(0), S.tdr); c(5 + i, 8, i === 5 ? '✅ сходиться' : '0%', i === 5 ? S.td : 'background:#b9cad7;color:#fff;font-size:10px;justify-content:flex-end'); });
      c(11, 2, 'Приклад: Організатор, USD, 800. Суму вносьте у валюті, у якій платите. Гривня і залишок рахуються самі.', 'color:' + GREY + ';font-size:9px;font-style:italic', 9);
      ['№', 'Група', 'Стаття / виконавець', 'Валюта', 'Сума (у валюті)', 'Сума ₴', 'Оплачено (у валюті)', 'Оплачено', 'Лишилось', 'Статус'].forEach(function (t, i) { c(13, 2 + i, t, S.th); });
      c(14, 4, '▸ Підрядники', 'color:#47212c;font-size:10px;font-weight:700');
      var items = [['Організатор', 'USD', 800, 400], ['Ведучий', 'UAH', 15000, 15000], ['Ді-джей', 'UAH', 12000, 0], ['Фотограф', 'UAH', 30000, 10000]];
      var planC = 0, paidC = 0;
      for (var i = 0; i < items.length; i++) {
        var it = items[i], row = 15 + i;
        c(row, 2, String(i + 1), S.td); c(row, 3, 'Підрядники', S.td);
        await type(row, 4, it[0], S.td);
        await type(row, 5, it[1], S.td);
        await type(row, 6, it[2].toLocaleString('uk-UA').replace(/\s/g, ' '), S.tdr);
        var k = it[1] === 'USD' ? RATE : 1, uah = it[2] * k, paidUah = it[3] * k;
        set(row, 7, money(uah)); get(row, 7).setAttribute('style', get(row, 7).getAttribute('style') + ';' + S.tdr);
        if (it[3]) await type(row, 8, it[3].toLocaleString('uk-UA').replace(/\s/g, ' '), S.tdr);
        var p = [money(paidUah), money(uah - paidUah)];
        [9, 10].forEach(function (cc, j) { set(row, cc, p[j]); get(row, cc).setAttribute('style', get(row, cc).getAttribute('style') + ';' + S.tdr); });
        var st = paidUah >= uah ? chip('🟢 Сплачено', '#d9ead3', '#274e13') : paidUah > 0 ? chip('🟡 Частково', '#fff2cc', '#7f6000') : chip('🔴 Не сплачено', '#e3dddf', INK);
        var sc = get(row, 11); sc.textContent = ''; sc.append(st); flash(sc);
        planC += uah; paidC += paidUah; data.plan = planC; data.paid = paidC;
        set(5, 5, money(planC)); set(5, 6, money(paidC)); set(5, 7, money(planC - paidC)); set(5, 8, '100%');
        set(10, 5, money(planC)); set(10, 6, money(paidC)); set(10, 7, money(planC - paidC));
        await sleep(250);
      }
    }

    async function checklist() {
      sheet('Чекліст');
      c(2, 2, 'Чекліст', S.title, 2);
      c(3, 2, 'Дедлайн рахується від дати весілля. Статус обирайте зі списку, прапор оновлюється сам.', 'color:' + GREY + ';font-size:10px;font-style:italic', 6);
      [['Задач', '29'], ['Виконано', '0%'], ['Прострочено', '0']].forEach(function (x, i) { c(5, 3 + i, x[0], S.td); c(6, 3 + i, x[1], 'color:#2a141b;font-size:' + (i < 2 ? 14 : 10) + 'px'); });
      ['№', 'Задача', 'Категорія', 'Дедлайн', 'Відповідальна', 'Статус', 'Днів лишилось', 'Прапор'].forEach(function (t, i) { c(7, 2 + i, t, S.th); });
      var tasks = [['Визначити бюджет і затвердити цільову суму', 'Бюджет', '02.03.2027', 77], ['Обрати і забронювати локацію', 'Локація', '03.03.2027', 78],
                   ['Обрати організатора або координатора', 'Підрядники', '04.03.2027', 79], ['Обрати фотографа і відеографа', 'Підрядники', '05.03.2027', 80],
                   ['Обрати ведучого, ді-джея або музиканта', 'Підрядники', '06.03.2027', 81], ['Підібрати весільну сукню та костюм', 'Образи', '04.02.2027', 51]];
      tasks.forEach(function (t, i) { var r = 8 + i; c(r, 2, String(i + 1), S.td); c(r, 3, t[0], S.td); c(r, 4, t[1], S.td); c(r, 5, t[2], S.tdr); c(r, 7, 'Не почато', S.td); c(r, 8, String(t[3]), S.tdr); c(r, 9, '', S.td); });
      set(9 + 5 - 1, 9, '⏳ Скоро');
      var who = ['Олена', 'Петро', 'Олена', 'Олена'];
      for (var i = 0; i < 4; i++) {
        var r = 8 + i;
        await type(r, 6, who[i], S.td);
        await pick(r, 7, chip('Готово', '#d9ead3', '#274e13'));
        set(r, 9, '✅'); data.done++;
        set(6, 4, Math.round(data.done / 29 * 100) + '%');
        await sleep(200);
      }
    }

    async function homeFill() {
      var target = data; data = { inv: 0, conf: 0, refused: 0, wait: 0, ppl: 0, plan: 0, paid: 0, done: 0 };
      home(); data = target;
      await sleep(700);
      var steps = [[6, 6, data.inv], [7, 6, data.ppl], [8, 6, data.refused], [9, 6, Math.ceil(data.ppl / 10)],
                   [11, 3, money(data.plan)], [12, 3, money(data.paid)], [13, 3, money(data.plan - data.paid)], [11, 6, Math.round(data.done / 29 * 100) + '%']];
      for (var i = 0; i < steps.length; i++) { nameBox.textContent = LETTERS[steps[i][1] - 1] + steps[i][0]; pan(get(steps[i][0], steps[i][1])); set(steps[i][0], steps[i][1], steps[i][2]); await sleep(330); }
    }

    if (reduce) { data = { inv: 5, conf: 3, refused: 1, wait: 1, ppl: 5, plan: 92920, paid: 42960, done: 4 }; home(); return; }
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.2 }).observe(root);
    (async function loop() {
      for (;;) {
        data = { inv: 0, conf: 0, refused: 0, wait: 0, ppl: 0, plan: 0, paid: 0, done: 0 };
        home(); await sleep(1800);
        await guests(); await sleep(1800);
        await budget(); await sleep(1800);
        await checklist(); await sleep(1500);
        await homeFill(); await sleep(3500);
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
