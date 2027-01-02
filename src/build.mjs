#!/usr/bin/env node
// Static build for northstars.my.
// Generates the root language gate plus the full multi-page portal for /en/, /ar/ and /ms/,
// compiles the Tailwind stylesheet into assets/site.css and writes sitemap + search indexes.
// Usage: npm run build
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { CONSULTATION, CONTACT, PACKAGES, SHORT_TRIPS } from './content.mjs';
import { BASE_CURRENCY, CURRENCIES, DEFAULT_CURRENCY, formatPrice } from './currency.mjs';
import { BRANCHES, COUNTRIES, FAQ, SERVICES, TESTIMONIALS, TIPS } from './travel-data.mjs';
import { DEFAULT_LOCALE, LOCALE_CODES, LOCALES, SITE_ORIGIN, loc, pickLocalized } from './i18n.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = join(HERE, '..');

const OG_LOCALES = { en: 'en_US', ar: 'ar_AR', ms: 'ms_MY' };
const DATE_LOCALES = { en: 'en-GB', ar: 'ar-EG', ms: 'ms-MY' };
const PHONE_HTML = `<strong class="font-semibold text-ink"><bdi dir="ltr">${CONTACT.whatsappDisplay}</bdi></strong>`;

// Cache-busting: asset URLs get a content hash once Tailwind has compiled.
const VERSION_TOKEN = '__ASSET_VERSION__';
const asset = (file) => `/assets/${file}?v=${VERSION_TOKEN}`;

const RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2';
const LINK_FOCUS = `rounded-sm ${RING}`;
const BTN_BASE =
  'inline-flex items-center justify-center gap-2 rounded-full bg-orange-500 font-extrabold text-indigo-950 transition duration-200 hover:-translate-y-0.5 hover:bg-orange-400';
const BTN_HERO = `${BTN_BASE} px-6 py-3.5 text-sm shadow-md shadow-orange-500/30 hover:shadow-lg ${RING}`;
const BTN_SECONDARY = `inline-flex items-center justify-center gap-2 rounded-full border border-slate-400 bg-white px-5 py-3.5 text-sm font-extrabold text-indigo-900 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-orange-500 hover:shadow-md ${RING}`;
const BTN_CARD = `${BTN_BASE} mt-auto w-full px-5 py-3 text-sm shadow-sm hover:shadow-md ${RING}`;
const BTN_HEADER = `${BTN_BASE} px-4 py-2 text-[0.8125rem] shadow-sm hover:shadow-md ${RING}`;
const BTN_FLOAT = `${BTN_BASE} text-sm shadow-md shadow-orange-500/30 hover:shadow-lg ${RING}`;
const BTN_SMALL =
  'inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-bold text-indigo-900 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-500 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2';
const CARD =
  'rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md';
const EYEBROW_CLASS =
  'mb-3 inline-flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-[0.16em] text-indigo-900 rtl:normal-case rtl:tracking-normal';
const TXT_INPUT =
  'mt-1.5 w-full rounded-lg border border-slate-400 bg-white px-3.5 py-2.5 text-base text-slate-900 shadow-sm outline-none transition placeholder:text-slate-500 hover:border-slate-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 sm:text-sm';

