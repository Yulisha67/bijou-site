/* Bijou demo watermark: tiled diagonal mark over the whole page + basic copy protection */
(function () {
  var svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">' +
    '<g transform="rotate(-30 150 150)" text-anchor="middle" fill="rgb(128,128,128)">' +
    '<text x="150" y="146" font-family="Cormorant Garamond,Georgia,serif" font-size="30" letter-spacing="9" fill-opacity=".20">BIJOU</text>' +
    '<text x="150" y="170" font-family="Nunito Sans,Arial,sans-serif" font-size="9.5" letter-spacing="2.5" fill-opacity=".22">DEMO · BIJOU-INVITATIONS.COM</text>' +
    '</g></svg>';
  var css =
    '#bijou-wm{position:fixed;inset:0;z-index:2147483646;pointer-events:none;' +
    'background-image:url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '");' +
    'background-size:300px 300px;background-repeat:repeat}' +
    'img,svg image,video,canvas{-webkit-user-drag:none;user-drag:none;-webkit-touch-callout:none}' +
    '@media print{body>*:not(#bijou-wm){visibility:hidden!important}#bijou-wm{display:none}' +
    'body::after{content:"Bijou · bijou-invitations.com";visibility:visible;position:fixed;top:40%;left:0;right:0;text-align:center;font:24px Georgia,serif}}';
  function add() {
    if (document.getElementById('bijou-wm')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var d = document.createElement('div'); d.id = 'bijou-wm'; d.setAttribute('aria-hidden', 'true');
    document.body.appendChild(d);
  }
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
  // keep the mark if someone deletes it in devtools
  new MutationObserver(function () { if (!document.getElementById('bijou-wm') && document.body) add(); })
    .observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('contextmenu', function (e) {
    var t = e.target; if (t && /^(IMG|VIDEO|CANVAS|PICTURE)$/.test(t.tagName) || (t && t.closest && t.closest('svg'))) e.preventDefault();
  });
  document.addEventListener('dragstart', function (e) { if (e.target && /^(IMG|VIDEO)$/.test(e.target.tagName)) e.preventDefault(); });
})();
