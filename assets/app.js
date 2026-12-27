// Static language switcher: no API calls, pages are pre-rendered per locale.
// - keeps the current sub-route, query string and hash when switching language
// - remembers the manual choice for the root "/" redirect only (never redirects
//   pages that were opened directly, so shared links and crawlers stay stable)
(function () {
  var STORAGE_KEY = 'tour.northstars.locale';
  var LOCALES = ['en', 'ar', 'ms'];

  function readSavedLocale() {
    try {
      var value = window.localStorage.getItem(STORAGE_KEY);
      return LOCALES.indexOf(value) !== -1 ? value : null;
    } catch (error) {
      return null;
    }
  }

  function saveLocale(locale) {
    try {
      if (LOCALES.indexOf(locale) !== -1) window.localStorage.setItem(STORAGE_KEY, locale);
    } catch (error) {
      /* private mode / storage disabled – switching still works via the href */
    }
  }

  function localizedPath(pathname, locale) {
    var rest = pathname.replace(/^\/(en|ar|ms)(?=\/|$)/, '') || '/';
    if (rest.charAt(0) !== '/') rest = '/' + rest;
    return '/' + locale + rest;
  }

  function syncDocumentLocale() {
    var root = document.documentElement;
    var locale = root.getAttribute('lang');
    if (LOCALES.indexOf(locale) === -1) locale = 'en';
    root.setAttribute('lang', locale);
    root.setAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr');
  }

  function setupHeroTabs() {
    var root = document.querySelector('[data-hero-tabs]');
    if (!root) return;

    var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-hero-tab]'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('[data-hero-panel]'));
    if (!tabs.length || !panels.length) return;

    var activeClasses = ['border-orange-500', 'bg-orange-500', 'text-indigo-950', 'shadow-sm'];
    var inactiveClasses = ['border-slate-200/80', 'bg-white', 'text-slate-600', 'hover:text-ink'];
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var desktop = window.matchMedia('(min-width: 1024px)').matches;
    var isRtl = document.documentElement.dir === 'rtl';

    function setTabStyles(tab, active) {
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
      tab.classList.remove.apply(tab.classList, active ? inactiveClasses : activeClasses);
      tab.classList.add.apply(tab.classList, active ? activeClasses : inactiveClasses);
    }

    function animatePanel(panel) {
      if (reduceMotion || typeof panel.animate !== 'function') return;
      var direction = isRtl ? -1 : 1;
      var frames = desktop
        ? [
            {
              opacity: 0,
              transform:
                'perspective(1100px) translateX(' +
                direction * 36 +
                'px) rotateY(' +
                direction * -5 +
                'deg)'
            },
            { opacity: 1, transform: 'perspective(1100px) translateX(0) rotateY(0deg)' }
          ]
        : [
            { opacity: 0, transform: 'translateX(' + direction * 28 + 'px)' },
            { opacity: 1, transform: 'translateX(0)' }
          ];
      panel.animate(frames, {
        duration: 360,
        easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)'
      });
    }

    function activate(key, options) {
      var nextTab = null;
      var nextPanel = null;
      tabs.forEach(function (tab) {
        if (tab.getAttribute('data-hero-tab') === key) nextTab = tab;
      });
      panels.forEach(function (panel) {
        if (panel.getAttribute('data-hero-panel') === key) nextPanel = panel;
      });
      if (!nextTab || !nextPanel) return;

      tabs.forEach(function (tab) {
        setTabStyles(tab, tab === nextTab);
      });
      panels.forEach(function (panel) {
        if (panel === nextPanel) {
          panel.hidden = false;
          if (options && options.animate) animatePanel(panel);
        } else {
          panel.hidden = true;
        }
      });

      if (options && options.updateHash) {
        try {
          history.replaceState(null, '', '#hero-' + key);
        } catch (error) {
          /* history may be unavailable in embedded contexts */
        }
      }
      if (options && options.focus) nextTab.focus();
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        activate(tab.getAttribute('data-hero-tab'), { animate: true, updateHash: true });
      });
      tab.addEventListener('keydown', function (event) {
        var key = event.key;
        if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'Home' && key !== 'End') {
          return;
        }
        event.preventDefault();
        var delta = key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : 0;
        if (isRtl) delta = -delta;
        var nextIndex =
          key === 'Home'
            ? 0
            : key === 'End'
              ? tabs.length - 1
              : (index + delta + tabs.length) % tabs.length;
        var next = tabs[nextIndex];
        activate(next.getAttribute('data-hero-tab'), {
          animate: true,
          updateHash: true,
          focus: true
        });
      });
    });

    var hash = window.location.hash;
    if (hash.indexOf('#hero-') === 0) {
      activate(hash.slice(6), { animate: false, updateHash: false });
    }
  }

  function init() {
    syncDocumentLocale();
    setupHeroTabs();

    var links = document.querySelectorAll('a[data-locale]');
    Array.prototype.forEach.call(links, function (link) {
      var locale = link.getAttribute('data-locale');
      var target =
        localizedPath(window.location.pathname, locale) +
        window.location.search +
        window.location.hash;
      link.setAttribute('href', target);
      link.addEventListener('click', function () {
        saveLocale(locale);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  window.addEventListener('pageshow', syncDocumentLocale);

  // The root page uses this to send returning visitors to their saved locale.
  window.northstarTourLocale = readSavedLocale;
})();