function readJson(file) {
  return JSON.parse(readFileSync(file, 'utf8'));
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** Missing dictionary keys fall back to the English dictionary. */
function deepMerge(base, override) {
  if (Array.isArray(base) || Array.isArray(override)) {
    return Array.isArray(override) && override.length > 0 ? override : base;
  }
  if (isPlainObject(base) && isPlainObject(override)) {
    const merged = { ...base };
    for (const key of Object.keys(override)) {
      merged[key] = deepMerge(base[key], override[key]);
    }
    return merged;
  }
  return override === undefined || override === null || override === '' ? base : override;
}

function loadDictionary(locale) {
  const english = readJson(join(HERE, 'dictionaries', 'en.json'));
  if (locale === 'en') return english;
  return deepMerge(english, readJson(join(HERE, 'dictionaries', `${locale}.json`)));
}

function esc(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function waLink(message) {
  return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
}

/** Package CTAs go to the booking form first, with the chosen package pre-selected. */
function bookingHref(locale, packageName = '', destination = '') {
  const params = new URLSearchParams();
  if (packageName) params.set('package', packageName);
  if (destination) params.set('destination', destination);
  const query = params.toString();
  return `${pageUrl(locale, 'booking')}${query ? `?${query}` : ''}#booking-form`;
}

function pageUrl(locale, ...segments) {
  const rest = segments.filter(Boolean);
  return `/${locale}/${rest.length ? `${rest.join('/')}/` : ''}`;
}

function parseMoney(value) {
  return Number(String(value ?? '').replace(/[^0-9.]/g, '')) || 0;
}

/**
 * Prices are stored in MYR. The server-rendered default is SAR with RM in brackets;
 * app.js re-renders every [data-price-myr] node when the visitor picks another currency.
 */
function renderPrice(value, baseClass = 'text-slate-500') {
  const myr = parseMoney(value);
  const main = formatPrice(myr, DEFAULT_CURRENCY);
  const base = formatPrice(myr, BASE_CURRENCY);
  return `<span class="js-price" data-price-myr="${myr}" data-price-base-class="${esc(baseClass)}"><bdi dir="ltr">${esc(main)}</bdi> <span class="js-price-base text-xs font-semibold ${esc(baseClass)}"><bdi dir="ltr">(${esc(base)})</bdi></span></span>`;
}

function renderCurrencySwitcher(locale, dict, extraClass = '') {
  const options = CURRENCIES.map(
    (currency) =>
      `<option value="${currency.code}"${currency.code === DEFAULT_CURRENCY ? ' selected' : ''}>${esc(currency.name[locale] || currency.name.en)}</option>`
  ).join('');
  return `<label class="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm ${extraClass}" title="${esc(dict.currency.label)}">
          ${icon('globe', 'h-3.5 w-3.5 shrink-0 text-slate-500')}
          <span class="sr-only">${esc(dict.currency.label)}</span>
          <select data-currency-select class="min-w-0 flex-1 cursor-pointer appearance-none bg-transparent py-1 text-base font-bold text-slate-700 outline-none xl:text-xs" aria-label="${esc(dict.currency.label)}">${options}</select>
          <svg class="h-3.5 w-3.5 shrink-0 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
        </label>`;
}

function formatDate(dateStr, locale) {
  try {
    return new Intl.DateTimeFormat(DATE_LOCALES[locale] || 'en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date(`${dateStr}T00:00:00Z`));
  } catch {
    return dateStr;
  }
}

const ICONS = {
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  hotel: '<path d="M3 21V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16"/><path d="M16 8h2a2 2 0 0 1 2 2v11"/><path d="M3 21h18"/><path d="M7 7h2"/><path d="M7 11h2"/><path d="M11 7h1"/><path d="M11 11h1"/>',
  car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  map: '<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>',
  passport: '<path d="M2 5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"/><circle cx="12" cy="10" r="3"/><path d="M7 18h10"/><path d="M9 15h6"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  halal: '<path d="M12 2a10 10 0 1 0 10 10"/><path d="M12 6a6 6 0 1 0 6 6"/><path d="M17 3h4v4"/>',
  pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
  up: '<path d="m18 15-6-6-6 6"/>',
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'
};

function icon(name, cls = 'h-4 w-4') {
  return `<svg class="${cls} shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.map}</svg>`;
}

function renderEyebrow(text) {
  return `<p class="${EYEBROW_CLASS}">
              <span class="inline-block h-0.5 w-5 rounded-full bg-orange-500" aria-hidden="true"></span>${esc(text)}
            </p>`;
}

const US_FLAG_ICON = `<span class="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-black/5" aria-hidden="true"><svg class="h-full w-full" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="#FFFFFF"/><path d="M0 0h24v2H0zm0 4h24v2H0zm0 4h24v2H0zm0 4h24v2H0zm0 4h24v2H0zm0 4h24v2H0z" fill="#B22234"/><rect width="12" height="12" fill="#3C3B6E"/></svg></span>`;

function renderLanguageSwitcher(locale, dict, extraClass = '') {
  const options = LOCALE_CODES.map((code) => {
    const config = LOCALES[code];
    const active = code === locale;
    const base = `inline-flex items-center justify-center rounded-full min-h-[2.75rem] min-w-[2.75rem] px-3 py-2 text-xs font-bold transition-colors ${RING}`;
    let classes;
    if (code === 'en') {
      // English: crisp white pill, #B22234 red text/border (6.62:1 on white) and an inline US flag icon.
      classes = `${base} gap-1.5 border-[1.5px] border-[#B22234] bg-white font-extrabold text-[#B22234] shadow-sm hover:bg-red-50 ${active ? 'ring-2 ring-[#B22234]/40 ring-offset-1' : ''}`;
    } else if (active) {
      classes = `${base} bg-indigo-950 text-white`;
    } else {
      classes = `${base} text-slate-600 hover:text-ink`;
    }
    const current = active ? ' aria-current="page"' : '';
    const label = code === 'en' ? `${US_FLAG_ICON}<span>${esc(config.shortLabel)}</span>` : esc(config.shortLabel);
    return `<a class="${classes}" href="/${code}/" hreflang="${code}" lang="${code}" data-locale="${code}"${current} title="${esc(config.label)}">${label}</a>`;
  });
  const separator = '<span class="h-3.5 w-px bg-slate-200" aria-hidden="true"></span>';
  return `<div class="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-slate-200/80 bg-white p-1 shadow-sm ${extraClass}" role="group" aria-label="${esc(dict.language.label)}" dir="ltr">${options.join(separator)}</div>`;
}

/* ------------------------------------------------------------------ */
/* Layout: head, header, footer                                       */
/* ------------------------------------------------------------------ */

function alternateLinks(pathname) {
  const rest = pathname.replace(/^\/(en|ar|ms)(?=\/|$)/, '');
  return [
    ...LOCALE_CODES.map(
      (code) => `<link rel="alternate" hreflang="${code}" href="${SITE_ORIGIN}/${code}${rest}" />`
    ),
    `<link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}/${DEFAULT_LOCALE}${rest}" />`
  ].join('\n    ');
}

function renderHeader(locale, dict, active) {
  const t = dict.nav;
  const base = `/${locale}`;
  const navLink = (key, href, label) => {
    const isActive = active === key;
    const current = isActive ? 'bg-orange-500 text-indigo-950 shadow-sm' : 'text-indigo-100 hover:bg-white/10 hover:text-white';
    return `<a class="inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1.5 text-[0.8125rem] font-medium transition-colors duration-200 2xl:text-sm ${current} ${LINK_FOCUS}" href="${href}"${isActive ? ' aria-current="page"' : ''}>${esc(label)}</a>`;
  };
  const destinationThumbs = {
    malaysia: 'gallery/kuala-lumpur.webp',
    singapore: 'gallery/singapore.webp'
  };
  const thumbGradients = [
    'from-sky-100 to-sky-200',
    'from-orange-100 to-amber-200',
    'from-indigo-100 to-violet-200',
    'from-teal-100 to-emerald-200',
    'from-rose-100 to-pink-200'
  ];
  const countryItems = COUNTRIES.map((country, index) => {
    const thumbFile = destinationThumbs[country.slug];
    const thumb = thumbFile
      ? `<span class="block h-20 w-full overflow-hidden rounded-lg bg-sky-100"><img class="h-full w-full object-cover transition duration-300 group-hover/card:scale-105" src="${asset(thumbFile)}" width="180" height="80" loading="lazy" decoding="async" alt="" /></span>`
      : `<span class="grid h-20 w-full place-items-center rounded-lg bg-linear-to-br ${thumbGradients[index % thumbGradients.length]} text-3xl" aria-hidden="true">${country.flag}</span>`;
    return `<a class="group/card flex flex-col rounded-xl border border-transparent p-1.5 transition-colors duration-200 hover:border-orange-200 hover:bg-orange-50/70 ${LINK_FOCUS}" href="${pageUrl(locale, 'destinations', country.slug)}">${thumb}<span class="mt-1.5 px-0.5 text-sm font-bold text-slate-800 transition-colors duration-200 group-hover/card:text-orange-600">${esc(loc(country.name, locale))}</span></a>`;
  }).join('\n                ');

  const mobileLink = (key, href, label) => {
    const isActive = active === key;
    const current = isActive ? 'bg-mist text-indigo-900' : 'text-slate-700';
    return `<a class="block rounded-xl px-3 py-2.5 text-sm font-bold ${current} hover:bg-mist ${LINK_FOCUS}" href="${href}"${isActive ? ' aria-current="page"' : ''}>${esc(label)}</a>`;
  };
  const mobileLinks = [
    mobileLink('home', `${base}/`, t.home),
    mobileLink('destinations', `${base}/destinations/`, t.destinations),
    mobileLink('packages', `${base}/packages/`, t.packages),
    mobileLink('services', `${base}/services/`, t.services),
    mobileLink('tips', `${base}/tips/`, t.tips),
    mobileLink('testimonials', `${base}/testimonials/`, t.testimonials || 'Testimonials'),
    mobileLink('about', `${base}/about/`, t.about),
    mobileLink('consultation', `${base}/consultation/`, dict.pages.consultation.eyebrow),
    mobileLink('booking', `${base}/booking/`, t.booking),
    mobileLink('contact', `${base}/contact/`, t.contact),
    mobileLink('search', `${base}/search/`, t.search)
  ].join('\n                ');

  return `<header class="sticky top-0 z-50 bg-white/95 backdrop-blur-md">
      <div class="border-b border-slate-200/60 bg-slate-50/80 text-xs">
        <div class="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <a class="inline-flex shrink-0 items-center gap-2.5 rounded-full font-display text-base font-extrabold tracking-tight text-ink min-[400px]:text-lg ${LINK_FOCUS}" href="${base}/" aria-label="${esc(t.brand)}">
          <span class="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-slate-200/80 bg-white shadow-sm" aria-hidden="true">
            <img class="h-full w-full object-contain p-1" src="${asset('logo.png')}" width="40" height="36" alt="" />
          </span>
          <span class="hidden min-[320px]:inline">${esc(t.brand)}</span>
        </a>
        <div class="ms-auto flex shrink-0 items-center gap-1.5 sm:gap-2.5 lg:gap-2">
          <a class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-600 shadow-sm transition-colors hover:text-ink ${RING}" href="${base}/search/" aria-label="${esc(t.search)}">${icon('search', 'h-5 w-5')}</a>
          <div class="hidden lg:block">${renderLanguageSwitcher(locale, dict)}</div>
          <div class="hidden lg:block">${renderCurrencySwitcher(locale, dict)}</div>
          <div class="hidden shrink-0 sm:block"><a class="${BTN_HEADER} h-10 px-4" href="${base}/booking/">${esc(t.booking)}</a></div>
          <details class="relative lg:hidden" data-dropdown>
            <summary class="inline-flex h-11 cursor-pointer list-none items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3 text-xs font-bold text-indigo-900 shadow-sm ${LINK_FOCUS} [&::-webkit-details-marker]:hidden" aria-label="${esc(t.menu)}">
              ${icon('menu', 'h-4 w-4')}<span class="hidden min-[360px]:inline" aria-hidden="true">${esc(t.menu)}</span>
            </summary>
            <div class="absolute end-0 top-[calc(100%+0.75rem)] z-50 max-h-[calc(100dvh-5.5rem)] w-[min(21rem,calc(100vw-2rem))] overflow-y-auto overscroll-contain rounded-2xl border border-slate-200/80 bg-white p-2 shadow-xl">
              <nav aria-label="${esc(t.menu)}">
                ${mobileLinks}
              </nav>
              <div class="mt-2 grid gap-2 border-t border-slate-200/80 px-1 pb-1 pt-2">
                <div class="flex items-center justify-between gap-2 px-1">
                  <span class="text-xs font-bold text-slate-500">${esc(dict.language.label)}</span>
                  ${renderLanguageSwitcher(locale, dict)}
                </div>
                ${renderCurrencySwitcher(locale, dict, 'w-full justify-between')}
                <a class="${BTN_CARD} mt-1" href="${base}/booking/">${esc(t.booking)}</a>
              </div>
            </div>
          </details>
        </div>
        </div>
      </div>
      <nav class="hidden border-b border-indigo-900 bg-indigo-950 lg:block" aria-label="Main">
        <div class="mx-auto flex h-11 max-w-7xl items-center gap-x-1 px-4 sm:px-6 lg:px-8 2xl:gap-x-2">
          ${navLink('home', `${base}/`, t.home)}
          <details class="group relative" data-dropdown>
            <summary class="inline-flex cursor-pointer list-none items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[0.8125rem] font-medium transition-colors duration-200 2xl:text-sm ${active === 'destinations' ? 'bg-orange-500 text-indigo-950 shadow-sm' : 'text-indigo-100 hover:bg-white/10 hover:text-white'} ${LINK_FOCUS} [&::-webkit-details-marker]:hidden">
              ${esc(t.destinations)}
              <svg class="h-3.5 w-3.5 transition-transform duration-200 group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
            </summary>
            <div class="absolute start-0 top-[calc(100%+0.55rem)] z-50 max-h-[calc(100vh-8rem)] w-[44rem] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border border-slate-200/80 bg-white p-3 shadow-2xl shadow-slate-900/10">
              <div class="grid grid-cols-3 gap-1.5">
                ${countryItems}
              </div>
              <a class="mt-2.5 flex items-center justify-between rounded-xl bg-indigo-950 px-4 py-2.5 text-sm font-bold text-white transition-colors duration-200 hover:bg-indigo-900 ${LINK_FOCUS}" href="${base}/destinations/">${esc(t.allDestinations)} ${icon('arrow', 'h-4 w-4 rtl:-scale-x-100')}</a>
            </div>
          </details>
          ${navLink('packages', `${base}/packages/`, t.packages)}
          ${navLink('services', `${base}/services/`, t.services)}
          ${navLink('tips', `${base}/tips/`, t.tips)}
          ${navLink('testimonials', `${base}/testimonials/`, t.testimonials || 'Testimonials')}
          ${navLink('about', `${base}/about/`, t.about)}
          ${navLink('consultation', `${base}/consultation/`, dict.pages.consultation.eyebrow)}
          ${navLink('contact', `${base}/contact/`, t.contact)}
        </div>
      </nav>
    </header>`;
}

function renderFooter(locale, dict) {
  const t = dict.footer;
  const base = `/${locale}`;
  const helpLink = waLink(dict.common.tripPlanningMessage);
  const topCountries = COUNTRIES.slice(0, 6)
    .map(
      (c) =>
        `<li><a class="transition-colors hover:text-white ${LINK_FOCUS}" href="${pageUrl(locale, 'destinations', c.slug)}">${esc(loc(c.name, locale))}</a></li>`
    )
    .join('\n              ');
  const arrow = icon('arrow', 'h-3.5 w-3.5 rtl:-scale-x-100');
  return `<footer id="contact" class="relative overflow-hidden bg-indigo-950 text-indigo-100">
      <div class="pointer-events-none absolute -bottom-36 -end-28 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(80,173,229,0.28),transparent_65%)]" aria-hidden="true"></div>
      <div class="relative z-10 mx-auto grid max-w-6xl gap-10 px-4 pb-10 pt-14 sm:px-6 lg:grid-cols-[1.35fr_0.75fr_0.9fr_1.1fr] lg:px-8">
        <div>
          <h2 class="font-display text-2xl font-extrabold tracking-tight text-white">${esc(t.brand)}</h2>
          <p class="mt-1 text-indigo-200">${esc(t.tagline)}</p>
          <h3 class="mt-5 font-display text-base font-bold text-white">${esc(t.ceoName)}</h3>
          <p class="mt-0.5 text-sm text-indigo-200">${esc(t.ceoRole)}</p>
          <h3 class="mt-3 font-display text-base font-bold text-white">${esc(t.name)}</h3>
          <p class="mt-0.5 text-sm text-indigo-200">${esc(t.role)}</p>
        </div>
        <div>
          <h3 class="font-display text-base font-bold text-white">${esc(t.explore)}</h3>
          <ul class="mt-3 grid list-none gap-2 p-0 text-sm text-indigo-200">
            <li><a class="transition-colors hover:text-white ${LINK_FOCUS}" href="${base}/destinations/">${esc(dict.nav.destinations)}</a></li>
            <li><a class="transition-colors hover:text-white ${LINK_FOCUS}" href="${base}/packages/">${esc(dict.nav.packages)}</a></li>
            <li><a class="transition-colors hover:text-white ${LINK_FOCUS}" href="${base}/consultation/">${esc(dict.pages.consultation.eyebrow)}</a></li>
            <li><a class="transition-colors hover:text-white ${LINK_FOCUS}" href="${base}/services/">${esc(dict.nav.services)}</a></li>
            <li><a class="transition-colors hover:text-white ${LINK_FOCUS}" href="${base}/tips/">${esc(dict.nav.tips)}</a></li>
            <li><a class="transition-colors hover:text-white ${LINK_FOCUS}" href="${base}/testimonials/">${esc(dict.pages.testimonials.title)}</a></li>
            <li><a class="transition-colors hover:text-white ${LINK_FOCUS}" href="${base}/search/">${esc(dict.nav.search)}</a></li>
          </ul>
        </div>
        <div>
          <h3 class="font-display text-base font-bold text-white">${esc(dict.nav.destinations)}</h3>
          <ul class="mt-3 grid list-none gap-2 p-0 text-sm text-indigo-200">
            ${topCountries}
            <li><a class="inline-flex items-center gap-1 font-bold text-white transition-colors hover:text-orange-200 ${LINK_FOCUS}" href="${base}/destinations/">${esc(dict.nav.allDestinations)} ${arrow}</a></li>
          </ul>
        </div>
        <div>
          <h3 class="font-display text-base font-bold text-white">${esc(t.contact)}</h3>
          <p class="mt-3 text-sm">
            <a class="font-semibold text-white underline decoration-white/35 underline-offset-4 transition-colors hover:text-orange-200 focus-visible:ring-offset-indigo-950 ${LINK_FOCUS}" href="tel:+${CONTACT.phone}">${esc(t.phone)} <bdi dir="ltr">${esc(CONTACT.phoneDisplay)}</bdi></a>
          </p>
          <p class="mt-1 text-sm">
            <a class="font-semibold text-white underline decoration-white/35 underline-offset-4 transition-colors hover:text-orange-200 focus-visible:ring-offset-indigo-950 ${LINK_FOCUS}" href="${helpLink}" target="_blank" rel="noopener">${esc(t.whatsapp)} <bdi dir="ltr">${esc(CONTACT.whatsappDisplay)}</bdi></a>
          </p>
          <p class="mt-1 text-sm">
            <a class="font-semibold text-white underline decoration-white/35 underline-offset-4 transition-colors hover:text-orange-200 focus-visible:ring-offset-indigo-950 ${LINK_FOCUS}" href="mailto:${CONTACT.email}" dir="ltr">${esc(CONTACT.email)}</a>
          </p>
          <ul class="mt-4 grid list-none gap-1.5 p-0 text-sm text-indigo-200">
            <li><a class="transition-colors hover:text-white ${LINK_FOCUS}" href="${pageUrl(locale, 'about')}">${esc(dict.nav.about)}</a></li>
            <li><a class="transition-colors hover:text-white ${LINK_FOCUS}" href="${pageUrl(locale, 'booking')}">${esc(dict.nav.booking)}</a></li>
            <li><a class="transition-colors hover:text-white ${LINK_FOCUS}" href="${pageUrl(locale, 'contact')}">${esc(dict.nav.contact)}</a></li>
            <li><a class="transition-colors hover:text-white ${LINK_FOCUS}" href="${pageUrl(locale, 'privacy')}">${esc(t.privacy)}</a></li>
            <li><a class="transition-colors hover:text-white ${LINK_FOCUS}" href="${pageUrl(locale, 'terms')}">${esc(t.terms)}</a></li>
          </ul>
        </div>
      </div>
      <div class="relative z-10 border-t border-white/10">
        <div class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 pb-24 pt-5 text-xs text-indigo-300 sm:px-6 sm:pb-20 lg:px-8 lg:pb-5 lg:pe-52">
          <p>© ${new Date().getFullYear()} ${esc(t.brand)}. ${esc(t.rights)}</p>
          <p class="text-center text-[0.7rem] text-indigo-300 sm:text-end">${esc(dict.currency.note)}</p>
          <a class="inline-flex items-center gap-1.5 font-bold text-white ${LINK_FOCUS}" href="#top">${esc(dict.common.backToTop)} ${icon('up', 'h-3.5 w-3.5')}</a>
        </div>
      </div>
    </footer>`;
}

function renderShell({ locale, dict, active, title, description, canonicalPath, type = 'website', jsonLd = [], noindex = false, body }) {
  const dir = LOCALES[locale].dir;
  const canonical = `${SITE_ORIGIN}${canonicalPath}`;
  const robots = noindex ? '\n    <meta name="robots" content="noindex" />' : '';
  const helpLink = waLink(dict.common.tripPlanningMessage);
  const ldScripts = jsonLd
    .filter(Boolean)
    .map((schema) => `<script type="application/ld+json">${JSON.stringify(schema)}</script>`)
    .join('\n    ');

  return `<!doctype html>
<html lang="${locale}" dir="${dir}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />${robots}
    <link rel="canonical" href="${canonical}" />
    ${alternateLinks(canonicalPath)}
    <meta property="og:type" content="${type}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:locale" content="${OG_LOCALES[locale]}" />
    <meta property="og:site_name" content="North Star Travel" />
    <meta property="og:image" content="${SITE_ORIGIN}/assets/og-image.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="North Star Travel — Malaysia holiday packages, hotels and tours" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <meta name="twitter:image" content="${SITE_ORIGIN}/assets/og-image.jpg" />
    <link rel="icon" href="/favicon.ico?v=${VERSION_TOKEN}" sizes="any" />
    <link rel="icon" type="image/png" sizes="32x32" href="${asset('favicon-32.png')}" />
    <link rel="icon" type="image/png" sizes="192x192" href="${asset('favicon-192.png')}" />
    <link rel="apple-touch-icon" sizes="180x180" href="${asset('apple-touch-icon.png')}" />
    <link rel="stylesheet" href="${asset('site.css')}" />
    <script defer src="${asset('currency.js')}"></script>
    <script defer src="${asset('app.js')}"></script>
    ${ldScripts}
  </head>
  <body class="bg-paper font-sans text-slate-600 antialiased">
    <a class="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-indigo-950 focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg ${RING}" href="#main">${esc(dict.common.skipToContent)}</a>
    <span id="top" aria-hidden="true"></span>
    ${renderHeader(locale, dict, active)}
    <main id="main" tabindex="-1" class="relative isolate overflow-clip focus:outline-none">
      ${body}
    </main>
    ${renderFooter(locale, dict)}
    <aside class="fixed end-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 max-w-[calc(100vw-2rem)]" aria-label="${esc(dict.float.cta)}">
      <a class="${BTN_FLOAT} h-12 w-12 px-0 sm:h-auto sm:w-auto sm:px-5 sm:py-3" href="${helpLink}" target="_blank" rel="noopener" aria-label="${esc(dict.float.cta)}">${icon('chat', 'h-5 w-5')}<span class="hidden sm:inline" aria-hidden="true">${esc(dict.float.cta)}</span></a>
    </aside>
  </body>
</html>
`;
}

/* ------------------------------------------------------------------ */
/* Shared page blocks                                                 */
/* ------------------------------------------------------------------ */

function renderPageHero({ locale, dict, eyebrow, title, lead, crumbs = [], badge = '' }) {
  const crumbsHtml = crumbs.length
    ? `<nav class="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-500" aria-label="Breadcrumb">${crumbs
        .map((crumb, index) => {
          const sep = index > 0 ? '<span aria-hidden="true">/</span>' : '';
          return crumb.href
            ? `${sep}<a class="transition-colors hover:text-ink ${LINK_FOCUS}" href="${crumb.href}">${esc(crumb.label)}</a>`
            : `${sep}<span class="text-slate-600" aria-current="page">${esc(crumb.label)}</span>`;
        })
        .join('')}</nav>`
    : '';
  return `<section class="border-b border-slate-200/70 bg-gradient-to-b from-mist to-paper">
        <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          ${crumbsHtml}
          <div class="max-w-3xl">
            ${badge ? `<p class="mb-3 inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-600 shadow-sm"><span class="text-lg leading-none" aria-hidden="true">${badge}</span></p>` : renderEyebrow(eyebrow)}
            <h1 class="font-display text-3xl font-extrabold tracking-tight text-ink rtl:tracking-normal sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">${esc(title)}</h1>
            <p class="mt-4 max-w-prose text-base leading-relaxed text-slate-600 sm:text-lg">${esc(lead)}</p>
          </div>
        </div>
      </section>`;
}

function renderCtaBand(locale, dict, message, heading) {
  return `<section class="border-t border-slate-200/70 bg-indigo-950">
        <div class="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div>
            <h2 class="font-display text-2xl font-extrabold tracking-tight text-white rtl:tracking-normal sm:text-3xl">${esc(heading)}</h2>
            <p class="mt-2 max-w-prose text-sm text-indigo-200 sm:text-base">${esc(dict.hero.lead)}</p>
          </div>
          <div class="flex flex-wrap gap-3">
            <a class="${BTN_HERO}" href="${waLink(message)}" target="_blank" rel="noopener">${esc(dict.common.askOnWhatsApp)} ${icon('chat', 'h-4 w-4')}</a>
            <a class="inline-flex items-center justify-center rounded-full border border-white/25 px-6 py-3.5 text-sm font-extrabold text-white transition-colors hover:bg-white/10 ${RING}" href="${pageUrl(locale, 'booking')}">${esc(dict.nav.booking)}</a>
          </div>
        </div>
      </section>`;
}

function renderCardShell({ href, top, title, meta, children, cta }) {
  const inner = `<div class="relative flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white px-6 pb-6 pt-7 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md">
              ${top || '<span class="absolute inset-x-0 top-0 h-1.5 w-full rounded-t-2xl bg-linear-to-r from-sky-400 to-sky-300" aria-hidden="true"></span>'}
              <h3 class="font-display text-lg font-bold leading-snug tracking-tight text-ink rtl:tracking-normal">${esc(title)}</h3>
              ${meta ? `<p class="mb-3 mt-1 text-sm text-slate-500">${meta}</p>` : '<div class="mb-3"></div>'}
              <div class="flex flex-1 flex-col">
                ${children}
              </div>
              ${cta || ''}
            </div>`;
  if (href) {
    return `<a class="group block h-full rounded-2xl ${LINK_FOCUS}" href="${href}">${inner}</a>`;
  }
  return `<article class="h-full">${inner}</article>`;
}

function renderPackageCard(item, locale, dict) {
  const common = dict.common;
  const name = pickLocalized(item, 'name', locale);
  const route = pickLocalized(item, 'route', locale);
  const unit = pickLocalized(item, 'unit', locale);
  const tag = pickLocalized(item, 'tag', locale);
  const features = pickLocalized(item, 'features', locale);
  const malaysia = COUNTRIES.find((country) => country.slug === 'malaysia');
  const bookingUrl = bookingHref(locale, name, malaysia ? loc(malaysia.name, locale) : '');

  const ribbon = tag
    ? `<div class="absolute inset-x-0 -top-6 flex items-start"><b class="ms-6 rounded-t-xl bg-orange-500 px-3.5 py-1 text-xs font-semibold leading-4 text-indigo-950">${esc(tag)}</b></div><span class="absolute inset-x-0 top-0 h-1.5 w-full rounded-t-2xl bg-orange-500" aria-hidden="true"></span>`
    : `<span class="absolute inset-x-0 top-0 h-1.5 w-full rounded-t-2xl bg-linear-to-r from-sky-400 to-sky-300" aria-hidden="true"></span>`;

  return `<article class="relative flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white px-6 pb-6 pt-9 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md">
              ${ribbon}
              <h3 class="font-display text-xl font-bold leading-snug tracking-tight text-ink rtl:tracking-normal">${esc(name)}</h3>
              <p class="mb-4 mt-1 text-sm text-slate-500">${esc(route)}</p>
              <p class="mb-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 rounded-xl bg-slate-50 px-3.5 py-3">
                <small class="text-xs font-semibold text-slate-500">${esc(common.from)}</small>
                <strong class="font-display text-2xl font-extrabold tracking-tight text-ink">${renderPrice(item.price)}</strong>
                <small class="text-xs font-semibold text-slate-500">${esc(unit)}</small>
              </p>
              <ul class="mb-6 grid list-none gap-2.5 p-0">
                ${features
                  .map(
                    (feature) =>
                      `<li class="flex items-start gap-2.5 text-sm leading-relaxed text-slate-600"><span class="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sky-100 text-[0.65rem] font-extrabold text-sky-700" aria-hidden="true">✓</span><span>${esc(feature)}</span></li>`
                  )
                  .join('\n                ')}
              </ul>
              <a class="${BTN_CARD}" href="${esc(bookingUrl)}">${esc(common.ask)}</a>
            </article>`;
}

function renderOfferCard(country, offer, locale, dict) {
  const c = dict.pages.country;
  const title = loc(offer.title, locale);
  const includes = loc(offer.includes, locale);
  const bookingUrl = bookingHref(locale, title, loc(country.name, locale));
  const top = `<span class="absolute inset-x-0 top-0 h-1.5 w-full rounded-t-2xl bg-orange-500" aria-hidden="true"></span>`;
  return `<article class="relative flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white px-6 pb-6 pt-8 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-orange-400 hover:shadow-md">
              ${top}
              <p class="text-xs font-bold uppercase tracking-wide text-orange-700">${offer.days} ${esc(dict.common.day)} · ${offer.nights} ${esc(dict.common.night)}</p>
              <h3 class="mt-1.5 font-display text-lg font-bold leading-snug text-ink">${esc(title)}</h3>
              <p class="mt-3 flex flex-wrap items-baseline gap-x-2 rounded-xl bg-slate-50 px-3.5 py-2.5">
                <small class="text-xs font-semibold text-slate-500">${esc(dict.common.from)}</small>
                <strong class="font-display text-xl font-extrabold text-ink">${renderPrice(offer.price)}</strong>
                <small class="text-xs font-semibold text-slate-500">${esc(dict.common.forOne)}</small>
              </p>
              <p class="mt-3 flex-1 text-sm leading-relaxed text-slate-600">${esc(includes)}</p>
              <a class="${BTN_CARD}" href="${esc(bookingUrl)}">${esc(c.askOffer)}</a>
            </article>`;
}

function renderTipCard(tip, locale, dict) {
  const href = pageUrl(locale, 'tips', tip.slug);
  return `<article class="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md">
              <p class="inline-flex w-fit items-center gap-2 rounded-full bg-mist px-3 py-1 text-xs font-bold text-indigo-900">${esc(loc(tip.category, locale))}</p>
              <h3 class="mt-3 font-display text-lg font-bold leading-snug text-ink rtl:tracking-normal"><a class="transition-colors hover:text-indigo-900 ${LINK_FOCUS}" href="${href}">${esc(loc(tip.title, locale))}</a></h3>
              <p class="mt-2 flex-1 text-sm leading-relaxed text-slate-600">${esc(loc(tip.excerpt, locale))}</p>
              <p class="mt-4 flex items-center gap-3 text-xs font-semibold text-slate-500">
                <span>${esc(formatDate(tip.date, locale))}</span>
                <span aria-hidden="true">·</span>
                <span>${tip.read} ${esc(dict.common.minRead)}</span>
              </p>
              <a class="mt-4 inline-flex items-start gap-1.5 text-sm font-extrabold leading-snug text-indigo-900 ${LINK_FOCUS}" href="${href}">${esc(dict.common.readMore)}: ${esc(loc(tip.title, locale))} ${icon('arrow', 'mt-0.5 h-4 w-4 shrink-0 rtl:-scale-x-100')}</a>
            </article>`;
}

function renderTestimonialCard(t, locale) {
  const stars = '★'.repeat(t.rating) + '☆'.repeat(5 - t.rating);
  return `<figure class="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <p class="text-base tracking-wide text-orange-500" aria-label="${t.rating} / 5">${stars}</p>
              <blockquote class="mt-3 flex-1 text-[0.95rem] leading-relaxed text-slate-700">“${esc(loc(t.quote, locale))}”</blockquote>
              <figcaption class="mt-5 border-t border-slate-100 pt-4">
                <p class="font-display text-sm font-bold text-ink">${esc(t.name)}</p>
                <p class="text-xs text-slate-500">${esc(loc(t.from, locale))} · ${esc(loc(t.trip, locale))}</p>
              </figcaption>
            </figure>`;
}

function renderFaqList(locale) {
  return `<div class="grid gap-3">
            ${FAQ.map(
              (item) => `<details class="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <summary class="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold text-ink [&::-webkit-details-marker]:hidden">
                  <span>${esc(loc(item.q, locale))}</span>
                  <span class="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-mist text-indigo-900 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p class="mt-3 text-sm leading-relaxed text-slate-600">${esc(loc(item.a, locale))}</p>
              </details>`
            ).join('\n            ')}
          </div>`;
}

function renderHeroMiniCard(item, locale, dict) {
  const name = pickLocalized(item, 'name', locale);
  const route = pickLocalized(item, 'route', locale);
  const unit = pickLocalized(item, 'unit', locale);
  const tag = pickLocalized(item, 'tag', locale);
  return `<article class="relative flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
              ${tag ? `<span class="mb-2 inline-flex w-fit rounded-full bg-orange-500 px-2.5 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-wide text-indigo-950">${esc(tag)}</span>` : ''}
              <h3 class="font-display text-base font-bold leading-snug text-ink">${esc(name)}</h3>
              <p class="mt-1 text-xs leading-relaxed text-slate-500">${esc(route)}</p>
              <p class="mt-auto flex flex-wrap items-baseline gap-x-1.5 pt-3">
                <small class="text-[0.7rem] font-semibold text-slate-500">${esc(dict.common.from)}</small>
                <strong class="font-display text-xl font-extrabold text-ink">${renderPrice(item.price)}</strong>
                <small class="text-[0.7rem] font-semibold text-slate-500">${esc(unit)}</small>
              </p>
            </article>`;
}

/* ------------------------------------------------------------------ */
/* Home page (hero tabs + full sections)                              */
/* ------------------------------------------------------------------ */

function renderHeroPanel(key, content, active) {
  return `<section role="tabpanel" id="hero-panel-${key}" aria-labelledby="hero-tab-${key}" data-hero-panel="${key}" tabindex="0" class="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"${active ? '' : ' hidden'}>${content}</section>`;
}

function renderHeroJump(href, label) {
  return `<p class="mt-6 text-start">
              <a class="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-4 py-2 text-sm font-bold text-indigo-900 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-500 hover:shadow-md ${RING}" href="${href}">${esc(label)}</a>
            </p>`;
}

function renderCountryCard(country, locale, dict) {
  const name = loc(country.name, locale);
  const short = loc(country.short, locale);
  return `<a class="group flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-orange-400 hover:shadow-md ${LINK_FOCUS}" href="${pageUrl(locale, 'destinations', country.slug)}">
              <span class="grid h-11 w-11 place-items-center rounded-xl bg-mist text-2xl" aria-hidden="true">${country.flag}</span>
              <h3 class="mt-3 font-display text-lg font-bold text-ink">${esc(name)}</h3>
              <p class="mt-1 flex-1 text-sm leading-relaxed text-slate-600">${esc(short)}</p>
              <span class="mt-3 inline-flex items-center gap-1.5 text-sm font-extrabold text-indigo-900">${esc(dict.common.explore)} ${icon('arrow', 'h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5')}</span>
            </a>`;
}

function renderHomePage(locale) {
  const dict = loadDictionary(locale);
  const { meta, nav, hero, showcase, packages, shortTrips, destinations, booking, footer, float, common } = dict;
  const helpLink = waLink(common.tripPlanningMessage);
  const base = `/${locale}`;

  const packageCards = PACKAGES.map((item) => renderPackageCard(item, locale, dict)).join('\n            ');
  const shortTripCards = SHORT_TRIPS.map((item) => renderPackageCard(item, locale, dict)).join('\n            ');
  const countryCardsHero = COUNTRIES.slice(0, 6)
    .map((country) => renderCountryCard(country, locale, dict))
    .join('\n            ');
  const steps = booking.steps
    .map(
      (step, index) => `<li class="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <span class="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-linear-to-br from-indigo-800 to-sea font-display text-sm font-extrabold text-white shadow-sm" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
              <h3 class="mb-1.5 font-display text-lg font-bold tracking-tight text-ink rtl:tracking-normal">${esc(step.title)}</h3>
              <p class="text-sm leading-relaxed text-slate-600">${esc(step.body)}</p>
            </li>`
    )
    .join('\n            ');
  const warning = esc(booking.warning).replaceAll('{phone}', PHONE_HTML);
  const heroHighlights = (hero.highlights || [])
    .map(
      (item) =>
        `<li class="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm"><span class="text-orange-500" aria-hidden="true">✓</span>${esc(item)}</li>`
    )
    .join('\n            ');
  const arrowIcon = icon('arrow', 'h-[1.125rem] w-[1.125rem] rtl:-scale-x-100');

  const tabs = dict.heroTabs || {};
  const tabLabels = {
    overview: tabs.overview || 'Overview',
    gallery: tabs.gallery || 'Gallery',
    packages: tabs.packages || 'Packages',
    shortTrips: tabs.shortTrips || 'Quick escapes',
    destinations: tabs.destinations || 'Destinations',
    booking: tabs.booking || 'How to book',
    contact: tabs.contact || 'Contact'
  };
  const tabKeys = ['overview', 'gallery', 'packages', 'shortTrips', 'destinations', 'booking', 'contact'];
  const jumpLabel = tabs.jump || 'Jump to full section ↓';
  const tablistLabel = tabs.label || 'Page sections';
  const heroTabButtons = tabKeys
    .map((key, index) => {
      const selected = index === 0;
      const stateClasses = selected
        ? 'border-orange-500 bg-orange-500 text-indigo-950 shadow-sm'
        : 'border-transparent bg-transparent text-slate-600 hover:bg-sky-200/60 hover:text-sky-900';
      return `<button type="button" role="tab" id="hero-tab-${key}" aria-selected="${selected}" aria-controls="hero-panel-${key}" tabindex="${selected ? '0' : '-1'}" data-hero-tab="${key}" class="inline-flex shrink-0 snap-start items-center whitespace-nowrap rounded-full border px-4 py-2 text-sm font-bold transition-colors ${stateClasses} ${RING}">${esc(tabLabels[key])}</button>`;
    })
    .join('\n                ');

  const overviewContent = `<div class="grid items-center gap-10 text-center lg:grid-cols-[1.08fr_0.92fr] lg:gap-12 lg:text-start">
          <div class="order-2 animate-rise motion-reduce:animate-none lg:order-1">
            ${renderEyebrow(hero.eyebrow)}
            <h1 class="bg-linear-to-r from-ink via-[#2c3892] to-sea bg-clip-text pb-[0.08em] font-display text-[clamp(2.5rem,6vw,4.3rem)] font-extrabold leading-[1.05] tracking-[-0.035em] text-transparent rtl:bg-linear-to-l rtl:tracking-normal">${esc(hero.title)}</h1>
            <p class="mx-auto mt-5 max-w-prose text-lg leading-relaxed text-slate-600 sm:text-xl lg:mx-0">${esc(hero.lead)}</p>
            <p class="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <a class="${BTN_HERO}" href="${base}/packages/">${esc(hero.cta)}${arrowIcon}</a>
              <a class="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200/80 bg-white px-6 py-3.5 text-sm font-extrabold text-indigo-900 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-500 hover:shadow-md ${RING}" href="${base}/booking/">${esc(nav.booking)}</a>
            </p>
            <ul class="mt-6 flex list-none flex-wrap justify-center gap-2 p-0 lg:justify-start">
              ${heroHighlights}
            </ul>
          </div>
          <div class="relative isolate order-1 mx-auto grid aspect-square w-full max-w-[20rem] animate-rise place-items-center justify-self-center rounded-full border border-sky-300/40 bg-white p-[10%] shadow-[0_0_0_12px_rgba(232,245,254,0.85),0_36px_70px_-28px_rgba(29,35,82,0.45)] [animation-delay:80ms] motion-reduce:animate-none sm:max-w-[24rem] lg:order-2 lg:max-w-[27rem]">
            <span class="pointer-events-none absolute -inset-[7%] rounded-full border border-dashed border-sky-400/40" aria-hidden="true"></span>
            <span class="pointer-events-none absolute -inset-[16%] -z-10 rounded-full bg-[radial-gradient(circle,rgba(80,173,229,0.28),transparent_68%)] blur-md" aria-hidden="true"></span>
            <img class="h-auto w-full drop-shadow-[0_12px_18px_rgba(38,38,96,0.18)]" src="${asset('logo.png')}" width="560" height="502" alt="${esc(hero.logoAlt)}" />
          </div>
        </div>`;

  const galleryContent = `<div class="grid items-center gap-8 py-2 text-center lg:grid-cols-[0.9fr_1.1fr] lg:text-start">
          <div class="mx-auto max-w-2xl lg:mx-0">
            ${renderEyebrow(showcase.eyebrow)}
            <h2 class="font-display text-3xl font-extrabold tracking-tight text-ink rtl:tracking-normal sm:text-4xl">${esc(showcase.title)}</h2>
            <p class="mt-3 max-w-prose text-base leading-relaxed text-slate-600 sm:text-lg">${esc(showcase.lead)}</p>
            ${renderHeroJump('#gallery', jumpLabel)}
          </div>
          <figure class="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <img class="block h-auto w-full" src="${asset('malaysia-wonders.webp')}" width="1448" height="1086" loading="lazy" decoding="async" alt="${esc(showcase.alt)}" />
          </figure>
        </div>`;

  const heroCountryCards = COUNTRIES.slice(0, 12)
    .map(
      (country) => `<a class="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-500 hover:shadow-md ${LINK_FOCUS}" href="${pageUrl(locale, 'destinations', country.slug)}">
                <span class="text-xl" aria-hidden="true">${country.flag}</span>
                <span class="text-sm font-bold text-ink">${esc(loc(country.name, locale))}</span>
              </a>`
    )
    .join('\n            ');

  const packagesContent = `<div class="py-2">
          <div class="mx-auto max-w-2xl text-center lg:mx-0 lg:text-start">
            ${renderEyebrow(packages.eyebrow)}
            <h2 class="font-display text-3xl font-extrabold tracking-tight text-ink rtl:tracking-normal sm:text-4xl">${esc(packages.title)}</h2>
            <p class="mt-3 max-w-prose text-base leading-relaxed text-slate-600 sm:text-lg">${esc(packages.lead)}</p>
          </div>
          <div class="mt-6 grid gap-4 sm:grid-cols-3">
            ${PACKAGES.map((item) => renderHeroMiniCard(item, locale, dict)).join('\n                ')}
          </div>
          ${renderHeroJump('#packages', jumpLabel)}
        </div>`;

  const shortTripsContent = `<div class="py-2">
          <div class="mx-auto max-w-2xl text-center lg:mx-0 lg:text-start">
            ${renderEyebrow(shortTrips.eyebrow)}
            <h2 class="font-display text-3xl font-extrabold tracking-tight text-ink rtl:tracking-normal sm:text-4xl">${esc(shortTrips.title)}</h2>
          </div>
          <div class="mt-6 grid gap-4 sm:grid-cols-3">
            ${SHORT_TRIPS.map((item) => renderHeroMiniCard(item, locale, dict)).join('\n                ')}
          </div>
          ${renderHeroJump('#quick-escapes', jumpLabel)}
        </div>`;

  const destinationsContent = `<div class="py-2">
          <div class="mx-auto max-w-2xl text-center lg:mx-0 lg:text-start">
            ${renderEyebrow(destinations.eyebrow)}
            <h2 class="font-display text-3xl font-extrabold tracking-tight text-ink rtl:tracking-normal sm:text-4xl">${esc(destinations.title)}</h2>
            <p class="mt-3 max-w-prose text-base leading-relaxed text-slate-600 sm:text-lg">${esc(destinations.lead)}</p>
          </div>
          <div class="mt-6 grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
            ${heroCountryCards}
          </div>
          ${renderHeroJump('#destinations', jumpLabel)}
        </div>`;

  const bookingContent = `<div class="py-2">
          <div class="mx-auto max-w-2xl text-center lg:mx-0 lg:text-start">
            ${renderEyebrow(booking.eyebrow)}
            <h2 class="font-display text-3xl font-extrabold tracking-tight text-ink rtl:tracking-normal sm:text-4xl">${esc(booking.title)}</h2>
          </div>
          <ol class="mt-6 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
            ${steps}
          </ol>
          <p class="mt-5 max-w-prose rounded-xl border-s-4 border-orange-500 bg-slate-50 px-5 py-4 text-sm leading-relaxed text-slate-600 sm:text-base">${warning}</p>
          ${renderHeroJump('#booking', jumpLabel)}
        </div>`;

  const contactContent = `<div class="py-2">
          <div class="mx-auto max-w-2xl text-center lg:mx-0 lg:text-start">
            ${renderEyebrow(footer.brand)}
            <h2 class="font-display text-3xl font-extrabold tracking-tight text-ink rtl:tracking-normal sm:text-4xl">${esc(footer.contact)}</h2>
            <p class="mt-3 max-w-prose text-base leading-relaxed text-slate-600 sm:text-lg">${esc(footer.tagline)}</p>
          </div>
          <div class="mt-6 grid gap-4 sm:grid-cols-3">
            <div class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <h3 class="font-display text-base font-bold text-ink">${esc(footer.ceoName)}</h3>
              <p class="mt-1 text-sm text-slate-600">${esc(footer.ceoRole)}</p>
            </div>
            <div class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <h3 class="font-display text-base font-bold text-ink">${esc(footer.name)}</h3>
              <p class="mt-1 text-sm text-slate-600">${esc(footer.role)}</p>
            </div>
            <div class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <a class="block text-sm font-semibold text-indigo-900 underline decoration-indigo-900/30 underline-offset-4 ${LINK_FOCUS}" href="tel:+${CONTACT.phone}">${esc(footer.phone)} <bdi dir="ltr">${esc(CONTACT.phoneDisplay)}</bdi></a>
              <a class="mt-2 block text-sm font-semibold text-indigo-900 underline decoration-indigo-900/30 underline-offset-4 ${LINK_FOCUS}" href="${helpLink}" target="_blank" rel="noopener">${esc(footer.whatsapp)} <bdi dir="ltr">${esc(CONTACT.whatsappDisplay)}</bdi></a>
              <a class="mt-2 block text-sm font-semibold text-indigo-900 underline decoration-indigo-900/30 underline-offset-4 ${LINK_FOCUS}" href="mailto:${CONTACT.email}" dir="ltr">${esc(CONTACT.email)}</a>
            </div>
          </div>
          ${renderHeroJump('#contact', jumpLabel)}
        </div>`;

  const heroPanels = [
    ['overview', overviewContent],
    ['gallery', galleryContent],
    ['packages', packagesContent],
    ['shortTrips', shortTripsContent],
    ['destinations', destinationsContent],
    ['booking', bookingContent],
    ['contact', contactContent]
  ]
    .map(([key, content]) => renderHeroPanel(key, content, key === 'overview'))
    .join('\n            ');

  const servicesPreview = SERVICES.slice(0, 4)
    .map(
      (service) => `<article class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <span class="grid h-10 w-10 place-items-center rounded-xl bg-mist text-indigo-900">${icon(service.icon, 'h-5 w-5')}</span>
              <h3 class="mt-3 font-display text-base font-bold text-ink">${esc(loc(service.title, locale))}</h3>
              <p class="mt-1.5 text-sm leading-relaxed text-slate-600">${esc(loc(service.body, locale))}</p>
            </article>`
    )
    .join('\n            ');

  const tipsPreview = TIPS.slice(0, 3)
    .map((tip) => renderTipCard(tip, locale, dict))
    .join('\n            ');

  const testimonialsPreview = TESTIMONIALS.slice(0, 2)
    .map((t) => renderTestimonialCard(t, locale))
    .join('\n            ');

  const servicesOverview = `<section id="services-preview" class="bg-mist">
        <div class="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div class="flex flex-wrap items-end justify-between gap-4">
            <div class="max-w-2xl">
              ${renderEyebrow(dict.pages.services.eyebrow)}
              <h2 class="font-display text-3xl font-extrabold tracking-tight text-ink rtl:tracking-normal sm:text-4xl">${esc(dict.pages.services.title)}</h2>
              <p class="mt-3 max-w-prose text-base leading-relaxed text-slate-600 sm:text-lg">${esc(dict.pages.services.lead)}</p>
            </div>
            <a class="${BTN_SMALL}" href="${base}/services/">${esc(common.viewDetails)} ${icon('arrow', 'h-3.5 w-3.5 rtl:-scale-x-100')}</a>
          </div>
          <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            ${servicesPreview}
          </div>
        </div>
      </section>`;

  const tipsOverview = `<section id="tips-preview">
        <div class="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div class="flex flex-wrap items-end justify-between gap-4">
            <div class="max-w-2xl">
              ${renderEyebrow(dict.pages.tips.eyebrow)}
              <h2 class="font-display text-3xl font-extrabold tracking-tight text-ink rtl:tracking-normal sm:text-4xl">${esc(dict.pages.tips.title)}</h2>
              <p class="mt-3 max-w-prose text-base leading-relaxed text-slate-600 sm:text-lg">${esc(dict.pages.tips.lead)}</p>
            </div>
            <a class="${BTN_SMALL}" href="${base}/tips/">${esc(common.viewDetails)} ${icon('arrow', 'h-3.5 w-3.5 rtl:-scale-x-100')}</a>
          </div>
          <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            ${tipsPreview}
          </div>
        </div>
      </section>`;

  const testimonialsOverview = `<section id="testimonials-preview" class="bg-mist">
        <div class="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div class="flex flex-wrap items-end justify-between gap-4">
            <div class="max-w-2xl">
              ${renderEyebrow(dict.pages.testimonials.eyebrow)}
              <h2 class="font-display text-3xl font-extrabold tracking-tight text-ink rtl:tracking-normal sm:text-4xl">${esc(dict.pages.testimonials.title)}</h2>
              <p class="mt-3 max-w-prose text-base leading-relaxed text-slate-600 sm:text-lg">${esc(dict.pages.testimonials.lead)}</p>
            </div>
            <a class="${BTN_SMALL}" href="${base}/testimonials/">${esc(common.viewDetails)} ${icon('arrow', 'h-3.5 w-3.5 rtl:-scale-x-100')}</a>
          </div>
          <div class="mt-8 grid gap-6 sm:grid-cols-2">
            ${testimonialsPreview}
          </div>
        </div>
      </section>`;

  const body = `<section class="relative overflow-hidden" id="hero">
        <div class="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(620px_420px_at_88%_22%,rgba(56,189,248,0.24),transparent_65%),radial-gradient(520px_360px_at_2%_84%,rgba(244,134,19,0.16),transparent_70%),radial-gradient(420px_300px_at_46%_-4%,rgba(99,102,241,0.12),transparent_72%)]" aria-hidden="true"></div>
        <div class="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.08)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]" aria-hidden="true"></div>
        <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div data-hero-tabs>
            <div role="tablist" aria-label="${esc(tablistLabel)}" class="no-scrollbar flex w-fit max-w-full snap-x items-center gap-1 overflow-x-auto rounded-2xl border-2 border-sky-300 bg-sky-100/80 p-1.5 shadow-sm backdrop-blur-md">
              ${heroTabButtons}
            </div>
            <div data-hero-stage class="relative mt-6 min-h-[30rem] sm:min-h-[34rem]">
              ${heroPanels}
            </div>
          </div>
        </div>
      </section>
      <section id="gallery">
        <div class="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div class="max-w-2xl">
            ${renderEyebrow(showcase.eyebrow)}
            <h2 class="font-display text-3xl font-extrabold tracking-tight text-ink rtl:tracking-normal sm:text-4xl">${esc(showcase.title)}</h2>
            <p class="mt-3 max-w-prose text-base leading-relaxed text-slate-600 sm:text-lg">${esc(showcase.lead)}</p>
          </div>
          <figure class="mt-9 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
            <img class="block h-auto w-full" src="${asset('malaysia-wonders.webp')}" width="1448" height="1086" loading="lazy" decoding="async" alt="${esc(showcase.alt)}" />
          </figure>
        </div>
      </section>
      <section id="packages" class="bg-mist">
        <div class="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div class="max-w-2xl">
            ${renderEyebrow(packages.eyebrow)}
            <h2 class="font-display text-3xl font-extrabold tracking-tight text-ink rtl:tracking-normal sm:text-4xl">${esc(packages.title)}</h2>
            <p class="mt-3 max-w-prose text-base leading-relaxed text-slate-600 sm:text-lg">${esc(packages.lead)}</p>
          </div>
          <div class="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            ${packageCards}
          </div>
        </div>
      </section>
      <section id="quick-escapes">
        <div class="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div class="max-w-2xl">
            ${renderEyebrow(shortTrips.eyebrow)}
            <h2 class="font-display text-3xl font-extrabold tracking-tight text-ink rtl:tracking-normal sm:text-4xl">${esc(shortTrips.title)}</h2>
          </div>
          <div class="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            ${shortTripCards}
          </div>
        </div>
      </section>
      <section id="destinations" class="bg-mist">
        <div class="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div class="max-w-2xl">
            ${renderEyebrow(destinations.eyebrow)}
            <h2 class="font-display text-3xl font-extrabold tracking-tight text-ink rtl:tracking-normal sm:text-4xl">${esc(destinations.title)}</h2>
            <p class="mt-3 max-w-prose text-base leading-relaxed text-slate-600 sm:text-lg">${esc(destinations.lead)}</p>
          </div>
          <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            ${COUNTRIES.map((country) => renderCountryCard(country, locale, dict)).join('\n            ')}
          </div>
          <p class="mt-6"><a class="${BTN_SMALL}" href="${base}/destinations/">${esc(nav.allDestinations)} ${icon('arrow', 'h-3.5 w-3.5 rtl:-scale-x-100')}</a></p>
        </div>
      </section>
      ${renderConsultationBand(locale, dict)}
      ${servicesOverview}
      ${tipsOverview}
      ${testimonialsOverview}
      <section id="booking">
        <div class="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div class="max-w-2xl">
            ${renderEyebrow(booking.eyebrow)}
            <h2 class="font-display text-3xl font-extrabold tracking-tight text-ink rtl:tracking-normal sm:text-4xl">${esc(booking.title)}</h2>
          </div>
          <ol class="mt-9 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
            ${steps}
          </ol>
          <p class="mt-8 max-w-prose rounded-xl border-s-4 border-orange-500 bg-slate-50 px-5 py-4 text-sm leading-relaxed text-slate-600 sm:text-base">${warning}</p>
        </div>
      </section>
      ${renderCtaBand(locale, dict, common.tripPlanningMessage, booking.title)}`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'TravelAgency',
      name: 'North Star Travel',
      url: `${SITE_ORIGIN}/${locale}/`,
      telephone: `+${CONTACT.phone}`,
      email: CONTACT.email,
      areaServed: 'Malaysia'
    }
  ];

  return renderShell({
    locale,
    dict,
    active: 'home',
    title: meta.title,
    description: meta.description,
    canonicalPath: `/${locale}/`,
    jsonLd,
    body
  });
}

/* ------------------------------------------------------------------ */
/* Destinations                                                       */
/* ------------------------------------------------------------------ */

function countryCrumbs(locale, dict, country, leaf) {
  return [
    { label: dict.common.home, href: `/${locale}/` },
    { label: dict.nav.destinations, href: `/${locale}/destinations/` },
    leaf ? { label: loc(country.name, locale), href: pageUrl(locale, 'destinations', country.slug) } : { label: loc(country.name, locale) },
    ...(leaf ? [{ label: leaf }] : [])
  ];
}

function renderCountrySubnav(locale, dict, country, activeKey) {
  const c = dict.pages.country;
  const items = [
    ['overview', '', c.overview],
    ['cities', 'cities', c.cities],
    ['attractions', 'attractions', c.attractions],
    ['hotels', 'hotels', c.hotels],
    ['restaurants', 'restaurants', c.restaurants],
    ['malls', 'malls', c.malls],
    ['weather', 'weather', c.weather],
    ['offers', 'offers', c.offers]
  ];
  return `<nav class="flex flex-wrap gap-2" aria-label="${esc(loc(country.name, locale))}">
          ${items
            .map(([key, seg, label]) => {
              const active = key === activeKey;
              const classes = active
                ? 'border-indigo-950 bg-indigo-950 text-white'
                : 'border-slate-200/80 bg-white text-slate-600 hover:text-ink hover:border-orange-500';
              return `<a class="inline-flex items-center rounded-full border px-4 py-2 text-sm font-bold shadow-sm transition-colors ${classes} ${LINK_FOCUS}" href="${pageUrl(locale, 'destinations', country.slug, seg)}"${active ? ' aria-current="page"' : ''}>${esc(label)}</a>`;
            })
            .join('\n          ')}
        </nav>`;
}

function renderDestinationsIndex(locale) {
  const dict = loadDictionary(locale);
  const p = dict.pages.destinations;
  const body = `${renderPageHero({
    locale,
    dict,
    eyebrow: p.eyebrow,
    title: p.title,
    lead: p.lead,
    crumbs: [
      { label: dict.common.home, href: `/${locale}/` },
      { label: p.title }
    ]
  })}
      <section>
        <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <h2 class="sr-only">${esc(p.title)}</h2>
          <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            ${COUNTRIES.map((country) => renderCountryCard(country, locale, dict)).join('\n            ')}
          </div>
        </div>
      </section>
      ${renderCtaBand(locale, dict, dict.common.tripPlanningMessage, dict.hero.cta)}`;
  return renderShell({
    locale,
    dict,
    active: 'destinations',
    title: `${p.title} · North Star Travel`,
    description: p.lead,
    canonicalPath: pageUrl(locale, 'destinations'),
    body
  });
}

function renderCountryPage(country, locale, view = 'overview') {
  const dict = loadDictionary(locale);
  const c = dict.pages.country;
  const base = pageUrl(locale, 'destinations', country.slug);
  const name = loc(country.name, locale);
  const summary = loc(country.summary, locale);
  const short = loc(country.short, locale);
  const cityName = (slug) => {
    const found = country.cities.find((item) => item.slug === slug);
    return found ? loc(found.name, locale) : slug;
  };
  const askMsg = (what) => `${dict.common.tripPlanningMessage}\n${name} — ${what}`;

  const leafTitle = {
    overview: null,
    cities: c.cities,
    attractions: c.attractions,
    hotels: c.hotels,
    restaurants: c.restaurants,
    malls: c.malls,
    weather: c.weather,
    offers: c.offers
  }[view];
  const leafLead = {
    overview: short,
    cities: c.citiesLead,
    attractions: c.attractionsLead,
    hotels: c.hotelsLead,
    restaurants: c.restaurantsLead,
    malls: c.mallsLead,
    weather: c.weatherLead,
    offers: c.offersLead
  }[view];
  const pageTitle = view === 'overview' ? `${name} — ${dict.pages.destinations.title}` : `${name} — ${leafTitle}`;
  const pageDesc = view === 'overview' ? summary : `${name} — ${leafLead}`;

  const subnav = renderCountrySubnav(locale, dict, country, view);

  let content = '';

  if (view === 'overview') {
    const facts = [
      [icon('calendar', 'h-5 w-5'), c.bestTime, loc(country.bestTime, locale)],
      [icon('wallet', 'h-5 w-5'), c.currency, loc(country.currency, locale)],
      [icon('globe', 'h-5 w-5'), c.language, loc(country.language, locale)],
      [icon('passport', 'h-5 w-5'), c.visa, loc(country.visa, locale)]
    ]
      .map(
        ([ic, label, value]) => `<div class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <p class="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-slate-500">${ic}${esc(label)}</p>
                <p class="mt-2 text-sm font-semibold leading-relaxed text-ink">${esc(value)}</p>
              </div>`
      )
      .join('\n              ');

    const cityCards = country.cities
      .map(
        (city) => `<a class="group block rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-400 hover:shadow-md ${LINK_FOCUS}" href="${base}cities/">
                <h3 class="font-display text-base font-bold text-ink">${esc(loc(city.name, locale))}</h3>
                <p class="mt-1 text-sm leading-relaxed text-slate-600">${esc(loc(city.blurb, locale))}</p>
              </a>`
      )
      .join('\n              ');

    const attractionCards = country.attractions
      .slice(0, 4)
      .map(
        (attraction) => `<article class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <p class="text-xs font-bold text-orange-700">${esc(cityName(attraction.city))}</p>
                <h3 class="mt-1 font-display text-base font-bold text-ink">${esc(loc(attraction.name, locale))}</h3>
                <p class="mt-1.5 text-sm leading-relaxed text-slate-600">${esc(loc(attraction.desc, locale))}</p>
              </article>`
      )
      .join('\n              ');

    const offers = country.offers || [];
    const offersBlock =
      country.slug === 'malaysia'
        ? `<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">${PACKAGES.map((item) => renderPackageCard(item, locale, dict)).join('\n              ')}</div>`
        : offers.length
          ? `<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">${offers.map((offer) => renderOfferCard(country, offer, locale, dict)).join('\n              ')}</div>`
          : `<p class="rounded-2xl border border-slate-200/80 bg-white p-5 text-sm text-slate-600 shadow-sm">${esc(c.offersLead)}</p>`;

    const weatherRows = country.weather
      .slice(0, 3)
      .map(
        (row) => `<tr class="border-t border-slate-100">
                  <td class="px-4 py-3 font-semibold text-ink">${esc(cityName(row.city))}</td>
                  <td class="px-4 py-3"><bdi dir="ltr">${esc(row.high)}</bdi> / <bdi dir="ltr">${esc(row.low)}</bdi></td>
                  <td class="px-4 py-3 text-slate-600">${esc(loc(row.note, locale))}</td>
                </tr>`
      )
      .join('\n                ');

    content = `<section>
          <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            ${subnav}
          </div>
        </section>
        <section>
          <div class="mx-auto max-w-6xl px-4 pb-4 sm:px-6 lg:px-8">
            <div class="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
              <h2 class="font-display text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${esc(c.overview)}</h2>
              <p class="mt-3 max-w-prose text-base leading-relaxed text-slate-600">${esc(summary)}</p>
              <h3 class="mt-8 font-display text-lg font-extrabold text-ink">${esc(c.quickFacts)}</h3>
              <div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              ${facts}
              </div>
            </div>
          </div>
        </section>
        <section>
          <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <div class="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 class="font-display text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${esc(c.cities)}</h2>
                <p class="mt-1 text-sm text-slate-600">${esc(c.citiesLead)}</p>
              </div>
              <a class="${BTN_SMALL}" href="${base}cities/">${esc(dict.common.viewDetails)} ${icon('arrow', 'h-3.5 w-3.5 rtl:-scale-x-100')}</a>
            </div>
            <div class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              ${cityCards}
            </div>
          </div>
        </section>
        <section class="bg-mist">
          <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <div class="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 class="font-display text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${esc(c.attractions)}</h2>
                <p class="mt-1 text-sm text-slate-600">${esc(c.attractionsLead)}</p>
              </div>
              <a class="${BTN_SMALL}" href="${base}attractions/">${esc(dict.common.viewDetails)} ${icon('arrow', 'h-3.5 w-3.5 rtl:-scale-x-100')}</a>
            </div>
            <div class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              ${attractionCards}
            </div>
          </div>
        </section>
        <section>
          <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <h2 class="font-display text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${esc(c.offers)}</h2>
            <p class="mt-1 text-sm text-slate-600">${esc(c.offersLead)}</p>
            <div class="mt-5">
              ${offersBlock}
            </div>
            <p class="mt-5"><a class="${BTN_SMALL}" href="${base}offers/">${esc(c.viewAllOffers)} ${icon('arrow', 'h-3.5 w-3.5 rtl:-scale-x-100')}</a></p>
          </div>
        </section>
        <section class="bg-mist">
          <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <h2 class="font-display text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${esc(c.weather)}</h2>
            <p class="mt-1 text-sm text-slate-600">${esc(c.weatherLead)}</p>
            <div class="mt-5 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm" role="region" aria-label="${esc(c.weather)}" tabindex="0">
              <table class="w-full min-w-[34rem] text-start text-sm">
                <thead class="bg-slate-50 text-start text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  <tr><th class="px-4 py-3 text-start">${esc(c.city)}</th><th class="px-4 py-3 text-start">°C</th><th class="px-4 py-3 text-start">${esc(c.weather)}</th></tr>
                </thead>
                <tbody>
                ${weatherRows}
                </tbody>
              </table>
            </div>
          </div>
        </section>
        <section>
          <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <h2 class="font-display text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${esc(c.otherDestinations)}</h2>
            <div class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              ${COUNTRIES.filter((item) => item.slug !== country.slug)
                .slice(0, 8)
                .map(
                  (item) => `<a class="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-sm font-bold text-ink shadow-sm transition hover:-translate-y-0.5 hover:border-orange-500 hover:shadow-md ${LINK_FOCUS}" href="${pageUrl(locale, 'destinations', item.slug)}"><span class="text-xl" aria-hidden="true">${item.flag}</span>${esc(loc(item.name, locale))}</a>`
                )
                .join('\n              ')}
            </div>
          </div>
        </section>
        ${renderCtaBand(locale, dict, askMsg(name), name)}`;
  } else if (view === 'cities') {
    const cards = country.cities
      .map(
        (city) => `<article class="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <h3 class="font-display text-xl font-bold text-ink">${esc(loc(city.name, locale))}</h3>
              <p class="mt-2 flex-1 text-sm leading-relaxed text-slate-600">${esc(loc(city.blurb, locale))}</p>
              <a class="${BTN_CARD}" href="${waLink(askMsg(loc(city.name, locale)))}" target="_blank" rel="noopener">${esc(c.askAttraction)}</a>
            </article>`
      )
      .join('\n            ');
    const cityHotels = country.cities
      .map((city) => {
        const hotels = country.hotels.filter((h) => h.city === city.slug);
        if (!hotels.length) return '';
        return `<div class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <h3 class="font-display text-lg font-bold text-ink">${esc(loc(city.name, locale))}</h3>
                <ul class="mt-3 grid list-none gap-2 p-0 text-sm text-slate-600">
                  ${hotels.map((h) => `<li class="flex items-start justify-between gap-3"><span>${esc(loc(h.name, locale))}</span><span class="shrink-0 text-xs font-bold text-orange-700">${'★'.repeat(h.stars)}</span></li>`).join('')}
                </ul>
              </div>`;
      })
      .join('\n            ');
    content = `<section>
          <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            ${subnav}
            <h2 class="sr-only">${esc(leafTitle)}</h2>
            <div class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              ${cards}
            </div>
          </div>
        </section>
        <section class="bg-mist">
          <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <h2 class="font-display text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${esc(c.hotels)}</h2>
            <div class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              ${cityHotels}
            </div>
          </div>
        </section>
        ${renderCtaBand(locale, dict, askMsg(c.cities), c.cities)}`;
  } else if (view === 'attractions') {
    const cards = country.attractions
      .map(
        (attraction) => `<article class="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <p class="text-xs font-bold uppercase tracking-wide text-orange-700">${esc(cityName(attraction.city))}</p>
              <h3 class="mt-1 font-display text-lg font-bold leading-snug text-ink">${esc(loc(attraction.name, locale))}</h3>
              <p class="mt-2 flex-1 text-sm leading-relaxed text-slate-600">${esc(loc(attraction.desc, locale))}</p>
              <a class="${BTN_CARD}" href="${waLink(askMsg(loc(attraction.name, locale)))}" target="_blank" rel="noopener">${esc(c.askAttraction)}</a>
            </article>`
      )
      .join('\n            ');
    content = `<section>
          <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            ${subnav}
            <h2 class="sr-only">${esc(leafTitle)}</h2>
            <div class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              ${cards}
            </div>
          </div>
        </section>
        ${renderCtaBand(locale, dict, askMsg(c.attractions), c.attractions)}`;
  } else if (view === 'hotels') {
    const cards = country.hotels
      .map(
        (hotel) => `<article class="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <p class="text-xs font-bold text-orange-700">${esc(cityName(hotel.city))}</p>
              <h3 class="mt-1 font-display text-lg font-bold leading-snug text-ink">${esc(loc(hotel.name, locale))}</h3>
              <p class="mt-1 text-sm text-orange-500" aria-label="${hotel.stars} ${esc(dict.common.stars)}">${'★'.repeat(hotel.stars)}</p>
              <p class="mt-2 flex-1 text-sm leading-relaxed text-slate-600">${esc(loc(hotel.area, locale))}</p>
              <a class="${BTN_CARD}" href="${waLink(askMsg(loc(hotel.name, locale)))}" target="_blank" rel="noopener">${esc(c.askHotel)}</a>
            </article>`
      )
      .join('\n            ');
    content = `<section>
          <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            ${subnav}
            <h2 class="sr-only">${esc(leafTitle)}</h2>
            <div class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              ${cards}
            </div>
          </div>
        </section>
        ${renderCtaBand(locale, dict, askMsg(c.hotels), c.hotels)}`;
  } else if (view === 'restaurants') {
    const cards = country.restaurants
      .map(
        (restaurant) => `<article class="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <p class="text-xs font-bold text-orange-700">${esc(cityName(restaurant.city))} · ${esc(loc(restaurant.cuisine, locale))}</p>
              <h3 class="mt-1 font-display text-lg font-bold leading-snug text-ink">${esc(loc(restaurant.name, locale))}</h3>
              <a class="${BTN_CARD} mt-5" href="${waLink(askMsg(loc(restaurant.name, locale)))}" target="_blank" rel="noopener">${esc(c.askRestaurant)}</a>
            </article>`
      )
      .join('\n            ');
    content = `<section>
          <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            ${subnav}
            <h2 class="sr-only">${esc(leafTitle)}</h2>
            <div class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              ${cards}
            </div>
          </div>
        </section>
        ${renderCtaBand(locale, dict, askMsg(c.restaurants), c.restaurants)}`;
  } else if (view === 'malls') {
    const mallCards = country.malls.length
      ? country.malls
          .map(
            (mall) => `<article class="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <p class="text-xs font-bold text-orange-700">${esc(cityName(mall.city))}</p>
              <h3 class="mt-1 font-display text-lg font-bold leading-snug text-ink">${esc(loc(mall.name, locale))}</h3>
            </article>`
          )
          .join('\n            ')
      : `<p class="rounded-2xl border border-slate-200/80 bg-white p-6 text-sm text-slate-600 shadow-sm">${esc(c.offersLead)}</p>`;
    content = `<section>
          <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            ${subnav}
            <h2 class="sr-only">${esc(leafTitle)}</h2>
            <div class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              ${mallCards}
            </div>
          </div>
        </section>
        ${renderCtaBand(locale, dict, askMsg(c.malls), c.malls)}`;
  } else if (view === 'weather') {
    const rows = country.weather
      .map(
        (row) => `<tr class="border-t border-slate-100">
              <td class="px-4 py-3 font-semibold text-ink">${esc(cityName(row.city))}</td>
              <td class="px-4 py-3"><bdi dir="ltr">${esc(row.high)}</bdi></td>
              <td class="px-4 py-3"><bdi dir="ltr">${esc(row.low)}</bdi></td>
              <td class="px-4 py-3 text-slate-600">${esc(loc(row.note, locale))}</td>
            </tr>`
      )
      .join('\n            ');
    content = `<section>
          <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            ${subnav}
            <div class="mt-8 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm" role="region" aria-label="${esc(c.weather)}" tabindex="0">
              <table class="w-full min-w-[36rem] text-start text-sm">
                <thead class="bg-slate-50 text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th class="px-4 py-3 text-start">${esc(c.city)}</th>
                    <th class="px-4 py-3 text-start">${esc(c.weather)} (high)</th>
                    <th class="px-4 py-3 text-start">${esc(c.weather)} (low)</th>
                    <th class="px-4 py-3 text-start">${esc(c.overview)}</th>
                  </tr>
                </thead>
                <tbody>
            ${rows}
                </tbody>
              </table>
            </div>
            <p class="mt-4 text-sm text-slate-500">${esc(c.weatherLead)}</p>
          </div>
        </section>
        ${renderCtaBand(locale, dict, askMsg(c.weather), c.weather)}`;
  } else if (view === 'offers') {
    let offersHtml;
    if (country.slug === 'malaysia') {
      offersHtml = `<h2 class="font-display text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${esc(dict.packages.title)}</h2>
            <div class="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              ${PACKAGES.map((item) => renderPackageCard(item, locale, dict)).join('\n              ')}
            </div>
            <h2 class="mt-10 font-display text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${esc(dict.shortTrips.title)}</h2>
            <div class="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              ${SHORT_TRIPS.map((item) => renderPackageCard(item, locale, dict)).join('\n              ')}
            </div>`;
    } else if (country.offers.length) {
      offersHtml = `<h2 class="sr-only">${esc(leafTitle)}</h2>
            <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              ${country.offers.map((offer) => renderOfferCard(country, offer, locale, dict)).join('\n              ')}
            </div>`;
    } else {
      offersHtml = `<p class="rounded-2xl border border-slate-200/80 bg-white p-6 text-sm text-slate-600 shadow-sm">${esc(c.offersLead)}</p>`;
    }
    content = `<section>
          <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            ${subnav}
            <div class="mt-8">
              ${offersHtml}
            </div>
          </div>
        </section>
        ${renderCtaBand(locale, dict, askMsg(c.offers), c.offers)}`;
  }

  const head =
    view === 'overview'
      ? renderPageHero({
          locale,
          dict,
          badge: country.flag,
          eyebrow: dict.pages.country.eyebrow,
          title: name,
          lead: summary,
          crumbs: countryCrumbs(locale, dict, country)
        })
      : renderPageHero({
          locale,
          dict,
          eyebrow: `${name} · ${dict.pages.country.eyebrow}`,
          title: `${name} — ${leafTitle}`,
          lead: leafLead,
          crumbs: countryCrumbs(locale, dict, country, leafTitle)
        });

  return renderShell({
    locale,
    dict,
    active: 'destinations',
    title: `${pageTitle} · North Star Travel`,
    description: pageDesc.slice(0, 158),
    canonicalPath: view === 'overview' ? base : `${base}${view}/`,
    body: `${head}${content}`
  });
}

/* ------------------------------------------------------------------ */
/* Packages, services, about, tips, testimonials                      */
/* ------------------------------------------------------------------ */

function renderPackagesPage(locale) {
  const dict = loadDictionary(locale);
  const p = dict.pages.packages;
  const groups = COUNTRIES.filter((country) => country.offers.length && country.slug !== 'malaysia')
    .map(
      (country) => `<h2 class="mt-10 font-display text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${country.flag} ${esc(loc(country.name, locale))}</h2>
          <div class="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            ${country.offers.map((offer) => renderOfferCard(country, offer, locale, dict)).join('\n            ')}
          </div>`
    )
    .join('\n          ');

  const body = `${renderPageHero({
    locale,
    dict,
    eyebrow: p.eyebrow,
    title: p.title,
    lead: p.lead,
    crumbs: [
      { label: dict.common.home, href: `/${locale}/` },
      { label: p.title }
    ]
  })}
      ${renderConsultationBand(locale, dict)}
      <section>
        <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 class="font-display text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${esc(dict.packages.title)}</h2>
          <div class="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            ${PACKAGES.map((item) => renderPackageCard(item, locale, dict)).join('\n            ')}
          </div>
          <h2 class="mt-10 font-display text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${esc(dict.shortTrips.title)}</h2>
          <div class="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            ${SHORT_TRIPS.map((item) => renderPackageCard(item, locale, dict)).join('\n            ')}
          </div>
          ${groups}
        </div>
      </section>
      ${renderCtaBand(locale, dict, dict.common.tripPlanningMessage, dict.hero.cta)}`;

  return renderShell({
    locale,
    dict,
    active: 'packages',
    title: `${p.title} · North Star Travel`,
    description: p.lead,
    canonicalPath: pageUrl(locale, 'packages'),
    body
  });
}

function renderServicesPage(locale) {
  const dict = loadDictionary(locale);
  const p = dict.pages.services;
  const cards = SERVICES.map(
    (service) => `<article class="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <span class="grid h-11 w-11 place-items-center rounded-xl bg-mist text-indigo-900">${icon(service.icon, 'h-5 w-5')}</span>
            <h3 class="mt-4 font-display text-lg font-bold text-ink">${esc(loc(service.title, locale))}</h3>
            <p class="mt-2 text-sm leading-relaxed text-slate-600">${esc(loc(service.body, locale))}</p>
          </article>`
  ).join('\n          ');
  const body = `${renderPageHero({
    locale,
    dict,
    eyebrow: p.eyebrow,
    title: p.title,
    lead: p.lead,
    crumbs: [
      { label: dict.common.home, href: `/${locale}/` },
      { label: p.title }
    ]
  })}
      <section>
        <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 class="sr-only">${esc(p.title)}</h2>
          <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            ${cards}
          </div>
        </div>
      </section>
      ${renderCtaBand(locale, dict, dict.common.tripPlanningMessage, dict.hero.cta)}`;
  return renderShell({
    locale,
    dict,
    active: 'services',
    title: `${p.title} · North Star Travel`,
    description: p.lead,
    canonicalPath: pageUrl(locale, 'services'),
    body
  });
}

function renderAboutPage(locale) {
  const dict = loadDictionary(locale);
  const p = dict.pages.about;
  const f = dict.footer;
  const story = p.story.map((para) => `<p class="text-base leading-relaxed text-slate-600">${esc(para)}</p>`).join('\n            ');
  const values = p.values
    .map(
      (value) => `<article class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <h3 class="font-display text-base font-bold text-ink">${esc(value.title)}</h3>
            <p class="mt-1.5 text-sm leading-relaxed text-slate-600">${esc(value.body)}</p>
          </article>`
    )
    .join('\n          ');

  const body = `${renderPageHero({
    locale,
    dict,
    eyebrow: p.eyebrow,
    title: p.title,
    lead: p.lead,
    crumbs: [
      { label: dict.common.home, href: `/${locale}/` },
      { label: dict.nav.about }
    ]
  })}
      <section>
        <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div class="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div class="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
              <h2 class="font-display text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${esc(p.storyTitle)}</h2>
              <div class="mt-4 grid gap-4">
                ${story}
              </div>
            </div>
            <div class="rounded-3xl border border-slate-200/80 bg-indigo-950 p-6 text-indigo-100 shadow-sm sm:p-8">
              <h2 class="font-display text-2xl font-extrabold tracking-tight text-white rtl:tracking-normal">${esc(p.teamTitle)}</h2>
              <div class="mt-5 grid gap-4">
                <div class="rounded-2xl bg-white/10 p-4">
                  <h3 class="font-display text-base font-bold text-white">${esc(f.ceoName)}</h3>
                  <p class="mt-0.5 text-sm text-indigo-200">${esc(f.ceoRole)}</p>
                </div>
                <div class="rounded-2xl bg-white/10 p-4">
                  <h3 class="font-display text-base font-bold text-white">${esc(f.name)}</h3>
                  <p class="mt-0.5 text-sm text-indigo-200">${esc(f.role)}</p>
                </div>
              </div>
              <p class="mt-6 text-sm text-indigo-200">${esc(dict.pages.contact.lead)}</p>
              <a class="mt-4 inline-flex items-center justify-center rounded-full bg-orange-500 px-5 py-2.5 text-sm font-extrabold text-indigo-950 transition-colors hover:bg-orange-400 ${RING}" href="${pageUrl(locale, 'contact')}">${esc(dict.nav.contact)}</a>
            </div>
          </div>
        </div>
      </section>
      <section class="bg-mist">
        <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 class="font-display text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${esc(p.valuesTitle)}</h2>
          <div class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            ${values}
          </div>
        </div>
      </section>
      <section>
        <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 class="font-display text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${esc(p.faqTitle)}</h2>
          <div class="mt-5">
            ${renderFaqList(locale)}
          </div>
        </div>
      </section>
      ${renderCtaBand(locale, dict, dict.common.tripPlanningMessage, dict.hero.cta)}`;

  return renderShell({
    locale,
    dict,
    active: 'about',
    title: `${p.title} · North Star Travel`,
    description: p.lead,
    canonicalPath: pageUrl(locale, 'about'),
    body
  });
}

function renderTipsIndex(locale) {
  const dict = loadDictionary(locale);
  const p = dict.pages.tips;
  const body = `${renderPageHero({
    locale,
    dict,
    eyebrow: p.eyebrow,
    title: p.title,
    lead: p.lead,
    crumbs: [
      { label: dict.common.home, href: `/${locale}/` },
      { label: dict.nav.tips }
    ]
  })}
      <section>
        <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 class="sr-only">${esc(p.title)}</h2>
          <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            ${TIPS.map((tip) => renderTipCard(tip, locale, dict)).join('\n            ')}
          </div>
        </div>
      </section>
      ${renderCtaBand(locale, dict, dict.common.tripPlanningMessage, dict.hero.cta)}`;
  return renderShell({
    locale,
    dict,
    active: 'tips',
    title: `${p.title} · North Star Travel`,
    description: p.lead,
    canonicalPath: pageUrl(locale, 'tips'),
    body
  });
}

function renderTipPage(tip, locale) {
  const dict = loadDictionary(locale);
  const p = dict.pages.tips;
  const paragraphs = tip.body.map((para) => `<p class="text-base leading-relaxed text-slate-700">${esc(loc(para, locale))}</p>`).join('\n            ');
  const related = TIPS.filter((item) => item.slug !== tip.slug)
    .slice(0, 2)
    .map((item) => renderTipCard(item, locale, dict))
    .join('\n            ');
  const body = `${renderPageHero({
    locale,
    dict,
    eyebrow: loc(tip.category, locale),
    title: loc(tip.title, locale),
    lead: loc(tip.excerpt, locale),
    crumbs: [
      { label: dict.common.home, href: `/${locale}/` },
      { label: dict.nav.tips, href: pageUrl(locale, 'tips') },
      { label: loc(tip.category, locale) }
    ]
  })}
      <article>
        <div class="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          <p class="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-500">
            <span>${esc(p.writtenBy)}</span>
            <span aria-hidden="true">·</span>
            <span>${esc(formatDate(tip.date, locale))}</span>
            <span aria-hidden="true">·</span>
            <span>${tip.read} ${esc(dict.common.minRead)}</span>
          </p>
          <div class="mt-6 grid gap-5">
            ${paragraphs}
          </div>
          <p class="mt-8">
            <a class="${BTN_SMALL}" href="${pageUrl(locale, 'tips')}">← ${esc(p.backToList)}</a>
          </p>
        </div>
      </article>
      <section class="bg-mist">
        <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 class="font-display text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${esc(dict.nav.tips)}</h2>
          <div class="mt-5 grid gap-6 sm:grid-cols-2">
            ${related}
          </div>
        </div>
      </section>
      ${renderCtaBand(locale, dict, dict.common.tripPlanningMessage, dict.hero.cta)}`;
  return renderShell({
    locale,
    dict,
    active: 'tips',
    title: `${loc(tip.title, locale)} · North Star Travel`,
    description: loc(tip.excerpt, locale),
    canonicalPath: pageUrl(locale, 'tips', tip.slug),
    type: 'article',
    body
  });
}

function renderTestimonialsPage(locale) {
  const dict = loadDictionary(locale);
  const p = dict.pages.testimonials;
  const body = `${renderPageHero({
    locale,
    dict,
    eyebrow: p.eyebrow,
    title: p.title,
    lead: p.lead,
    crumbs: [
      { label: dict.common.home, href: `/${locale}/` },
      { label: p.title }
    ]
  })}
      <section>
        <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div class="grid gap-6 sm:grid-cols-2">
            ${TESTIMONIALS.map((t) => renderTestimonialCard(t, locale)).join('\n            ')}
          </div>
        </div>
      </section>
      ${renderCtaBand(locale, dict, dict.common.tripPlanningMessage, dict.hero.cta)}`;
  return renderShell({
    locale,
    dict,
    active: 'testimonials',
    title: `${p.title} · North Star Travel`,
    description: p.lead,
    canonicalPath: pageUrl(locale, 'testimonials'),
    body
  });
}

/* ------------------------------------------------------------------ */
/* Booking, contact, search, legal                                    */
/* ------------------------------------------------------------------ */

function renderBookingPage(locale) {
  const dict = loadDictionary(locale);
  const p = dict.pages.booking;
  const choose = p.choose;
  const countryOptions = COUNTRIES.map(
    (country) => `<option value="${esc(loc(country.name, locale))}">${esc(loc(country.name, locale))}</option>`
  ).join('');
  const packageOptions = [
    ...PACKAGES.map((item) => pickLocalized(item, 'name', locale)),
    ...SHORT_TRIPS.map((item) => pickLocalized(item, 'name', locale)),
    ...COUNTRIES.filter((c) => c.slug !== 'malaysia').flatMap((c) => c.offers.map((o) => loc(o.title, locale)))
  ]
    .map((name) => `<option value="${esc(name)}">${esc(name)}</option>`)
    .join('');
  const field = (label, input, badge = '') => `<label class="block text-sm font-bold text-ink">${esc(label)}${badge ? ` ${badge}` : ''}${input}</label>`;
  const requiredBadge = `<span class="ms-1 rounded-full bg-orange-100 px-2 py-0.5 align-middle text-[0.65rem] font-extrabold uppercase tracking-wide text-orange-800">${esc(p.required)}</span>`;

  const form = `<form id="booking-form" class="grid scroll-mt-28 gap-4 sm:grid-cols-2 lg:scroll-mt-32" data-wa-form data-form-kind="booking">
            <div class="flex items-start gap-3 rounded-xl border border-sky-200 border-s-4 border-s-orange-500 bg-white px-4 py-3.5 sm:col-span-2">
              <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sky-100 text-sky-700" aria-hidden="true">${icon('mail', 'h-4 w-4')}</span>
              <div>
                <p class="font-display text-base font-extrabold leading-snug text-ink">${esc(p.optionalHint)}</p>
                <p class="mt-0.5 text-sm leading-relaxed text-slate-700">${esc(p.optionalHintBody)}</p>
              </div>
            </div>
            ${field(p.email, `<input class="${TXT_INPUT}" type="email" name="email" required autocomplete="email" dir="ltr" placeholder="name@example.com" />`, requiredBadge)}
            ${field(p.name, `<input class="${TXT_INPUT}" type="text" name="name" autocomplete="name" placeholder="${esc(p.name)}" />`)}
            ${field(p.date, `<input class="${TXT_INPUT}" type="date" name="date" />`)}
            ${field(p.travellers, `<input class="${TXT_INPUT}" type="number" name="travellers" min="1" step="1" value="2" inputmode="numeric" />`)}
            ${field(p.days, `<input class="${TXT_INPUT}" type="number" name="days" min="1" step="1" inputmode="numeric" placeholder="${esc(p.days)}" />`)}
            <label class="block text-sm font-bold text-ink">${esc(p.airfare)}
              <select class="${TXT_INPUT}" name="airfare">
                <option value="">${esc(p.airfareChoose)}</option>
                <option value="${esc(p.airfareArranged)}">${esc(p.airfareArranged)}</option>
                <option value="${esc(p.airfareArrange)}">${esc(p.airfareArrange)}</option>
              </select>
              <span class="mt-1.5 block text-xs font-medium leading-relaxed text-slate-800">${esc(p.airfareNote)}</span>
            </label>
            ${field(p.phone, `<input class="${TXT_INPUT}" type="tel" name="phone" autocomplete="tel" dir="ltr" placeholder="+966…" />`)}
            ${field(p.country, `<input class="${TXT_INPUT}" type="text" name="country" autocomplete="country-name" placeholder="${esc(p.country)}" />`)}
            ${field(p.destination, `<select class="${TXT_INPUT}" name="destination"><option value="">${esc(choose)}</option>${countryOptions}<option value="${esc(p.notSure)}">${esc(p.notSure)}</option></select>`)}
            ${field(p.package, `<select class="${TXT_INPUT}" name="package"><option value="">${esc(p.notSure)}</option>${packageOptions}</select>`)}
            <label class="block text-sm font-bold text-ink sm:col-span-2">${esc(p.notes)}
              <textarea class="${TXT_INPUT}" name="notes" rows="4" placeholder="${esc(p.notesPlaceholder)}"></textarea>
            </label>
            <div class="grid gap-3 sm:col-span-2">
              <div class="flex flex-wrap items-center gap-3">
                <button type="submit" class="${BTN_HERO}">${esc(p.submit)} ${icon('chat', 'h-4 w-4')}</button>
                <button type="button" class="${BTN_SECONDARY}" data-copy-form data-copied-label="${esc(p.copied)}"><span data-copy-label>${esc(p.copyDetails)}</span> ${icon('copy', 'h-4 w-4')}</button>
              </div>
              <div class="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-slate-400 bg-white px-4 py-3 text-sm text-slate-700">
                <span class="font-semibold">${esc(p.emailFallback)}</span>
                <a class="font-bold text-indigo-900 underline decoration-indigo-900/30 underline-offset-4 ${LINK_FOCUS}" href="mailto:${CONTACT.email}" dir="ltr">${esc(CONTACT.email)}</a>
                <button type="button" class="${BTN_SMALL}" data-copy-email="${esc(CONTACT.email)}" data-copied-label="${esc(p.emailCopied)}"><span data-copy-label>${esc(p.copyEmail)}</span> ${icon('copy', 'h-3.5 w-3.5')}</button>
              </div>
              <p class="sr-only" data-copy-status aria-live="polite"></p>
            </div>
            <p class="text-xs text-slate-800 sm:col-span-2">${esc(p.privacy)}</p>
          </form>`;

  const steps = dict.booking.steps
    .map(
      (step, index) => `<li class="flex gap-3">
            <span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-linear-to-br from-indigo-800 to-sea font-display text-xs font-extrabold text-white" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
            <div>
              <h3 class="font-display text-sm font-bold text-ink">${esc(step.title)}</h3>
              <p class="mt-0.5 text-sm leading-relaxed text-slate-600">${esc(step.body)}</p>
            </div>
          </li>`
    )
    .join('\n          ');

  const body = `${renderPageHero({
    locale,
    dict,
    eyebrow: p.eyebrow,
    title: p.title,
    lead: p.lead,
    crumbs: [
      { label: dict.common.home, href: `/${locale}/` },
      { label: dict.nav.booking }
    ]
  })}
      <section class="bg-slate-100">
        <div class="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.35fr_0.65fr] lg:px-8">
          <div class="rounded-lg border border-sky-300 bg-[#bfdbfe] p-5 shadow-[0_10px_25px_-5px_rgba(15,23,42,0.08)]">
            <div class="mb-5 hidden rounded-xl bg-indigo-950 p-4 text-white shadow-md sm:p-5" data-booking-prefill data-template="${esc(p.prefillNotice)}" role="status">
              <p class="flex items-center gap-2 text-[0.68rem] font-extrabold uppercase tracking-[0.16em] text-sky-200 rtl:normal-case rtl:tracking-normal">
                <span class="inline-block h-0.5 w-4 rounded-full bg-orange-400" aria-hidden="true"></span>${esc(p.prefillLabel)}
              </p>
              <p class="mt-1.5 font-display text-xl font-extrabold leading-snug" data-booking-prefill-package></p>
              <p class="mt-1 text-sm leading-relaxed text-sky-100">${esc(p.prefillNotice)}</p>
            </div>
            ${form}
          </div>
          <aside class="grid content-start gap-5">
            <div class="rounded-2xl border border-slate-300 bg-white p-6 shadow-md">
              <h2 class="font-display text-lg font-bold text-ink">${esc(dict.booking.title)}</h2>
              <ol class="mt-4 grid list-none gap-4 p-0">
                ${steps}
              </ol>
            </div>
            <div class="rounded-2xl border border-slate-300 bg-white p-6 shadow-md">
              <h2 class="font-display text-lg font-bold text-ink">${esc(dict.footer.contact)}</h2>
              <p class="mt-2 text-sm"><a class="font-semibold text-indigo-900 underline decoration-indigo-900/30 underline-offset-4 ${LINK_FOCUS}" href="tel:+${CONTACT.phone}" dir="ltr">${esc(CONTACT.phoneDisplay)}</a></p>
              <p class="mt-1 text-sm"><a class="font-semibold text-indigo-900 underline decoration-indigo-900/30 underline-offset-4 ${LINK_FOCUS}" href="${waLink(dict.common.tripPlanningMessage)}" target="_blank" rel="noopener" dir="ltr">${esc(CONTACT.whatsappDisplay)}</a></p>
              <p class="mt-1 text-sm"><a class="font-semibold text-indigo-900 underline decoration-indigo-900/30 underline-offset-4 ${LINK_FOCUS}" href="mailto:${CONTACT.email}" dir="ltr">${esc(CONTACT.email)}</a></p>
            </div>
          </aside>
        </div>
      </section>`;

  return renderShell({
    locale,
    dict,
    active: 'booking',
    title: `${p.title} · North Star Travel`,
    description: p.lead,
    canonicalPath: pageUrl(locale, 'booking'),
    body
  });
}

function renderContactPage(locale) {
  const dict = loadDictionary(locale);
  const p = dict.pages.contact;
  const helpLink = waLink(dict.common.tripPlanningMessage);

  const cards = [
    [icon('chat', 'h-5 w-5'), dict.footer.whatsapp, CONTACT.whatsappDisplay, helpLink, true],
    [icon('phone', 'h-5 w-5'), dict.footer.phone, CONTACT.phoneDisplay, `tel:+${CONTACT.phone}`, false],
    [icon('mail', 'h-5 w-5'), dict.pages.booking.email, CONTACT.email, `mailto:${CONTACT.email}`, false]
  ]
    .map(
      ([ic, label, value, href, external]) => `<a class="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-400 hover:shadow-md ${LINK_FOCUS}" href="${href}"${external ? ' target="_blank" rel="noopener"' : ''}>
            <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-mist text-indigo-900">${ic}</span>
            <span>
              <span class="block text-xs font-extrabold uppercase tracking-wide text-slate-500">${esc(label)}</span>
              <span class="mt-0.5 block text-sm font-bold text-ink" dir="ltr">${esc(value)}</span>
            </span>
          </a>`
    )
    .join('\n          ');

  const branches = BRANCHES.map(
    (branch) => `<article class="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <p class="text-xs font-bold uppercase tracking-wide text-orange-700">${esc(loc(branch.role, locale))}</p>
            <h3 class="mt-1 font-display text-lg font-bold text-ink">${esc(loc(branch.city, locale))}</h3>
            <p class="mt-2 flex items-center gap-2 text-sm text-slate-600">${icon('pin', 'h-4 w-4 text-sea')}${esc(loc(branch.lines, locale))}</p>
            <p class="mt-1 flex items-center gap-2 text-sm text-slate-600">${icon('clock', 'h-4 w-4 text-sea')}${esc(loc(branch.hours, locale))}</p>
          </article>`
  ).join('\n          ');

  const field = (label, input) => `<label class="block text-sm font-bold text-ink">${esc(label)}${input}</label>`;
  const form = `<form class="grid gap-4 sm:grid-cols-2" data-wa-form data-form-kind="contact">
            ${field(p.name, `<input class="${TXT_INPUT}" type="text" name="name" required autocomplete="name" />`)}
            ${field(p.email, `<input class="${TXT_INPUT}" type="email" name="email" autocomplete="email" dir="ltr" />`)}
            ${field(p.phone, `<input class="${TXT_INPUT}" type="tel" name="phone" autocomplete="tel" dir="ltr" />`)}
            <span class="hidden sm:block"></span>
            <label class="block text-sm font-bold text-ink sm:col-span-2">${esc(p.message)}
              <textarea class="${TXT_INPUT}" name="message" rows="5" required placeholder="${esc(p.messagePlaceholder)}"></textarea>
            </label>
            <div class="flex flex-wrap items-center gap-3 sm:col-span-2">
              <button type="submit" class="${BTN_HERO}">${esc(p.submit)} ${icon('chat', 'h-4 w-4')}</button>
              <button type="button" class="${BTN_SECONDARY}" data-copy-form data-copied-label="${esc(dict.pages.booking.copied)}"><span data-copy-label>${esc(dict.pages.booking.copyDetails)}</span> ${icon('copy', 'h-4 w-4')}</button>
              <p class="sr-only" data-copy-status aria-live="polite"></p>
            </div>
          </form>`;

  const body = `${renderPageHero({
    locale,
    dict,
    eyebrow: p.eyebrow,
    title: p.title,
    lead: p.lead,
    crumbs: [
      { label: dict.common.home, href: `/${locale}/` },
      { label: dict.nav.contact }
    ]
  })}
      <section class="bg-slate-100">
        <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div class="grid gap-4 sm:grid-cols-3">
            ${cards}
          </div>
          <div class="mt-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div class="rounded-lg border border-sky-300 bg-[#bfdbfe] p-5 shadow-[0_10px_25px_-5px_rgba(15,23,42,0.08)]">
              <h2 class="font-display text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${esc(p.formTitle)}</h2>
              <div class="mt-5">${form}</div>
            </div>
            <div class="grid content-start gap-5">
              <div class="rounded-2xl border border-slate-300 bg-white p-6 shadow-md">
                <h2 class="font-display text-lg font-bold text-ink">${esc(p.hoursTitle)}</h2>
                <p class="mt-2 flex items-center gap-2 text-sm text-slate-600">${icon('clock', 'h-4 w-4 text-sea')}${esc(p.hours)}</p>
              </div>
              <div class="rounded-2xl border border-slate-300 bg-white p-6 shadow-md">
                <h2 class="font-display text-lg font-bold text-ink">${esc(p.branchesTitle)}</h2>
                <div class="mt-4 grid gap-3">
                  ${branches}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section class="bg-mist">
        <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 class="font-display text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${esc(p.faqTitle)}</h2>
          <div class="mt-5">${renderFaqList(locale)}</div>
        </div>
      </section>`;

  return renderShell({
    locale,
    dict,
    active: 'contact',
    title: `${p.title} · North Star Travel`,
    description: p.lead,
    canonicalPath: pageUrl(locale, 'contact'),
    body
  });
}

function renderSearchPage(locale) {
  const dict = loadDictionary(locale);
  const p = dict.pages.search;
  const suggestions = p.suggestions
    .map(
      (word) => `<a class="inline-flex items-center rounded-full border border-slate-200/80 bg-white px-4 py-2 text-sm font-bold text-ink shadow-sm transition hover:border-orange-500 hover:shadow-md ${LINK_FOCUS}" href="?q=${encodeURIComponent(word)}">${esc(word)}</a>`
    )
    .join('\n            ');
  const body = `${renderPageHero({
    locale,
    dict,
    eyebrow: p.eyebrow,
    title: p.title,
    lead: dict.pages.search.placeholder,
    crumbs: [
      { label: dict.common.home, href: `/${locale}/` },
      { label: dict.nav.search }
    ]
  })}
      <section>
        <div class="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          <form class="flex flex-col gap-3 rounded-lg border border-sky-300 bg-[#bfdbfe] p-5 shadow-lg shadow-slate-900/10 sm:flex-row sm:items-center" role="search" data-search-form data-locale="${locale}">
            <label class="sr-only" for="site-search">${esc(dict.nav.search)}</label>
            <input id="site-search" name="q" type="search" class="${TXT_INPUT} mt-0 flex-1" placeholder="${esc(p.placeholder)}" autocomplete="off" />
            <button type="submit" class="${BTN_HERO}">${esc(dict.nav.search)} ${icon('search', 'h-4 w-4')}</button>
          </form>
          <div class="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <span class="font-bold text-ink">${esc(p.tryAlso)}</span>
            ${suggestions}
          </div>
          <p class="mt-6 hidden text-sm font-semibold text-slate-500" data-search-status aria-live="polite"></p>
          <div class="mt-4 grid gap-3" data-search-results></div>
        </div>
      </section>`;

  return renderShell({
    locale,
    dict,
    active: 'search',
    title: `${p.title} · North Star Travel`,
    description: p.placeholder,
    canonicalPath: pageUrl(locale, 'search'),
    body
  });
}

const LEGAL_COPY = {
  privacy: {
    title: { en: 'Privacy policy', ar: 'سياسة الخصوصية', ms: 'Dasar privasi' },
    body: {
      en: [
        'North Star Travel collects the details you send us through WhatsApp, email or the booking form — your name, contact details and travel preferences — only to answer your enquiry and arrange your trip.',
        'We do not sell or share your personal information with third parties except where needed to complete your booking (for example hotels, airlines or transport partners).',
        'Messages sent over WhatsApp are also processed by WhatsApp under its own privacy policy. You can ask us to delete your details at any time by emailing us.'
      ],
      ar: [
        'تجمع نورث ستار للسياحة البيانات التي ترسلها لنا عبر واتساب أو البريد الإلكتروني أو نموذج الحجز — الاسم وبيانات التواصل وتفضيلات السفر — فقط للرد على استفسارك وترتيب رحلتك.',
        'لا نبيع معلوماتك الشخصية ولا نشاركها مع أطراف ثالثة إلا عند الحاجة لإتمام حجزك (مثل الفنادق أو شركات الطيران أو النقل).',
        'تتم معالجة الرسائل المرسلة عبر واتساب أيضًا من قبل واتساب وفقًا لسياسة الخصوصية الخاصة به. يمكنك أن تطلب منا حذف بياناتك في أي وقت عبر البريد الإلكتروني.'
      ],
      ms: [
        'North Star Travel mengumpul butiran yang anda hantar melalui WhatsApp, e-mel atau borang tempahan — nama, maklumat hubungan dan pilihan perjalanan — hanya untuk menjawab pertanyaan dan mengatur perjalanan anda.',
        'Kami tidak menjual atau berkongsi maklumat peribadi anda dengan pihak ketiga kecuali jika diperlukan untuk melengkapkan tempahan anda.',
        'Mesej yang dihantar melalui WhatsApp juga diproses oleh WhatsApp di bawah dasar privasinya sendiri. Anda boleh meminta kami memadam butiran anda pada bila-bila masa melalui e-mel.'
      ]
    }
  },
  terms: {
    title: { en: 'Terms of service', ar: 'شروط الخدمة', ms: 'Terma perkhidmatan' },
    body: {
      en: [
        'Prices shown on northstars.my are starting prices for the stated number of travellers and are confirmed for your dates and party size before any payment.',
        'A booking is confirmed only after we agree the itinerary and price with you in writing and receive the agreed deposit or payment.',
        'Itineraries may change because of weather, transport delays or circumstances beyond our control; we will always offer the closest available alternative.',
        'Only transfer money to the account details we send you directly and verify the account name with us before you pay.'
      ],
      ar: [
        'الأسعار المعروضة على northstars.my هي أسعار بداية لعدد المسافرين المذكور وتُؤكد لتواريخك وحجم مجموعتك قبل أي دفع.',
        'لا يُعد الحجز مؤكدًا إلا بعد أن نتفق معك كتابيًا على البرنامج والسعر ونستلم العربون أو الدفعة المتفق عليها.',
        'قد تتغير البرامج بسبب الطقس أو تأخير المواصلات أو ظروف خارجة عن إرادتنا؛ وسنقدم دائمًا أقرب بديل متاح.',
        'حوّل المال فقط إلى بيانات الحساب التي نرسلها لك مباشرة وتحقق من اسم الحساب معنا قبل الدفع.'
      ],
      ms: [
        'Harga di northstars.my ialah harga permulaan untuk bilangan pengembara yang dinyatakan dan disahkan untuk tarikh dan saiz kumpulan anda sebelum sebarang pembayaran.',
        'Tempahan disahkan hanya selepas kami bersetuju tentang itinerari dan harga secara bertulis dan menerima deposit atau bayaran yang dipersetujui.',
        'Itinerari boleh berubah disebabkan cuaca, kelewatan pengangkutan atau keadaan di luar kawalan kami; kami akan menawarkan alternatif terdekat.',
        'Pindahkan wang hanya ke butiran akaun yang kami hantar terus kepada anda dan sahkan nama akaun dengan kami sebelum membayar.'
      ]
    }
  }
};

function renderLegalPage(kind, locale) {
  const dict = loadDictionary(locale);
  const copy = LEGAL_COPY[kind];
  const title = copy.title[locale] || copy.title.en;
  const paras = (copy.body[locale] || copy.body.en)
    .map((para) => `<p class="text-base leading-relaxed text-slate-700">${esc(para)}</p>`)
    .join('\n            ');
  const body = `${renderPageHero({
    locale,
    dict,
    eyebrow: dict.nav.brand,
    title,
    lead: dict.footer.tagline,
    crumbs: [
      { label: dict.common.home, href: `/${locale}/` },
      { label: title }
    ]
  })}
      <section>
        <div class="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          <div class="grid gap-5">${paras}</div>
        </div>
      </section>`;
  return renderShell({
    locale,
    dict,
    active: '',
    title: `${title} · North Star Travel`,
    description: dict.footer.tagline,
    canonicalPath: pageUrl(locale, kind),
    body
  });
}

/* ------------------------------------------------------------------ */
/* Root gate, 404, sitemap, search index                              */
/* ------------------------------------------------------------------ */

function renderRootPage() {
  return `<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>نورث ستار ترافل</title>
    <meta name="description" content="نورث ستار ترافل — عروض العطلات في ماليزيا والجولات الخاصة والفنادق والاستقبال من المطار." />
    <meta name="robots" content="noindex" />
    <link rel="canonical" href="${SITE_ORIGIN}/ar/" />
    <link rel="alternate" hreflang="en" href="${SITE_ORIGIN}/en/" />
    <link rel="alternate" hreflang="ar" href="${SITE_ORIGIN}/ar/" />
    <link rel="alternate" hreflang="ms" href="${SITE_ORIGIN}/ms/" />
    <link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}/ar/" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="نورث ستار ترافل" />
    <meta property="og:description" content="عروض العطلات في ماليزيا والجولات الخاصة والفنادق والاستقبال من المطار." />
    <meta property="og:url" content="${SITE_ORIGIN}/ar/" />
    <meta property="og:image" content="${SITE_ORIGIN}/assets/og-image.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="${SITE_ORIGIN}/assets/og-image.jpg" />
    <link rel="icon" href="/favicon.ico?v=${VERSION_TOKEN}" sizes="any" />
    <link rel="icon" type="image/png" sizes="32x32" href="${asset('favicon-32.png')}" />
    <link rel="icon" type="image/png" sizes="192x192" href="${asset('favicon-192.png')}" />
    <link rel="apple-touch-icon" sizes="180x180" href="${asset('apple-touch-icon.png')}" />
    <link rel="stylesheet" href="${asset('site.css')}" />
    <script>
      /* Arabic is always the default entry point, regardless of any saved language preference. */
      window.location.replace('/ar/');
    </script>
    <meta http-equiv="refresh" content="0; url=/ar/" />
  </head>
  <body class="bg-paper font-sans text-slate-600 antialiased">
    <main class="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 class="font-display text-3xl font-extrabold tracking-tight text-ink">نورث ستار ترافل</h1>
      <p class="mt-3 max-w-prose text-lg leading-relaxed text-slate-600">اختر لغتك:</p>
      <ul class="mt-5 flex list-none flex-wrap gap-3 p-0">
        <li><a class="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#B22234] bg-white px-5 py-2.5 text-sm font-extrabold text-[#B22234] shadow-sm transition hover:bg-red-50 hover:shadow-md ${RING}" href="/en/" lang="en" hreflang="en">${US_FLAG_ICON}English</a></li>
        <li><a class="inline-flex items-center rounded-full border border-slate-200/80 bg-white px-5 py-2.5 text-sm font-bold text-ink shadow-sm transition hover:border-orange-500 hover:shadow-md ${RING}" href="/ar/" lang="ar" hreflang="ar">العربية</a></li>
        <li><a class="inline-flex items-center rounded-full border border-slate-200/80 bg-white px-5 py-2.5 text-sm font-bold text-ink shadow-sm transition hover:border-orange-500 hover:shadow-md ${RING}" href="/ms/" lang="ms" hreflang="ms">Malay</a></li>
      </ul>
    </main>
  </body>
</html>
`;
}

function renderNotFoundPage() {
  const dict = loadDictionary(DEFAULT_LOCALE);
  const p = dict.pages.notFound;
  const body = `${renderPageHero({
    locale: DEFAULT_LOCALE,
    dict,
    eyebrow: '404',
    title: p.title,
    lead: p.lead
  })}
      <section>
        <div class="mx-auto max-w-3xl px-4 py-12 text-center sm:px-6 lg:px-8">
          <a class="${BTN_HERO}" href="/${DEFAULT_LOCALE}/">${esc(p.cta)}</a>
        </div>
      </section>`;
  return renderShell({
    locale: DEFAULT_LOCALE,
    dict,
    active: '',
    title: `${p.title} · North Star Travel`,
    description: p.lead,
    canonicalPath: '/404.html',
    body
  });
}

/* ------------------------------------------------------------------ */
/* Travel consultation (RM 10 via Stripe Payment Link)                */
/* ------------------------------------------------------------------ */

function renderConsultationBand(locale, dict) {
  const c = dict.pages.consultation;
  const href = pageUrl(locale, 'consultation');
  const priceText = `${formatPrice(parseMoney(CONSULTATION.price), DEFAULT_CURRENCY)} (${formatPrice(parseMoney(CONSULTATION.price), BASE_CURRENCY)})`;
  const badgeItems = [esc(c.duration), esc(c.platform), renderPrice(CONSULTATION.price, 'text-indigo-200')]
    .map(
      (item) =>
        `<span class="inline-flex items-center rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white ring-1 ring-white/20">${item}</span>`
    )
    .join('');
  return `<section class="bg-mist">
        <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div class="overflow-hidden rounded-3xl border border-slate-200/80 bg-linear-to-br from-indigo-950 via-indigo-900 to-sea p-6 text-white shadow-lg sm:p-8">
            <div class="grid items-center gap-6 lg:grid-cols-[1.45fr_0.55fr]">
              <div>
                <p class="mb-3 inline-flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-[0.16em] text-indigo-200 rtl:normal-case rtl:tracking-normal">
                  <span class="inline-block h-0.5 w-5 rounded-full bg-orange-500" aria-hidden="true"></span>${esc(c.eyebrow)}
                </p>
                <h2 class="font-display text-2xl font-extrabold tracking-tight text-white rtl:tracking-normal sm:text-3xl">${esc(c.title)}</h2>
                <p class="mt-3 max-w-prose text-sm leading-relaxed text-indigo-100 sm:text-base">${esc(c.lead.replaceAll('{price}', priceText))}</p>
                <div class="mt-4 flex flex-wrap gap-2">${badgeItems}</div>
              </div>
              <div class="flex flex-col items-stretch gap-3">
                <p class="text-center font-display text-4xl font-extrabold text-white">${renderPrice(CONSULTATION.price, 'text-indigo-200')}</p>
                <a class="${BTN_HERO}" href="${href}">${esc(c.formTitle)} ${icon('arrow', 'h-4 w-4 rtl:-scale-x-100')}</a>
              </div>
            </div>
          </div>
        </div>
      </section>`;
}

function renderConsultationPage(locale) {
  const dict = loadDictionary(locale);
  const c = dict.pages.consultation;
  const hrefSuccess = pageUrl(locale, 'consultation', 'success');
  const helpLink = waLink(dict.common.tripPlanningMessage);
  const priceText = `${formatPrice(parseMoney(CONSULTATION.price), DEFAULT_CURRENCY)} (${formatPrice(parseMoney(CONSULTATION.price), BASE_CURRENCY)})`;
  const fillPrice = (text) => String(text).replaceAll('{price}', priceText);

  const included = c.included
    .map(
      (item) =>
        `<li class="flex items-start gap-3 text-sm leading-relaxed text-slate-700"><span class="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sky-100 text-[0.65rem] font-extrabold text-sky-700" aria-hidden="true">✓</span><span>${esc(item)}</span></li>`
    )
    .join('\n            ');

  const steps = c.steps
    .map(
      (step, index) => `<li class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <span class="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-indigo-800 to-sea font-display text-xs font-extrabold text-white shadow-sm" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
              <h3 class="font-display text-base font-bold text-ink">${esc(fillPrice(step.title))}</h3>
              <p class="mt-1 text-sm leading-relaxed text-slate-600">${esc(fillPrice(step.body))}</p>
            </li>`
    )
    .join('\n            ');

  const field = (label, id, input) => `<label class="block text-sm font-bold text-ink" for="${id}">${esc(label)}${input}</label>`;

  const form = `<form class="grid gap-4" data-consult-form data-stripe-link="${CONSULTATION.stripeLink}" data-success-path="${hrefSuccess}" action="${CONSULTATION.stripeLink}" method="get" novalidate>
            ${field(c.name, 'consult-name', `<input class="${TXT_INPUT} mt-1.5" id="consult-name" type="text" name="name" required autocomplete="name" placeholder="${esc(c.name)}" />`)}
            <div class="grid gap-4 sm:grid-cols-2">
              ${field(c.people, 'consult-people', `<input class="${TXT_INPUT} mt-1.5" id="consult-people" type="number" name="people" min="1" step="1" value="2" required inputmode="numeric" />`)}
              ${field(c.date, 'consult-date', `<input class="${TXT_INPUT} mt-1.5" id="consult-date" type="text" name="date" placeholder="${esc(c.datePlaceholder)}" />`)}
            </div>
            ${field(c.budget, 'consult-budget', `<input class="${TXT_INPUT} mt-1.5" id="consult-budget" type="text" name="budget" placeholder="${esc(c.budgetPlaceholder)}" />`)}
            <p class="hidden rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" data-consult-error role="alert"></p>
            <button type="submit" class="${BTN_HERO} w-full">${esc(c.submit)} ${icon('arrow', 'h-4 w-4 rtl:-scale-x-100')}</button>
            <p class="text-xs leading-relaxed text-slate-800">${esc(c.secureNote)}</p>
          </form>`;

  const priceCard = `<div class="rounded-3xl border border-slate-200/80 bg-indigo-950 p-6 text-white shadow-lg sm:p-8">
            <p class="text-xs font-extrabold uppercase tracking-[0.16em] text-indigo-200 rtl:normal-case rtl:tracking-normal">${esc(c.eyebrow)}</p>
            <p class="mt-3 flex items-baseline gap-2">
              <strong class="font-display text-5xl font-extrabold">${renderPrice(CONSULTATION.price, 'text-indigo-200')}</strong>
            </p>
            <ul class="mt-5 grid list-none gap-2.5 p-0 text-sm text-indigo-100">
              <li class="flex items-center gap-2.5">${icon('clock', 'h-4 w-4 text-orange-400')}${esc(c.duration)}</li>
              <li class="flex items-center gap-2.5">${icon('chat', 'h-4 w-4 text-orange-400')}${esc(c.platform)}</li>
              <li class="flex items-center gap-2.5">${icon('shield', 'h-4 w-4 text-orange-400')}Stripe</li>
            </ul>
            <p class="mt-5 border-t border-white/15 pt-4 text-xs leading-relaxed text-indigo-200">${esc(c.afterNote)}</p>
          </div>`;

  const body = `${renderPageHero({
    locale,
    dict,
    eyebrow: c.eyebrow,
    title: c.title,
    lead: fillPrice(c.lead),
    crumbs: [
      { label: dict.common.home, href: `/${locale}/` },
      { label: c.eyebrow }
    ]
  })}
      <section class="bg-linear-to-b from-mist via-mist/70 to-paper">
        <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div class="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <div class="grid content-start gap-8">
              <div class="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
                <h2 class="font-display text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${esc(c.includedTitle)}</h2>
                <ul class="mt-4 grid list-none gap-3 p-0">
            ${included}
                </ul>
                <p class="mt-5 rounded-xl border-s-4 border-orange-500 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-600">${esc(fillPrice(c.afterNote))}</p>
              </div>
              <div>
                <h2 class="font-display text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${esc(c.stepsTitle)}</h2>
                <ol class="mt-4 grid list-none gap-4 p-0 sm:grid-cols-2">
            ${steps}
                </ol>
              </div>
            </div>
            <div class="grid content-start gap-6">
              <div class="rounded-lg border border-sky-300 bg-[#bfdbfe] p-5 shadow-[0_10px_25px_-5px_rgba(15,23,42,0.08)]">
                <h2 class="font-display text-xl font-extrabold tracking-tight text-ink rtl:tracking-normal">${esc(c.formTitle)}</h2>
                <p class="mt-1 text-sm text-slate-800">${esc(c.formLead)}</p>
                <div class="mt-5">${form}</div>
              </div>
              ${priceCard}
              <p class="text-center text-sm text-slate-600">
                <a class="font-bold text-indigo-900 underline decoration-indigo-900/30 underline-offset-4 ${LINK_FOCUS}" href="${helpLink}" target="_blank" rel="noopener">${esc(dict.common.askOnWhatsApp)}</a>
              </p>
            </div>
          </div>
        </div>
      </section>`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: 'Travel Consultation (30 min) — North Star Travel',
      description: fillPrice(c.lead),
      offers: {
        '@type': 'Offer',
        price: CONSULTATION.price,
        priceCurrency: 'MYR',
        availability: 'https://schema.org/InStock'
      }
    }
  ];

  return renderShell({
    locale,
    dict,
    active: 'consultation',
    title: `${c.title} · North Star Travel`,
    description: fillPrice(c.lead),
    canonicalPath: pageUrl(locale, 'consultation'),
    jsonLd,
    body
  });
}

