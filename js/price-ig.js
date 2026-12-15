// Прайс як карусель в Instagram: слайд 1 — фото з назвою і ціною, слайд 2 — що входить і кнопка.
(function () {
  function init() {
    var en = document.documentElement.lang === 'en';
    document.querySelectorAll('#price .card').forEach(function (card) {
      var inn = card.querySelector('.card__in'), main = inn && inn.querySelector('.card__main');
      if (!main || inn.classList.contains('card__car')) return;
      var s2 = document.createElement('div'); s2.className = 'card__s2';
      [].slice.call(inn.children).forEach(function (c) { if (c !== main) s2.appendChild(c); });
      var pr = s2.querySelector('.card__price');
      if (pr) { var pc = pr.cloneNode(true); pc.className = 'card__cprice'; main.appendChild(pc); }
      var nx = document.createElement('button'); nx.type = 'button'; nx.className = 'card__next';
      nx.innerHTML = (en ? 'What’s included' : 'Що входить') + ' <span aria-hidden="true">→</span>';
      main.appendChild(nx);
      var bk = document.createElement('button'); bk.type = 'button'; bk.className = 'card__back';
      bk.setAttribute('aria-label', en ? 'Back' : 'Назад'); bk.textContent = '←';
      s2.insertBefore(bk, s2.firstChild);
      inn.appendChild(s2); inn.classList.add('card__car');
      var dots = document.createElement('div'); dots.className = 'card__dots';
      dots.innerHTML = '<button type="button" class="is-on" aria-label="1"></button><button type="button" aria-label="2"></button>';
      card.appendChild(dots);
      var go = function (i) { inn.scrollTo({ left: i * inn.clientWidth, behavior: 'smooth' }); };
      nx.addEventListener('click', function () { go(1); });
      bk.addEventListener('click', function () { go(0); });
      dots.children[0].addEventListener('click', function () { go(0); });
      dots.children[1].addEventListener('click', function () { go(1); });
      inn.addEventListener('scroll', function () {
        var i = Math.round(inn.scrollLeft / inn.clientWidth);
        dots.children[0].classList.toggle('is-on', i === 0);
        dots.children[1].classList.toggle('is-on', i === 1);
      }, { passive: true });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
