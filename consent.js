/* Согласие на Яндекс Метрику.
   Пока посетитель не нажал «Разрешить», tag.js не загружается и cookie Метрики не ставятся.
   Выбор хранится в localStorage. Кнопки data-ym-consent="yes|no" на /privacy/ меняют его. */
(function () {
  'use strict';

  var COUNTER = 114660933;
  var TAG = 'https://mc.yandex.ru/metrika/tag.js?id=' + COUNTER;
  var KEY = 'ym-consent';
  var choice = null;
  var loaded = false;
  var banner = null;

  function read() {
    try {
      var v = localStorage.getItem(KEY);
      return v === 'yes' || v === 'no' ? v : null;
    } catch (e) { return null; }
  }

  /* true, если выбор действительно сохранился (в приватных режимах бывает запрет) */
  function save(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
    return read() === v;
  }

  function loadMetrika() {
    if (loaded) return;
    loaded = true;
    window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = 1 * new Date();
    var s = document.createElement('script');
    s.async = true;
    s.src = TAG;
    document.head.appendChild(s);
    /* без вебвизора; клики по телефону и почте — автоматические цели */
    window.ym(COUNTER, 'init', { ssr: true, clickmap: true, trackLinks: true, accurateTrackBounce: true });
  }

  /* Удаляет следы Метрики на этом домене: cookie _ym_* и записи _ym* в localStorage */
  function clearMetrika() {
    var past = '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    var host = location.hostname;
    document.cookie.split(';').forEach(function (pair) {
      var name = pair.split('=')[0].trim();
      if (name.indexOf('_ym') !== 0) return;
      document.cookie = name + past;
      document.cookie = name + past + '; domain=' + host;
      document.cookie = name + past + '; domain=.' + host;
    });
    try {
      Object.keys(localStorage).forEach(function (k) {
        if (k.indexOf('_ym') === 0) localStorage.removeItem(k);
      });
    } catch (e) {}
  }

  function showStatus() {
    var text = choice === 'yes' ? 'Сейчас статистика разрешена.'
      : choice === 'no' ? 'Сейчас статистика отключена.'
      : 'Вы ещё не выбирали, статистика не собирается.';
    document.querySelectorAll('[data-ym-status]').forEach(function (el) { el.textContent = text; });
  }

  function hideBanner() {
    if (!banner) return;
    banner.remove();
    banner = null;
    document.body.style.paddingBottom = '';
  }

  function choose(v) {
    choice = v;
    var saved = save(v);
    hideBanner();
    if (v === 'yes') {
      loadMetrika();
    } else {
      clearMetrika();
      /* Уже запущенную Метрику можно остановить только перезагрузкой страницы */
      if (loaded && saved) { location.reload(); return; }
    }
    showStatus();
  }

  function showBanner() {
    var css = document.createElement('style');
    css.textContent =
      '.ymc{position:fixed;left:0;right:0;bottom:0;z-index:10;background:var(--card);color:var(--ink);' +
      'border-top:1px solid var(--line);box-shadow:0 -4px 16px rgba(0,0,0,.12);font-size:.9rem;line-height:1.4;' +
      'padding:.75rem 1.5rem calc(.75rem + env(safe-area-inset-bottom))}' +
      '.ymc p{margin:0 0 .6rem}' +
      '.ymc-b{display:flex;gap:.6rem}.ymc-b button{flex:1;padding-left:.5rem;padding-right:.5rem}' +
      /* на широком экране — карточка справа, чтобы не закрывать кнопку звонка */
      '@media(min-width:720px){.ymc{left:auto;right:1.5rem;bottom:1.5rem;width:21rem;padding:1rem;' +
      'border:1px solid var(--line);border-radius:2px;box-shadow:0 4px 16px rgba(0,0,0,.18)}}';
    document.head.appendChild(css);

    banner = document.createElement('div');
    banner.className = 'ymc';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Согласие на статистику');
    banner.innerHTML =
      '<p>Можно включить Яндекс Метрику? Она ставит cookie. <a href="/privacy/">Подробнее</a></p>' +
      '<div class="ymc-b"><button type="button" class="btn" data-ym-consent="no">Без статистики</button>' +
      '<button type="button" class="btn" data-ym-consent="yes">Разрешить</button></div>';
    document.body.appendChild(banner);
    /* чтобы баннер не закрывал конец подвала */
    document.body.style.paddingBottom = banner.offsetHeight + 'px';
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-ym-consent]');
    if (b) choose(b.getAttribute('data-ym-consent') === 'yes' ? 'yes' : 'no');
  });

  choice = read();
  if (choice === 'yes') {
    loadMetrika();
  } else {
    clearMetrika();
    if (!choice) showBanner();
  }
  showStatus();
})();