function renderConsultationSuccessPage(locale) {
  const dict = loadDictionary(locale);
  const c = dict.pages.consultationSuccess;
  const helpLink = waLink(dict.common.tripPlanningMessage);

  const body = `${renderPageHero({
    locale,
    dict,
    eyebrow: c.eyebrow,
    title: c.title,
    lead: c.lead,
    crumbs: [
      { label: dict.common.home, href: `/${locale}/` },
      { label: dict.pages.consultation.eyebrow, href: pageUrl(locale, 'consultation') },
      { label: c.eyebrow }
    ]
  })}
      <section>
        <div class="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          <div class="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
            <div class="grid gap-6">
              <div class="flex items-start gap-4 rounded-2xl bg-emerald-50 p-5">
                <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-600 text-white" aria-hidden="true">${icon('check', 'h-5 w-5')}</span>
                <div>
                  <h2 class="font-display text-lg font-bold text-emerald-900">${esc(c.title)}</h2>
                  <p class="mt-1 text-sm leading-relaxed text-emerald-800">${esc(c.lead)}</p>
                </div>
              </div>
              <div class="hidden rounded-2xl border border-slate-200/80 bg-slate-50 p-5" data-consult-summary data-label-name="${esc(dict.pages.consultation.name)}" data-label-people="${esc(c.people)}" data-label-date="${esc(c.date)}" data-label-budget="${esc(c.budget)}" data-wa-prefix="${esc(c.whatsappMessage)}">
                <h2 class="font-display text-base font-bold text-ink">${esc(c.detailsTitle)}</h2>
                <dl class="mt-3 grid gap-2 text-sm" data-consult-summary-body></dl>
                <a class="${BTN_HERO} mt-5 w-full" data-consult-whatsapp href="#" target="_blank" rel="noopener">${esc(c.whatsapp)} ${icon('chat', 'h-4 w-4')}</a>
              </div>
              <p class="text-sm leading-relaxed text-slate-600">${esc(c.notPaid)}</p>
              <div class="flex flex-wrap gap-3">
                <a class="${BTN_HERO}" href="/${locale}/">${esc(c.back)}</a>
                <a class="inline-flex items-center justify-center rounded-full border border-slate-200/80 bg-white px-6 py-3.5 text-sm font-extrabold text-indigo-900 shadow-sm transition hover:border-orange-500 ${RING}" href="${helpLink}" target="_blank" rel="noopener">${esc(dict.common.askOnWhatsApp)}</a>
              </div>
            </div>
          </div>
        </div>
      </section>`;

  return renderShell({
    locale,
    dict,
    active: 'consultation',
    title: `${c.title} · North Star Travel`,
    description: c.lead,
    canonicalPath: pageUrl(locale, 'consultation', 'success'),
    noindex: true,
    body
  });
}

