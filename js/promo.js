// New Year offer: 10% off all services until New Year's Day inclusive (hidden from 2 January 2027, Kyiv time)
(function () {
  var END = Date.parse('2027-01-02T00:00:00+02:00');
  if (Date.now() >= END) return;
  var hdr = document.querySelector('.hdr');
  if (!hdr || document.querySelector('.promo-ny')) return;
  var en = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
  var bar = document.createElement('div');
  bar.className = 'promo-ny';
  bar.setAttribute('role', 'note');
  bar.innerHTML = en
    ? '<span class="promo-ny__t"><b>−10%</b> on all services until New Year\'s Day inclusive</span><a class="promo-ny__a" href="/en/zamovlennia/">Order</a>'
    : '<span class="promo-ny__t"><b>−10%</b> на всі послуги до Нового року включно</span><a class="promo-ny__a" href="/zamovlennia/">Замовити</a>';
  var css = document.createElement('style');
  css.textContent =
    '.promo-ny{display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;padding:9px 16px;background:#48222d;color:#f6efe6;' +
    'font:400 13px/1.35 "Nunito Sans",system-ui,sans-serif;letter-spacing:.06em;text-align:center}' +
    '.promo-ny__t b{font:500 17px/1 "Cormorant Garamond",Georgia,serif;letter-spacing:.02em;margin-right:4px}' +
    '.promo-ny__a{color:#f6efe6;text-decoration:none;text-transform:uppercase;font-size:11px;letter-spacing:.18em;border-bottom:1px solid rgba(246,239,230,.5);padding-bottom:1px}' +
    '.promo-ny__a:hover{border-bottom-color:#f6efe6}' +
    '@media (max-width:560px){.promo-ny{gap:4px 10px;font-size:12px;padding:8px 12px}}';
  document.head.appendChild(css);
  hdr.parentNode.insertBefore(bar, hdr);
})();
