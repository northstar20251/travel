// Progressive enhancements for northstars.my (no API calls; every page is pre-rendered).
// - keeps the current sub-route when switching language
// - homepage hero tabs
// - dropdown menus (close on outside click / Escape)
// - WhatsApp forms for booking and contact pages (builds a wa.me message from the fields)
// - client-side site search driven by /assets/search-<locale>.json
(function () {
  var STORAGE_KEY = 'tour.northstars.locale';
  var LOCALES = ['en', 'ar', 'ms'];
  var WHATSAPP_NUMBER = '601157829925';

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
      /* private mode / storage disabled — switching still works via the href */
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

  function openWaMessage(text) {
    var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
    window.open(url, '_blank', 'noopener');
  }

  /* ---------- Multi-currency price display (SAR default, RM in brackets) ---------- */
  function setupCurrency() {
    var data = window.NORTHSTAR_CURRENCY;
    if (!data || !data.currencies) return;
    var fmt = new Intl.NumberFormat('en-GB', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    var byCode = {};
    data.currencies.forEach(function (currency) {
      byCode[currency.code] = currency;
    });
    var selects = Array.prototype.slice.call(document.querySelectorAll('[data-currency-select]'));
    var stored = null;
    try {
      stored = window.localStorage.getItem('northstars.currency');
    } catch (error) {
      stored = null;
    }
    var current = byCode[stored] ? stored : data.default;

    function round(value) {
      return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
    }

    function apply(code) {
      var cur = byCode[code] || byCode[data.default];
      var base = byCode[data.base] || cur;
      if (!cur || !base) return;
      current = cur.code;
      var nodes = document.querySelectorAll('.js-price');
      Array.prototype.forEach.call(nodes, function (node) {
        var myr = Number(node.getAttribute('data-price-myr')) || 0;
        if (cur.code === base.code) {
          node.innerHTML = '<bdi dir="ltr">' + escapeHtml(base.label + ' ' + fmt.format(round(myr))) + '</bdi>';
          return;
        }
        var converted = round(myr * cur.rate);
        var baseClass = node.getAttribute('data-price-base-class') || 'text-slate-500';
        node.innerHTML =
          '<bdi dir="ltr">' +
          escapeHtml(cur.label + ' ' + fmt.format(converted)) +
          '</bdi> <span class="js-price-base text-xs font-semibold ' +
          escapeHtml(baseClass) +
          '"><bdi dir="ltr">(' +
          escapeHtml(base.label + ' ' + fmt.format(round(myr))) +
          ')</bdi></span>';
      });
      selects.forEach(function (select) {
        select.value = cur.code;
      });
    }

    selects.forEach(function (select) {
      select.addEventListener('change', function () {
        apply(select.value);
        try {
          window.localStorage.setItem('northstars.currency', select.value);
        } catch (error) {
          /* storage unavailable — the change still applies for this page view */
        }
      });
    });
    apply(current);
  }

  /* ---------- Homepage hero tabs ---------- */
  function setupHeroTabs() {
    var root = document.querySelector('[data-hero-tabs]');
    if (!root) return;

    var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-hero-tab]'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('[data-hero-panel]'));
    if (!tabs.length || !panels.length) return;

    var activeClasses = ['border-orange-500', 'bg-orange-500', 'text-indigo-950', 'shadow-sm'];
    var inactiveClasses = ['border-transparent', 'bg-transparent', 'text-slate-600', 'hover:bg-sky-200/60', 'hover:text-sky-900'];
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

      if (typeof nextTab.scrollIntoView === 'function') {
        try {
          nextTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        } catch (error) {
          /* ignore */
        }
      }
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

  /* ---------- Dropdown menus ---------- */
  function setupDropdowns() {
    var dropdowns = Array.prototype.slice.call(document.querySelectorAll('details[data-dropdown]'));
    if (!dropdowns.length) return;
    document.addEventListener('click', function (event) {
      dropdowns.forEach(function (details) {
        if (details.open && !details.contains(event.target)) details.open = false;
      });
    });
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      dropdowns.forEach(function (details) {
        if (!details.open) return;
        var wasInside = details.contains(document.activeElement);
        details.open = false;
        if (wasInside) {
          var summary = details.querySelector('summary');
          if (summary) summary.focus();
        }
      });
    });
  }

  /* ---------- Pre-select the package a visitor came from ---------- */
  function setupBookingPrefill() {
    var form = document.querySelector('form[data-wa-form][data-form-kind="booking"]');
    if (!form) return;
    var params = new URLSearchParams(window.location.search);
    var wantedPackage = params.get('package');
    var wantedDestination = params.get('destination');

    function selectByText(fieldName, wanted) {
      if (!wanted) return false;
      var select = form.querySelector('[name="' + fieldName + '"]');
      if (!select) return false;
      for (var i = 0; i < select.options.length; i++) {
        if (select.options[i].value === wanted || select.options[i].text === wanted) {
          select.selectedIndex = i;
          return true;
        }
      }
      return false;
    }

    var matchedPackage = selectByText('package', wantedPackage);
    var matchedDestination = selectByText('destination', wantedDestination);
    var notice = document.querySelector('[data-booking-prefill]');
    if (!notice || (!matchedPackage && !matchedDestination)) return;
    var packageSelect = form.querySelector('[name="package"]');
    var destinationSelect = form.querySelector('[name="destination"]');
    var selectedText = matchedPackage
      ? packageSelect.options[packageSelect.selectedIndex].text
      : destinationSelect.options[destinationSelect.selectedIndex].text;
    var packageLabel = notice.querySelector('[data-booking-prefill-package]');
    if (packageLabel) {
      packageLabel.textContent = selectedText;
    } else {
      notice.textContent = (notice.getAttribute('data-template') || '').replace('{package}', selectedText);
    }
    notice.classList.remove('hidden');
  }

  /* ---------- WhatsApp forms + manual copy (booking + contact) ---------- */
  function buildFormMessage(form) {
    var kind = form.getAttribute('data-form-kind') || 'booking';
    var lang = document.documentElement.getAttribute('lang') || 'en';
    var headings = {
      booking: {
        en: 'New booking request — northstars.my',
        ar: 'طلب حجز جديد — northstars.my',
        ms: 'Permintaan tempahan baharu — northstars.my'
      },
      contact: {
        en: 'New message — northstars.my',
        ar: 'رسالة جديدة — northstars.my',
        ms: 'Mesej baharu — northstars.my'
      }
    };
    var labels = {};
    Array.prototype.forEach.call(form.querySelectorAll('input, select, textarea'), function (field) {
      if (!field.name || field.name === 'q') return;
      var wrapper = field.closest('label');
      if (wrapper && wrapper.firstChild && wrapper.firstChild.nodeType === 3) {
        labels[field.name] = wrapper.firstChild.textContent.trim();
      }
    });
    var lines = [(headings[kind] && (headings[kind][lang] || headings[kind].en)) || headings[kind].en];
    Array.prototype.forEach.call(form.elements, function (field) {
      if (!field.name || field.type === 'submit' || field.type === 'button') return;
      var value = (field.value || '').trim();
      if (!value) return;
      if (field.type === 'checkbox' && !field.checked) return;
      var label = labels[field.name] || field.name;
      lines.push(label + ': ' + value);
    });
    return lines.join('\n');
  }

  function copyText(text) {
    function fallback() {
      return new Promise(function (resolve, reject) {
        var area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.top = '-1000px';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        try {
          var ok = document.execCommand('copy');
          document.body.removeChild(area);
          if (ok) resolve();
          else reject(new Error('copy failed'));
        } catch (error) {
          document.body.removeChild(area);
          reject(error);
        }
      });
    }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(fallback);
    }
    return fallback();
  }

  function announceCopy(button, ok) {
    if (!ok) return;
    var form = button.closest('form');
    var status = form ? form.querySelector('[data-copy-status]') : null;
    var label = button.querySelector('[data-copy-label]');
    var copiedLabel = button.getAttribute('data-copied-label') || 'Copied!';
    if (label) {
      if (!button.getAttribute('data-original-label')) {
        button.setAttribute('data-original-label', label.textContent);
      }
      label.textContent = copiedLabel;
    }
    if (status) status.textContent = copiedLabel;
    window.setTimeout(function () {
      if (label) label.textContent = button.getAttribute('data-original-label') || label.textContent;
      if (status) status.textContent = '';
    }, 2200);
  }

  function setupWaForms() {
    var forms = Array.prototype.slice.call(document.querySelectorAll('form[data-wa-form]'));
    forms.forEach(function (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        openWaMessage(buildFormMessage(form));
      });

      Array.prototype.forEach.call(form.querySelectorAll('[data-copy-form]'), function (button) {
        button.addEventListener('click', function () {
          copyText(buildFormMessage(form)).then(
            function () {
              announceCopy(button, true);
            },
            function () {
              announceCopy(button, false);
            }
          );
        });
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll('[data-copy-email]'), function (button) {
      button.addEventListener('click', function () {
        var email = button.getAttribute('data-copy-email') || '';
        copyText(email).then(
          function () {
            announceCopy(button, true);
          },
          function () {
            announceCopy(button, false);
          }
        );
      });
    });
  }

  /* ---------- Travel consultation form (redirects to the Stripe Payment Link) ---------- */
  function setupConsultForm() {
    var form = document.querySelector('form[data-consult-form]');
    if (!form) return;
    var errorEl = form.querySelector('[data-consult-error]');
    var lang = document.documentElement.getAttribute('lang') || 'en';
    var invalidMessages = {
      en: 'Please add your name and the total number of people travelling.',
      ar: 'يرجى إدخال الاسم وإجمالي عدد المسافرين.',
      ms: 'Sila masukkan nama dan jumlah keseluruhan pengembara.'
    };
    function value(name) {
      var el = form.querySelector('[name="' + name + '"]');
      return el ? String(el.value || '').trim() : '';
    }
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var details = {
        name: value('name'),
        people: value('people'),
        date: value('date'),
        budget: value('budget')
      };
      if (!details.name || !details.people || Number(details.people) < 1) {
        if (errorEl) {
          errorEl.textContent = invalidMessages[lang] || invalidMessages.en;
          errorEl.classList.remove('hidden');
        }
        return;
      }
      try {
        sessionStorage.setItem('northstar.consultation', JSON.stringify(details));
      } catch (error) {
        /* private mode — the Stripe custom fields still capture the details */
      }
      window.location.href = form.getAttribute('data-stripe-link');
    });
  }

  /* ---------- Consultation success page: show saved details + WhatsApp follow-up ---------- */
  function setupConsultSuccess() {
    var summary = document.querySelector('[data-consult-summary]');
    if (!summary) return;
    var raw = null;
    try {
      raw = sessionStorage.getItem('northstar.consultation');
    } catch (error) {
      raw = null;
    }
    if (!raw) return;
    var data;
    try {
      data = JSON.parse(raw);
    } catch (error) {
      return;
    }
    var body = summary.querySelector('[data-consult-summary-body]');
    var wa = summary.querySelector('[data-consult-whatsapp]');
    if (!body || !data) return;
    var rows = [
      [summary.getAttribute('data-label-name'), data.name],
      [summary.getAttribute('data-label-people'), data.people],
      [summary.getAttribute('data-label-date'), data.date],
      [summary.getAttribute('data-label-budget'), data.budget]
    ].filter(function (row) {
      return row[1];
    });
    body.innerHTML = rows
      .map(function (row) {
        return (
          '<div class="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200/70 pb-2"><dt class="font-semibold text-slate-500">' +
          escapeHtml(row[0]) +
          '</dt><dd class="font-bold text-ink">' +
          escapeHtml(row[1]) +
          '</dd></div>'
        );
      })
      .join('');
    if (wa) {
      var prefix = summary.getAttribute('data-wa-prefix') || '';
      var lines = rows.map(function (row) {
        return row[0] + ': ' + row[1];
      });
      wa.setAttribute(
        'href',
        'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(prefix + '\n' + lines.join('\n'))
      );
    }
    summary.classList.remove('hidden');
  }

  /* ---------- Site search ---------- */
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function setupSearch() {
    var form = document.querySelector('[data-search-form]');
    if (!form) return;
    var locale = form.getAttribute('data-locale') || 'en';
    var input = form.querySelector('input[name="q"]');
    var resultsEl = document.querySelector('[data-search-results]');
    var statusEl = document.querySelector('[data-search-status]');
    var index = null;
    var strings = {
      en: { results: 'results', none: 'No results. Try a city, country or package name.' },
      ar: { results: 'نتيجة', none: 'لا توجد نتائج. جرّب مدينة أو دولة أو اسم باقة.' },
      ms: { results: 'hasil', none: 'Tiada hasil. Cuba nama bandar, negara atau pakej.' }
    };
    var t = strings[locale] || strings.en;

    function norm(value) {
      return String(value || '')
        .toLowerCase()
        .replace(/[\u064B-\u0652\u0640]/g, '')
        .replace(/[أإآ]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي')
        .trim();
    }

    function render(query) {
      if (!resultsEl) return;
      var q = norm(query);
      if (!q) {
        resultsEl.innerHTML = '';
        if (statusEl) statusEl.classList.add('hidden');
        return;
      }
      var terms = q.split(/\s+/).filter(Boolean);
      var matches = (index || []).filter(function (item) {
        var haystack = norm(item.title + ' ' + item.desc + ' ' + item.cat);
        return terms.every(function (term) {
          return haystack.indexOf(term) !== -1;
        });
      });
      matches = matches.slice(0, 60);
      if (statusEl) {
        statusEl.textContent = matches.length + ' ' + t.results;
        statusEl.classList.remove('hidden');
      }
      if (!matches.length) {
        resultsEl.innerHTML = '<p class="rounded-2xl border border-slate-200/80 bg-white p-5 text-sm text-slate-600 shadow-sm">' + t.none + '</p>';
        return;
      }
      resultsEl.innerHTML = matches
        .map(function (item) {
          return (
            '<a class="block rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-400 hover:shadow-md" href="' +
            escapeHtml(item.url) +
            '"><span class="text-xs font-bold uppercase tracking-wide text-orange-600">' +
            escapeHtml(item.cat) +
            '</span><h3 class="mt-1 font-display text-base font-bold text-ink">' +
            escapeHtml(item.title) +
            '</h3><p class="mt-1 text-sm text-slate-600">' +
            escapeHtml(item.desc) +
            '</p></a>'
          );
        })
        .join('');
    }

    var params = new URLSearchParams(window.location.search);
    var initial = params.get('q') || '';
    if (input) input.value = initial;

    fetch('/assets/search-' + locale + '.json')
      .then(function (res) {
        return res.ok ? res.json() : [];
      })
      .then(function (data) {
        index = data;
        if (initial) render(initial);
      })
      .catch(function () {
        /* search index unavailable — leave the page usable */
      });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var query = input ? input.value : '';
      try {
        var url = new URL(window.location.href);
        if (query) url.searchParams.set('q', query);
        else url.searchParams.delete('q');
        history.replaceState(null, '', url);
      } catch (error) {
        /* ignore */
      }
      render(query);
    });
    if (input) {
      input.addEventListener('input', function () {
        render(input.value);
      });
    }
  }

  /* ---------- Custom quote lookup (/pay/) ---------- */
  function setupPayLookup() {
    var form = document.querySelector('form[data-pay-form]');
    if (!form) return;
    var lang = form.getAttribute('data-locale') || 'en';
    var emailInput = form.querySelector('[name="email"]');
    var codeInput = form.querySelector('[name="code"]');
    var statusEl = document.querySelector('[data-pay-status]');
    var errorEl = document.querySelector('[data-pay-error]');
    var resultEl = document.querySelector('[data-pay-result]');
    if (!emailInput || !codeInput || !resultEl) return;
    var msg = {
      invalid: form.getAttribute('data-msg-invalid'),
      noMatch: form.getAttribute('data-msg-nomatch'),
      error: form.getAttribute('data-msg-error'),
      loading: form.getAttribute('data-msg-loading')
    };

    function setStatus(text) {
      if (!statusEl) return;
      statusEl.textContent = text || '';
      statusEl.classList.toggle('hidden', !text);
    }
    function setError(text) {
      if (!errorEl) return;
      errorEl.textContent = text || '';
      errorEl.classList.toggle('hidden', !text);
    }
    function toHex(buffer) {
      var bytes = new Uint8Array(buffer);
      var out = '';
      for (var i = 0; i < bytes.length; i++) out += ('0' + bytes[i].toString(16)).slice(-2);
      return out;
    }

    function render(quote, email) {
      var titleEl = resultEl.querySelector('[data-pay-title]');
      var notesEl = resultEl.querySelector('[data-pay-notes]');
      var amountEl = resultEl.querySelector('[data-pay-amount]');
      var expiresRow = resultEl.querySelector('[data-pay-expires-row]');
      var expiresEl = resultEl.querySelector('[data-pay-expires]');
      var linkEl = resultEl.querySelector('[data-pay-link]');
      if (titleEl) titleEl.textContent = quote.package_title || '';
      if (notesEl) {
        notesEl.textContent = quote.notes || '';
        notesEl.classList.toggle('hidden', !quote.notes);
      }
      if (amountEl) amountEl.textContent = quote.amount_display || '';
      if (expiresRow && expiresEl) {
        if (quote.expires_at) {
          var date = new Date(quote.expires_at);
          var dateLocales = { en: 'en-GB', ar: 'ar-EG', ms: 'ms-MY' };
          try {
            expiresEl.textContent = new Intl.DateTimeFormat(dateLocales[lang] || 'en-GB', {
              day: 'numeric',
              month: 'long',
              year: 'numeric'
            }).format(date);
          } catch (error) {
            expiresEl.textContent = date.toISOString().slice(0, 10);
          }
          expiresRow.classList.remove('hidden');
        } else {
          expiresRow.classList.add('hidden');
        }
      }
      if (linkEl) {
        var url = quote.stripe_payment_link;
        var separator = url.indexOf('?') === -1 ? '?' : '&';
        linkEl.setAttribute('href', url + separator + 'prefilled_email=' + encodeURIComponent(email));
      }
      resultEl.classList.remove('hidden');
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var email = String(emailInput.value || '').trim();
      var code = String(codeInput.value || '').trim();
      setError('');
      setStatus('');
      resultEl.classList.add('hidden');
      if (!email || !code) {
        setError(msg.invalid);
        return;
      }
      if (!window.crypto || !window.crypto.subtle) {
        setError(msg.error);
        return;
      }
      setStatus(msg.loading);
      var payload = new TextEncoder().encode(email.toLowerCase() + ':' + code.toUpperCase());
      window.crypto.subtle
        .digest('SHA-256', payload)
        .then(function (buffer) {
          var hash = toHex(buffer);
          return fetch('/data/quotes.json', { cache: 'no-store' })
            .then(function (response) {
              if (!response.ok) throw new Error('HTTP ' + response.status);
              return response.json();
            })
            .then(function (quotes) {
              var list = Array.isArray(quotes) ? quotes : [];
              var match = null;
              for (var i = 0; i < list.length; i++) {
                var q = list[i];
                if (!q || String(q.lookup_hash || '').toLowerCase() !== hash) continue;
                if (q.expires_at) {
                  var expires = new Date(q.expires_at).getTime();
                  if (!isNaN(expires) && expires <= Date.now()) continue;
                }
                if (
                  typeof q.stripe_payment_link !== 'string' ||
                  q.stripe_payment_link.indexOf('https://buy.stripe.com/') !== 0
                ) {
                  continue;
                }
                match = q;
                break;
              }
              setStatus('');
              if (!match) {
                setError(msg.noMatch);
                return;
              }
              render(match, email.toLowerCase());
            });
        })
        .catch(function () {
          setStatus('');
          setError(msg.error);
        });
    });
  }

  function init() {
    syncDocumentLocale();
    setupCurrency();
    setupHeroTabs();
    setupDropdowns();
    setupBookingPrefill();
    setupWaForms();
    setupConsultForm();
    setupConsultSuccess();
    setupPayLookup();
    setupSearch();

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