/* ------------------------------------------------------------------ */
/* Custom quote lookup + payment (/pay/)                              */
/* ------------------------------------------------------------------ */

function renderPayPage(locale) {
  const dict = loadDictionary(locale);
  const p = dict.pages.pay;
  const helpLink = waLink(dict.common.tripPlanningMessage);

  const body = `${renderPageHero({
    locale,
    dict,
    eyebrow: p.eyebrow,
    title: p.title,
    lead: p.lead,
    crumbs: [
      { label: dict.common.home, href: `/${locale}/` },
      { label: p.eyebrow }
    ]
  })}
      <section class="bg-linear-to-b from-mist via-mist/70 to-paper">
        <div class="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          <div class="rounded-lg border border-sky-300 bg-[#bfdbfe] p-5 shadow-[0_10px_25px_-5px_rgba(15,23,42,0.08)]">
            <form class="grid gap-4" data-pay-form data-locale="${locale}" data-msg-invalid="${esc(p.invalid)}" data-msg-nomatch="${esc(p.noMatch)}" data-msg-error="${esc(p.errorGeneric)}" data-msg-loading="${esc(p.loading)}" novalidate>
              <label class="block text-sm font-bold text-ink" for="pay-email">${esc(p.email)}
                <input class="${TXT_INPUT}" id="pay-email" name="email" type="email" required autocomplete="email" dir="ltr" placeholder="${esc(p.emailPlaceholder)}" />
              </label>
              <label class="block text-sm font-bold text-ink" for="pay-code">${esc(p.code)}
                <input class="${TXT_INPUT}" id="pay-code" name="code" type="text" required autocomplete="off" autocapitalize="characters" spellcheck="false" dir="ltr" placeholder="${esc(p.codePlaceholder)}" />
              </label>
              <button type="submit" class="${BTN_HERO} w-full">${esc(p.submit)} ${icon('search', 'h-4 w-4')}</button>
            </form>
            <p class="mt-4 hidden rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600" data-pay-status role="status" aria-live="polite"></p>
            <p class="mt-4 hidden rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" data-pay-error role="alert"></p>
            <div class="mt-6 hidden rounded-2xl border border-slate-200/80 bg-slate-50 p-5 sm:p-6" data-pay-result>
              <p class="text-xs font-extrabold uppercase tracking-[0.16em] text-orange-700 rtl:normal-case rtl:tracking-normal">${esc(p.resultEyebrow)}</p>
              <h2 class="mt-1 font-display text-xl font-extrabold tracking-tight text-ink rtl:tracking-normal" data-pay-title></h2>
              <p class="mt-2 text-sm leading-relaxed text-slate-600" data-pay-notes></p>
              <dl class="mt-4 grid gap-2 text-sm">
                <div class="flex flex-wrap items-baseline justify-between gap-2 border-t border-slate-200/70 pt-2">
                  <dt class="font-semibold text-slate-500">${esc(p.amount)}</dt>
                  <dd class="font-display text-2xl font-extrabold text-ink" data-pay-amount></dd>
                </div>
                <div class="hidden flex-wrap items-baseline justify-between gap-2 border-t border-slate-200/70 pt-2" data-pay-expires-row>
                  <dt class="font-semibold text-slate-500">${esc(p.expires)}</dt>
                  <dd class="font-bold text-ink" data-pay-expires></dd>
                </div>
              </dl>
              <a class="${BTN_HERO} mt-5 w-full" data-pay-link href="#" target="_blank" rel="noopener">${esc(p.payNow)} ${icon('arrow', 'h-4 w-4 rtl:-scale-x-100')}</a>
              <p class="mt-3 text-xs leading-relaxed text-slate-600">${esc(p.secureNote)}</p>
            </div>
            <p class="mt-6 text-center text-sm text-slate-600">
              <a class="font-bold text-indigo-900 underline decoration-indigo-900/30 underline-offset-4 ${LINK_FOCUS}" href="${helpLink}" target="_blank" rel="noopener">${esc(p.help)}</a>
            </p>
          </div>
        </div>
      </section>`;

  return renderShell({
    locale,
    dict,
    active: 'pay',
    title: `${p.title} · North Star Travel`,
    description: p.lead,
    canonicalPath: pageUrl(locale, 'pay'),
    noindex: true,
    body
  });
}

