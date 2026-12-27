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

  function init() {
    syncDocumentLocale();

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
