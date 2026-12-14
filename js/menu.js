// mobile menu: adds a burger button and a side panel that repeats the header links, language switch and order button
(function () {
  var hdr = document.querySelector('.hdr');
  if (!hdr) return;
  var nav = hdr.querySelector('.nav');
  var lang = hdr.querySelector('.lang');
  var order = hdr.querySelector('.hdr__r .btn, .hdr__r a[href*="zamovl"]');
  var right = hdr.querySelector('.hdr__r') || hdr.querySelector('.hdr__in');

  var burger = document.createElement('button');
  burger.type = 'button';
  burger.className = 'nav-burger';
  burger.setAttribute('aria-label', 'Меню');
  burger.setAttribute('aria-expanded', 'false');
  burger.innerHTML = '<span></span><span></span><span></span>';
  right.insertBefore(burger, right.firstChild);

  var panel = document.createElement('div');
  panel.className = 'menu-panel';
  panel.setAttribute('aria-hidden', 'true');
  var box = document.createElement('div');
  box.className = 'menu-panel__box';
  if (nav) nav.querySelectorAll('a').forEach(function (a) { box.appendChild(a.cloneNode(true)); });
  if (lang) {
    var l = document.createElement('div');
    l.className = 'menu-panel__lang';
    lang.querySelectorAll('a').forEach(function (a) { l.appendChild(a.cloneNode(true)); });
    box.appendChild(l);
  }
  if (order) {
    order.classList.add('hdr-order');
    var o = order.cloneNode(true);
    o.className = 'menu-panel__order';
    box.appendChild(o);
  }
  var bg = document.createElement('div');
  bg.className = 'menu-panel__bg';
  panel.appendChild(bg);
  panel.appendChild(box);
  document.body.appendChild(panel);

  function setOpen(open) {
    document.documentElement.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    panel.setAttribute('aria-hidden', String(!open));
  }
  burger.addEventListener('click', function () {
    setOpen(!document.documentElement.classList.contains('menu-open'));
  });
  bg.addEventListener('click', function () { setOpen(false); });
  box.addEventListener('click', function (e) { if (e.target.tagName === 'A') setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
})();