/* ------------------------------------------------------------------ */
/* Build orchestration                                                */
/* ------------------------------------------------------------------ */

const outputs = new Map();
const allPaths = new Set();

function add(relPath, html, indexable = true) {
  const file = join(SITE_ROOT, relPath);
  outputs.set(file, html);
  if (indexable) allPaths.add('/' + relPath.replaceAll('\\', '/').replace(/index\.html$/, ''));
}

for (const locale of LOCALE_CODES) {
  add(join(locale, 'index.html'), renderHomePage(locale));
  add(join(locale, 'destinations', 'index.html'), renderDestinationsIndex(locale));
  for (const country of COUNTRIES) {
    add(join(locale, 'destinations', country.slug, 'index.html'), renderCountryPage(country, locale, 'overview'));
    for (const view of ['cities', 'attractions', 'hotels', 'restaurants', 'malls', 'weather', 'offers']) {
      add(join(locale, 'destinations', country.slug, view, 'index.html'), renderCountryPage(country, locale, view));
    }
  }
  add(join(locale, 'packages', 'index.html'), renderPackagesPage(locale));
  add(join(locale, 'services', 'index.html'), renderServicesPage(locale));
  add(join(locale, 'about', 'index.html'), renderAboutPage(locale));
  add(join(locale, 'tips', 'index.html'), renderTipsIndex(locale));
  for (const tip of TIPS) {
    add(join(locale, 'tips', tip.slug, 'index.html'), renderTipPage(tip, locale));
  }
  add(join(locale, 'testimonials', 'index.html'), renderTestimonialsPage(locale));
  add(join(locale, 'consultation', 'index.html'), renderConsultationPage(locale));
  add(join(locale, 'consultation', 'success', 'index.html'), renderConsultationSuccessPage(locale), false);
  add(join(locale, 'booking', 'index.html'), renderBookingPage(locale));
  add(join(locale, 'contact', 'index.html'), renderContactPage(locale));
  add(join(locale, 'search', 'index.html'), renderSearchPage(locale));
  add(join(locale, 'pay', 'index.html'), renderPayPage(locale), false);
  add(join(locale, 'privacy', 'index.html'), renderLegalPage('privacy', locale));
  add(join(locale, 'terms', 'index.html'), renderLegalPage('terms', locale));
}
add('index.html', renderRootPage());
add('404.html', renderNotFoundPage());

