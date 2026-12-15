// Аркуш «Головна» з таблиці «Bijou · Wedding Planner» у стилі сайту:
// вписується пара, потім по черзі заповнюються підсумки. Працює лише коли блок видно.
(function () {
  var SECTIONS = [
    ['ВІДЛІК', [['Днів до весілля', 381, 'd'], ['Дата весілля', '31.12.2027', 't']]],
    ['ГОСТІ', [['Запрошено', 48, 'n'], ['Осіб підтвердили', 62, 'n'], ['Відмовили', 3, 'n'], ['Столів потрібно', 7, 'n']]],
    ['БЮДЖЕТ', [['Заплановано', 485000, 'm'], ['Оплачено', 212500, 'm'], ['Лишилось оплатити', 272500, 'm']]],
    ['ЧЕКЛІСТ', [['Виконано', 41, 'p'], ['Прострочено', 0, 'n'], ['Найближчий дедлайн', '04.02.2027', 't']]],
    ['БАР', [['Пляшок купити (з запасом)', 86, 'n'], ['Вартість алкоголю', 38700, 'm']]],
    ['ТРАНСФЕР', [['Туди', 24, 'n'], ['Назад', 20, 'n']]]
  ];
  var COUPLE = 'Олена та Петро';

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function fmt(v, kind) {
    if (kind === 't') return v;
    if (kind === 'd') kind = 'n';
    var n = Math.round(v).toLocaleString('uk-UA').replace(/\s/g, ' ');
    return kind === 'm' ? n + ' ₴' : kind === 'p' ? n + '%' : n;
  }
  function zero(kind) { return kind === 't' ? '' : kind === 'd' ? '420' : fmt(0, kind); }

  function init(root) {
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var visible = false;
    root.setAttribute('aria-hidden', 'true');
    root.textContent = '';

    var head = el('div', 'pd__head', 'WEDDING PLANNER');
    var couple = el('div', 'pd__couple'), coupleName = el('span', 'pd__name', '');
    couple.append(el('span', null, 'Пара: '), coupleName);
    var grid = el('div', 'pd__grid');
    var vals = [], secs = [], bars = {};
    SECTIONS.forEach(function (s) {
      var box = el('div', 'pd__sec' + (s[0] === 'БАР' || s[0] === 'ТРАНСФЕР' ? ' pd__sec--extra' : ''));
      box.append(el('div', 'pd__cap', s[0]));
      s[1].forEach(function (row) {
        var r = el('div', 'pd__row'), v = el('b', 'pd__val', zero(row[2]));
        r.append(el('span', null, row[0]), v); box.append(r);
        vals.push({ el: v, row: r, to: row[1], kind: row[2], label: row[0] });
      });
      if (s[0] === 'БЮДЖЕТ' || s[0] === 'ЧЕКЛІСТ') {
        var bar = el('div', 'pd__bar'), fill = el('i'), lab = el('span', 'pd__barlab', '');
        bar.append(fill); box.append(bar, lab);
        bars[s[0]] = { fill: fill, lab: lab, to: s[0] === 'БЮДЖЕТ' ? 44 : 41, text: s[0] === 'БЮДЖЕТ' ? 'оплачено' : 'задач виконано' };
      }
      secs.push(box); grid.append(box);
    });
    var hearts = el('div', 'pd__hearts');
    head.append(hearts);
    root.append(head, couple, grid);

    function sleep(ms) {
      if (ms <= 0 || reduce) return Promise.resolve();
      return new Promise(function (res) {
        var left = ms, last = performance.now();
        (function tick() {
          if (!root.isConnected) return;
          var now = performance.now(); if (visible) left -= now - last; last = now;
          if (left <= 0) res(); else setTimeout(tick, Math.min(left, 100));
        })();
      });
    }
    function count(v) {
      return new Promise(function (res) {
        if (v.kind === 't') { v.el.textContent = v.to; return res(); }
        var start = performance.now(), dur = 650;
        (function step(now) {
          var k = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - k, 3);
          v.el.textContent = v.kind === 'd' ? fmt(420 - (420 - v.to) * e, 'n') : fmt(v.to * e, v.kind);
          if (k < 1) requestAnimationFrame(step); else res();
        })(start);
      });
    }
    function reset() {
      coupleName.textContent = '';
      vals.forEach(function (v) { v.el.textContent = zero(v.kind); v.row.classList.remove('is-on'); });
      Object.keys(bars).forEach(function (k) { bars[k].fill.style.width = '0'; bars[k].lab.textContent = ''; });
      secs.forEach(function (b) { b.classList.remove('is-in'); });
    }
    function bar(k) { var b = bars[k]; b.fill.style.width = b.to + '%'; b.lab.textContent = b.to + '% ' + b.text; }
    function burst() {
      for (var i = 0; i < 7; i++) {
        var h = el('span', null, '♥');
        h.style.left = (12 + Math.random() * 76) + '%';
        h.style.animationDelay = (i * 0.12) + 's';
        h.style.fontSize = (10 + Math.random() * 10) + 'px';
        hearts.append(h);
        setTimeout(function (x) { x.remove(); }.bind(null, h), 2600);
      }
    }

    if (reduce) { coupleName.textContent = COUPLE; vals.forEach(function (v) { v.el.textContent = fmt(v.to, v.kind); }); secs.forEach(function (b) { b.classList.add('is-in'); }); bar('БЮДЖЕТ'); bar('ЧЕКЛІСТ'); return; }
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.25 }).observe(root);
    (async function loop() {
      for (;;) {
        reset(); await sleep(500);
        for (var q = 0; q < secs.length; q++) { secs[q].classList.add('is-in'); await sleep(110); }
        await sleep(400);
        couple.classList.add('is-on');
        for (var i = 1; i <= COUPLE.length; i++) { coupleName.textContent = COUPLE.slice(0, i); await sleep(70); }
        await sleep(300); couple.classList.remove('is-on');
        for (var j = 0; j < vals.length; j++) {
          var v = vals[j];
          v.row.classList.add('is-on');
          await sleep(120);
          await count(v);
          if (v.label === 'Оплачено') bar('БЮДЖЕТ');
          if (v.label === 'Виконано') bar('ЧЕКЛІСТ');
          await sleep(160);
          v.row.classList.remove('is-on');
        }
        burst();
        await sleep(4500);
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
