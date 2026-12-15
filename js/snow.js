// Маленькі сніжинки, що падають поверх сайту. Легке полотно, не заважає клікам.
// Вимикається, якщо в системі ввімкнено «зменшити рух», і стоїть на паузі у фоновій вкладці.
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:90';
  var ctx = cv.getContext('2d');
  if (!ctx) return;
  var W = 0, H = 0, dpr = 1, flakes = [], running = true, last = 0;

  function count() { return Math.round(Math.min(70, Math.max(22, W * H / 26000))); }
  function make(randomY) {
    var star = Math.random() < 0.4, r = star ? 3.5 + Math.random() * 3.5 : 1.2 + Math.random() * 2.2;
    return { x: Math.random() * W, y: randomY ? Math.random() * H : -10, r: r, star: star, n: Math.floor(Math.random() * 9), rot: Math.random() * 6.28, spin: (Math.random() - 0.5) * 1.2,
             vy: star ? 16 + Math.random() * 16 : 14 + r * 12 + Math.random() * 10, ph: Math.random() * 6.28, sw: 6 + Math.random() * 14,
             a: 0.55 + Math.random() * 0.4 };
  }
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = count();
    while (flakes.length < n) flakes.push(make(true));
    flakes.length = n;
  }
  // сніжинки — 9 малюнків із img/snow (шлях від цього скрипта)
  var base = (document.currentScript && document.currentScript.src || '').replace(/js\/snow\.js.*$/, '');
  var imgs = [];
  for (var k = 1; k <= 9; k++) { var im = new Image(); im.src = base + 'img/snow/f' + k + '.svg'; imgs.push(im); }
  function flake(x, y, r, rot, a, n) {
    var im = imgs[n % 9];
    if (!im.complete || !im.naturalWidth) return;
    var s = r * 4.4;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a;
    ctx.drawImage(im, -s / 2, -s / 2, s, s);
    ctx.restore();
  }
  function frame(t) {
    if (!running) return;
    var dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.vy * dt; f.ph += dt * 0.9; f.rot += f.spin * dt;
      var x = f.x + Math.sin(f.ph) * f.sw;
      if (f.y > H + 10) { flakes[i] = make(false); continue; }
      if (f.star) { flake(x, f.y, f.r, f.rot, Math.min(1, f.a + 0.15), f.n); continue; }
      ctx.beginPath();
      ctx.arc(x, f.y, f.r, 0, 6.2832);
      ctx.fillStyle = 'rgba(178,196,211,' + f.a + ')';
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', function () {
    running = !document.hidden;
    if (running) { last = 0; requestAnimationFrame(frame); }
  });
  window.addEventListener('resize', resize);
  function start() { document.body.appendChild(cv); resize(); requestAnimationFrame(frame); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