/* Search index (per locale) */
function buildSearchIndex(locale) {
  const dict = loadDictionary(locale);
  const cat = {
    page: dict.nav.home,
    destination: dict.nav.destinations,
    hotel: dict.pages.country.hotels,
    attraction: dict.pages.country.attractions,
    city: dict.pages.country.cities,
    restaurant: dict.pages.country.restaurants,
    mall: dict.pages.country.malls,
    tip: dict.nav.tips,
    package: dict.nav.packages
  };
  const items = [];
  const push = (title, url, desc, category) => items.push({ title, url, desc: desc.slice(0, 160), cat: category });

  push(dict.nav.home, `/${locale}/`, dict.meta.description, cat.page);
  push(dict.nav.destinations, `/${locale}/destinations/`, dict.pages.destinations.lead, cat.page);
  push(dict.nav.packages, `/${locale}/packages/`, dict.pages.packages.lead, cat.page);
  push(dict.nav.services, `/${locale}/services/`, dict.pages.services.lead, cat.page);
  push(dict.nav.tips, `/${locale}/tips/`, dict.pages.tips.lead, cat.page);
  push(dict.nav.about, `/${locale}/about/`, dict.pages.about.lead, cat.page);
  push(dict.nav.booking, `/${locale}/booking/`, dict.pages.booking.lead, cat.page);
  push(dict.pages.consultation.eyebrow, `/${locale}/consultation/`, dict.pages.consultation.lead, cat.page);
  push(dict.nav.contact, `/${locale}/contact/`, dict.pages.contact.lead, cat.page);
  push(dict.pages.testimonials.title, `/${locale}/testimonials/`, dict.pages.testimonials.lead, cat.page);

  for (const country of COUNTRIES) {
    const name = loc(country.name, locale);
    const base = pageUrl(locale, 'destinations', country.slug);
    push(name, base, loc(country.summary, locale), cat.destination);
    for (const view of ['cities', 'attractions', 'hotels', 'restaurants', 'malls', 'weather', 'offers']) {
      const label = dict.pages.country[view];
      push(`${name} — ${label}`, `${base}${view}/`, dict.pages.country[`${view}Lead`] || '', cat.destination);
    }
    for (const city of country.cities) push(loc(city.name, locale), `${base}cities/`, loc(city.blurb, locale), cat.city);
    for (const a of country.attractions) push(loc(a.name, locale), `${base}attractions/`, loc(a.desc, locale), cat.attraction);
    for (const h of country.hotels) push(loc(h.name, locale), `${base}hotels/`, `${name} · ${loc(h.area, locale)}`, cat.hotel);
    for (const r of country.restaurants) push(loc(r.name, locale), `${base}restaurants/`, `${name} · ${loc(r.cuisine, locale)}`, cat.restaurant);
    for (const m of country.malls) push(loc(m.name, locale), `${base}malls/`, name, cat.mall);
    for (const o of country.offers) push(loc(o.title, locale), `${base}offers/`, loc(o.includes, locale), cat.package);
  }
  for (const item of [...PACKAGES, ...SHORT_TRIPS]) {
    push(pickLocalized(item, 'name', locale), `/${locale}/packages/`, pickLocalized(item, 'route', locale), cat.package);
  }
  for (const service of SERVICES) push(loc(service.title, locale), `/${locale}/services/`, loc(service.body, locale), cat.page);
  for (const tip of TIPS) push(loc(tip.title, locale), pageUrl(locale, 'tips', tip.slug), loc(tip.excerpt, locale), cat.tip);
  return items;
}

for (const locale of LOCALE_CODES) {
  outputs.set(join(SITE_ROOT, 'assets', `search-${locale}.json`), JSON.stringify(buildSearchIndex(locale)));
}

// Currency table shared by every page (generated from src/currency.mjs so the rates stay in one place).
outputs.set(
  join(SITE_ROOT, 'assets', 'currency.js'),
  `window.NORTHSTAR_CURRENCY = ${JSON.stringify({ base: BASE_CURRENCY, default: DEFAULT_CURRENCY, currencies: CURRENCIES })};\n`
);

/* Sitemap */
function buildSitemap() {
  const standard = new Set();
  for (const locale of LOCALE_CODES) {
    for (const p of allPaths) {
      if (p.startsWith(`/${locale}/`) || p === `/${locale}/`) standard.add(p);
    }
  }
  const roots = new Set();
  for (const p of standard) {
    const rest = p.replace(/^\/(en|ar|ms)(?=\/|$)/, '');
    roots.add(rest === '' ? '/' : rest);
  }
  const urls = [...roots]
    .sort()
    .map((rest) => {
      const locPath = (code) => `${SITE_ORIGIN}/${code}${rest === '/' ? '/' : rest}`;
      const alts = LOCALE_CODES.map(
        (code) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${locPath(code)}" />`
      ).join('\n');
      return `  <url>\n    <loc>${locPath(DEFAULT_LOCALE)}</loc>\n${alts}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${locPath(DEFAULT_LOCALE)}" />\n  </url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
}

outputs.set(join(SITE_ROOT, 'sitemap.xml'), buildSitemap());
outputs.set(
  join(SITE_ROOT, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`
);

/* 1. Write rendered pages first so Tailwind can scan the final HTML. */
function writeFile(file, content) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content, 'utf8');
}
for (const [file, content] of outputs) writeFile(file, content);

/* 2. Compile Tailwind CSS against the finished HTML. */
const requireRoot = createRequire(new URL('../package.json', import.meta.url));
const postcss = requireRoot('postcss');
const tailwindcss = requireRoot('@tailwindcss/postcss');
const tailwindInput = readFileSync(join(HERE, 'tailwind.css'), 'utf8');
const compiled = await postcss([tailwindcss()]).process(tailwindInput, {
  from: join(HERE, 'tailwind.css')
});
let css = compiled.css;
try {
  const { transform } = requireRoot('lightningcss');
  css = transform({ filename: join(SITE_ROOT, 'assets', 'site.css'), code: Buffer.from(css), minify: true }).code.toString();
} catch (error) {
  console.warn('lightningcss minify skipped:', error.message);
}
writeFile(join(SITE_ROOT, 'assets', 'site.css'), css);

/* 3. Stamp every asset URL with a content hash so caches never pair stale CSS with new HTML. */
const version = createHash('sha256')
  .update(css)
  .update(readFileSync(join(SITE_ROOT, 'assets', 'app.js')))
  .update(readFileSync(join(SITE_ROOT, 'assets', 'currency.js')))
  .update(readFileSync(join(SITE_ROOT, 'assets', 'logo.png')))
  .update(readFileSync(join(SITE_ROOT, 'assets', 'malaysia-wonders.webp')))
  .update(readFileSync(join(SITE_ROOT, 'assets', 'gallery', 'kuala-lumpur.webp')))
  .update(readFileSync(join(SITE_ROOT, 'assets', 'gallery', 'singapore.webp')))
  .update(readFileSync(join(SITE_ROOT, 'assets', 'favicon-32.png')))
  .update(readFileSync(join(SITE_ROOT, 'assets', 'favicon-192.png')))
  .update(readFileSync(join(SITE_ROOT, 'assets', 'apple-touch-icon.png')))
  .update(readFileSync(join(SITE_ROOT, 'favicon.ico')))
  .digest('hex')
  .slice(0, 10);
for (const [file, content] of outputs) {
  if (!file.endsWith('.html')) continue;
  writeFile(file, content.replaceAll(VERSION_TOKEN, version));
}
const htmlCount = [...outputs.keys()].filter((file) => file.endsWith('.html')).length;
console.log(`wrote ${htmlCount} HTML pages + sitemap + robots + 3 search indexes`);
console.log(`wrote assets/site.css v${version} (${css.length} bytes)`);
