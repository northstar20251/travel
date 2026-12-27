#!/usr/bin/env node
// Static build for tour.northstars.my.
// Generates the root language gate plus /en/, /ar/ and /ms/ pages into apps/tour
// and compiles the Tailwind CSS stylesheet into assets/site.css.
// Usage: node apps/tour/src/build.mjs
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { CONTACT, DESTINATIONS, PACKAGES, SHORT_TRIPS } from './content.mjs';
import { DEFAULT_LOCALE, LOCALE_CODES, LOCALES, SITE_ORIGIN, pickLocalized } from './i18n.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = join(HERE, '..');

const OG_LOCALES = { en: 'en_US', ar: 'ar_AR', ms: 'ms_MY' };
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
const BTN_CARD = `${BTN_BASE} mt-auto w-full px-5 py-3 text-sm shadow-sm hover:shadow-md ${RING}`;
const BTN_HEADER = `${BTN_BASE} px-4 py-2 text-[0.8125rem] shadow-sm hover:shadow-md ${RING}`;
const BTN_FLOAT = `${BTN_BASE} fixed end-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 px-5 py-3 text-sm shadow-md shadow-orange-500/30 hover:shadow-lg ${RING}`;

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
  if (locale === DEFAULT_LOCALE) return english;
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

function renderEyebrow(text) {
  return `<p class="mb-3 inline-flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-[0.16em] text-indigo-900 rtl:normal-case rtl:tracking-normal">
              <span class="inline-block h-0.5 w-5 rounded-full bg-orange-500" aria-hidden="true"></span>${esc(text)}
            </p>`;
}

function renderLanguageSwitcher(locale, dict) {
  const options = LOCALE_CODES.map((code) => {
    const config = LOCALES[code];
    const active = code === locale;
    const classes = active
      ? `rounded-full bg-indigo-950 px-2.5 py-1 text-xs font-bold text-white ${RING}`
      : `rounded-full px-2.5 py-1 text-xs font-bold text-slate-500 transition-colors hover:text-ink ${RING}`;
    const current = active ? ' aria-current="page"' : '';
    return `<a class="${classes}" href="/${code}/" hreflang="${code}" lang="${code}" data-locale="${code}"${current} title="${esc(config.label)}">${esc(config.shortLabel)}</a>`;
  });
  const separator = '<span class="h-3.5 w-px bg-slate-200" aria-hidden="true"></span>';
  return `<div class="flex items-center gap-0.5 rounded-full border border-slate-200/80 bg-white p-1 shadow-sm" role="group" aria-label="${esc(dict.language.label)}" dir="ltr">${options.join(separator)}</div>`;
}

function renderCard(item, locale, dict, common) {
  const name = pickLocalized(item, 'name', locale);
  const route = pickLocalized(item, 'route', locale);
  const unit = pickLocalized(item, 'unit', locale);
  const tag = pickLocalized(item, 'tag', locale);
  const features = pickLocalized(item, 'features', locale);
  const message = common.packageMessage
    .replaceAll('{name}', name)
    .replaceAll('{route}', route)
    .replaceAll('{price}', item.price);

  const ribbon = tag
    ? `<div class="absolute inset-x-0 -top-6 flex items-start">
                <b class="ms-6 rounded-t-xl bg-orange-500 px-3.5 py-1 text-xs font-semibold leading-4 text-indigo-950">${esc(tag)}</b>
              </div>
              <span class="absolute inset-x-0 top-0 h-1.5 w-full rounded-t-2xl bg-orange-500" aria-hidden="true"></span>`
    : `<span class="absolute inset-x-0 top-0 h-1.5 w-full rounded-t-2xl bg-linear-to-r from-sky-400 to-sky-300" aria-hidden="true"></span>`;

  return `<article class="relative flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white px-6 pb-6 pt-9 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md">
              ${ribbon}
              <h3 class="font-display text-xl font-bold leading-snug tracking-tight text-ink rtl:tracking-normal">${esc(name)}</h3>
              <p class="mb-4 mt-1 text-sm text-slate-500">${esc(route)}</p>
              <p class="mb-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 rounded-xl bg-slate-50 px-3.5 py-3">
                <small class="text-xs font-semibold text-slate-500">${esc(common.from)}</small>
                <strong class="font-display text-2xl font-extrabold tracking-tight text-ink"><bdi dir="ltr">RM ${esc(item.price)}</bdi></strong>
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
              <a class="${BTN_CARD}" href="${waLink(message)}" target="_blank" rel="noopener">${esc(common.ask)}</a>
            </article>`;
}

function renderDestinationChip(destination, locale, dict) {
  const name = pickLocalized(destination, 'name', locale);
  const message = dict.destinations.message.replaceAll('{destination}', name);
  return `<a class="inline-flex items-center rounded-full border border-slate-200/80 bg-white px-5 py-2.5 text-sm font-bold text-ink shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-orange-500 hover:shadow-md ${RING}" href="${waLink(message)}" target="_blank" rel="noopener">${esc(name)}</a>`;
}

function renderHeroMiniCard(item, locale, dict, common) {
  const name = pickLocalized(item, 'name', locale);
  const route = pickLocalized(item, 'route', locale);
  const unit = pickLocalized(item, 'unit', locale);
  const tag = pickLocalized(item, 'tag', locale);
  return `<article class="relative flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
              ${tag ? `<span class="mb-2 inline-flex w-fit rounded-full bg-orange-500 px-2.5 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-wide text-indigo-950">${esc(tag)}</span>` : ''}
              <h3 class="font-display text-base font-bold leading-snug text-ink">${esc(name)}</h3>
              <p class="mt-1 text-xs leading-relaxed text-slate-500">${esc(route)}</p>
              <p class="mt-auto flex flex-wrap items-baseline gap-x-1.5 pt-3">
                <small class="text-[0.7rem] font-semibold text-slate-500">${esc(common.from)}</small>
                <strong class="font-display text-xl font-extrabold text-ink"><bdi dir="ltr">RM ${esc(item.price)}</bdi></strong>
                <small class="text-[0.7rem] font-semibold text-slate-500">${esc(unit)}</small>
              </p>
            </article>`;
}

function renderHeroPanel(key, content, active) {
  return `<section role="tabpanel" id="hero-panel-${key}" aria-labelledby="hero-tab-${key}" data-hero-panel="${key}" tabindex="0" class="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"${active ? '' : ' hidden'}>${content}</section>`;
}

function renderHeroJump(href, label) {
  return `<p class="mt-6 text-start">
              <a class="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-4 py-2 text-sm font-bold text-indigo-900 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-500 hover:shadow-md ${RING}" href="${href}">${esc(label)}</a>
            </p>`;
}

function renderPage(locale) {
  const dict = loadDictionary(locale);
  const {
    meta,
    nav,
    hero,
    showcase,
    packages,
    shortTrips,
    destinations,
    booking,
    footer,
    float,
    common
  } = dict;
  const dir = LOCALES[locale].dir;
  const helpLink = waLink(common.tripPlanningMessage);

  const hreflang = [
    ...LOCALE_CODES.map(
      (code) => `<link rel="alternate" hreflang="${code}" href="${SITE_ORIGIN}/${code}/" />`
    ),
    `<link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}/${DEFAULT_LOCALE}/" />`
  ].join('\n    ');

  const packageCards = PACKAGES.map((item) => renderCard(item, locale, dict, common)).join(
    '\n            '
  );
  const shortTripCards = SHORT_TRIPS.map((item) => renderCard(item, locale, dict, common)).join(
    '\n            '
  );
  const destinationChips = DESTINATIONS.map((item) =>
    renderDestinationChip(item, locale, dict)
  ).join('\n              ');
  const steps = booking.steps
    .map(
      (
        step,
        index
      ) => `<li class="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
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
  const arrowIcon =
    '<svg class="h-[1.125rem] w-[1.125rem] shrink-0 rtl:-scale-x-100" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>';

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
        : 'border-slate-200/80 bg-white text-slate-600 hover:text-ink';
      return `<button type="button" role="tab" id="hero-tab-${key}" aria-selected="${selected}" aria-controls="hero-panel-${key}" tabindex="${selected ? '0' : '-1'}" data-hero-tab="${key}" class="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-4 py-2 text-sm font-bold transition-colors ${stateClasses} ${RING}">${esc(tabLabels[key])}</button>`;
    })
    .join('\n                ');

  const overviewContent = `<div class="grid items-center gap-10 text-center lg:grid-cols-[1.08fr_0.92fr] lg:gap-12 lg:text-start">
          <div class="order-2 animate-rise motion-reduce:animate-none lg:order-1">
            ${renderEyebrow(hero.eyebrow)}
            <h1 class="bg-linear-to-r from-ink via-[#2c3892] to-sea bg-clip-text pb-[0.08em] font-display text-[clamp(2.5rem,6vw,4.3rem)] font-extrabold leading-[1.05] tracking-[-0.035em] text-transparent rtl:bg-linear-to-l rtl:tracking-normal">${esc(hero.title)}</h1>
            <p class="mx-auto mt-5 max-w-prose text-lg leading-relaxed text-slate-600 sm:text-xl lg:mx-0">${esc(hero.lead)}</p>
            <p class="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <a class="${BTN_HERO}" href="#packages">${esc(hero.cta)}${arrowIcon}</a>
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

  const miniCards = (items) =>
    items.map((item) => renderHeroMiniCard(item, locale, dict, common)).join('\n                ');

  const packagesContent = `<div class="py-2">
          <div class="mx-auto max-w-2xl text-center lg:mx-0 lg:text-start">
            ${renderEyebrow(packages.eyebrow)}
            <h2 class="font-display text-3xl font-extrabold tracking-tight text-ink rtl:tracking-normal sm:text-4xl">${esc(packages.title)}</h2>
            <p class="mt-3 max-w-prose text-base leading-relaxed text-slate-600 sm:text-lg">${esc(packages.lead)}</p>
          </div>
          <div class="mt-6 grid gap-4 sm:grid-cols-3">
            ${miniCards(PACKAGES)}
          </div>
          ${renderHeroJump('#packages', jumpLabel)}
        </div>`;

  const shortTripsContent = `<div class="py-2">
          <div class="mx-auto max-w-2xl text-center lg:mx-0 lg:text-start">
            ${renderEyebrow(shortTrips.eyebrow)}
            <h2 class="font-display text-3xl font-extrabold tracking-tight text-ink rtl:tracking-normal sm:text-4xl">${esc(shortTrips.title)}</h2>
          </div>
          <div class="mt-6 grid gap-4 sm:grid-cols-3">
            ${miniCards(SHORT_TRIPS)}
          </div>
          ${renderHeroJump('#quick-escapes', jumpLabel)}
        </div>`;

  const destinationsContent = `<div class="py-2">
          <div class="mx-auto max-w-2xl text-center lg:mx-0 lg:text-start">
            ${renderEyebrow(destinations.eyebrow)}
            <h2 class="font-display text-3xl font-extrabold tracking-tight text-ink rtl:tracking-normal sm:text-4xl">${esc(destinations.title)}</h2>
            <p class="mt-3 max-w-prose text-base leading-relaxed text-slate-600 sm:text-lg">${esc(destinations.lead)}</p>
          </div>
          <div class="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start">
            ${DESTINATIONS.map((item) => renderDestinationChip(item, locale, dict)).join('\n            ')}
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

  return `<!doctype html>
<html lang="${locale}" dir="${dir}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>${esc(meta.title)}</title>
    <meta name="description" content="${esc(meta.description)}" />
    <link rel="canonical" href="${SITE_ORIGIN}/${locale}/" />
    ${hreflang}
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${esc(meta.title)}" />
    <meta property="og:description" content="${esc(meta.description)}" />
    <meta property="og:url" content="${SITE_ORIGIN}/${locale}/" />
    <meta property="og:locale" content="${OG_LOCALES[locale]}" />
    <link rel="icon" href="/favicon.ico?v=${VERSION_TOKEN}" sizes="any" />
    <link rel="icon" type="image/png" sizes="32x32" href="${asset('favicon-32.png')}" />
    <link rel="icon" type="image/png" sizes="192x192" href="${asset('favicon-192.png')}" />
    <link rel="apple-touch-icon" sizes="180x180" href="${asset('apple-touch-icon.png')}" />
    <link rel="stylesheet" href="${asset('site.css')}" />
    <script defer src="${asset('app.js')}"></script>
  </head>
  <body class="bg-paper font-sans text-slate-600 antialiased">
    <header class="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <nav class="mx-auto flex min-h-[4.5rem] max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 sm:px-6 lg:px-8">
        <a class="me-auto inline-flex items-center gap-2.5 rounded-full font-display text-lg font-extrabold tracking-tight text-ink ${LINK_FOCUS}" href="#top">
          <span class="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-slate-200/80 bg-white shadow-sm" aria-hidden="true">
            <img class="h-full w-full object-contain p-1" src="${asset('logo.png')}" width="40" height="36" alt="" />
          </span>
          ${esc(nav.brand)}
        </a>
        <a class="hidden text-sm font-semibold text-slate-600 transition-colors hover:text-ink md:inline-flex ${LINK_FOCUS}" href="#packages">${esc(nav.packages)}</a>
        <a class="hidden text-sm font-semibold text-slate-600 transition-colors hover:text-ink md:inline-flex ${LINK_FOCUS}" href="#booking">${esc(nav.howToBook)}</a>
        <a class="hidden text-sm font-semibold text-slate-600 transition-colors hover:text-ink md:inline-flex ${LINK_FOCUS}" href="#contact">${esc(nav.contact)}</a>
        ${renderLanguageSwitcher(locale, dict)}
        <a class="${BTN_HEADER}" href="${helpLink}" target="_blank" rel="noopener">${esc(nav.whatsapp)}</a>
      </nav>
    </header>
    <main id="top" class="relative isolate overflow-clip">
      <section class="relative overflow-hidden" id="hero">
        <div class="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(540px_380px_at_86%_34%,rgba(80,173,229,0.2),transparent_70%),radial-gradient(440px_320px_at_4%_86%,rgba(244,134,19,0.13),transparent_72%)]" aria-hidden="true"></div>
        <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div data-hero-tabs>
            <div role="tablist" aria-label="${esc(tablistLabel)}" class="flex items-center gap-2 overflow-x-auto pb-2">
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
          <div class="mt-8 flex flex-wrap gap-3">
              ${destinationChips}
          </div>
        </div>
      </section>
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
    </main>
    <footer id="contact" class="relative overflow-hidden bg-indigo-950 text-indigo-100">
      <div class="pointer-events-none absolute -bottom-36 -end-28 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(80,173,229,0.28),transparent_65%)]" aria-hidden="true"></div>
      <div class="relative z-10 mx-auto grid max-w-6xl gap-8 px-4 pb-28 pt-14 sm:grid-cols-2 sm:px-6 sm:py-20 lg:grid-cols-[1.25fr_1fr_1.25fr] lg:px-8">
        <div>
          <h2 class="font-display text-2xl font-extrabold tracking-tight text-white">${esc(footer.brand)}</h2>
          <p class="mt-1 text-indigo-200">${esc(footer.tagline)}</p>
        </div>
        <div>
          <h3 class="font-display text-base font-bold text-white">${esc(footer.ceoName)}</h3>
          <p class="mt-1 text-indigo-200">${esc(footer.ceoRole)}</p>
          <h3 class="mt-4 font-display text-base font-bold text-white">${esc(footer.name)}</h3>
          <p class="mt-1 text-indigo-200">${esc(footer.role)}</p>
        </div>
        <div>
          <h3 class="font-display text-base font-bold text-white">${esc(footer.contact)}</h3>
          <p class="mt-1">
            <a class="font-semibold text-white underline decoration-white/35 underline-offset-4 transition-colors hover:text-orange-200 focus-visible:ring-offset-indigo-950 ${LINK_FOCUS}" href="tel:+${CONTACT.phone}">${esc(footer.phone)} <bdi dir="ltr">${esc(CONTACT.phoneDisplay)}</bdi></a>
          </p>
          <p class="mt-1">
            <a class="font-semibold text-white underline decoration-white/35 underline-offset-4 transition-colors hover:text-orange-200 focus-visible:ring-offset-indigo-950 ${LINK_FOCUS}" href="${helpLink}" target="_blank" rel="noopener">${esc(footer.whatsapp)} <bdi dir="ltr">${esc(CONTACT.whatsappDisplay)}</bdi></a>
          </p>
          <p class="mt-1">
            <a class="font-semibold text-white underline decoration-white/35 underline-offset-4 transition-colors hover:text-orange-200 focus-visible:ring-offset-indigo-950 ${LINK_FOCUS}" href="mailto:${CONTACT.email}" dir="ltr">${esc(CONTACT.email)}</a>
          </p>
        </div>
      </div>
    </footer>
    <a class="${BTN_FLOAT}" href="${helpLink}" target="_blank" rel="noopener">${esc(float.cta)}</a>
  </body>
</html>
`;
}

function renderRootPage() {
  return `<!doctype html>
<html lang="en" dir="ltr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>North Star Travel</title>
    <meta name="robots" content="noindex" />
    <link rel="canonical" href="${SITE_ORIGIN}/en/" />
    <link rel="alternate" hreflang="en" href="${SITE_ORIGIN}/en/" />
    <link rel="alternate" hreflang="ar" href="${SITE_ORIGIN}/ar/" />
    <link rel="alternate" hreflang="ms" href="${SITE_ORIGIN}/ms/" />
    <link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}/en/" />
    <link rel="icon" href="/favicon.ico?v=${VERSION_TOKEN}" sizes="any" />
    <link rel="icon" type="image/png" sizes="32x32" href="${asset('favicon-32.png')}" />
    <link rel="icon" type="image/png" sizes="192x192" href="${asset('favicon-192.png')}" />
    <link rel="apple-touch-icon" sizes="180x180" href="${asset('apple-touch-icon.png')}" />
    <link rel="stylesheet" href="${asset('site.css')}" />
    <script>
      (function () {
        try {
          var saved = window.localStorage.getItem('tour.northstars.locale');
          if (saved === 'en' || saved === 'ar' || saved === 'ms') {
            window.location.replace('/' + saved + '/');
          }
        } catch (error) {
          /* storage unavailable – the meta refresh below still sends visitors to /en/ */
        }
      })();
    </script>
    <meta http-equiv="refresh" content="0; url=/en/" />
  </head>
  <body class="bg-paper font-sans text-slate-600 antialiased">
    <main class="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 class="font-display text-3xl font-extrabold tracking-tight text-ink">North Star Travel</h1>
      <p class="mt-3 max-w-prose text-lg leading-relaxed text-slate-600">Choose your language:</p>
      <ul class="mt-5 flex list-none flex-wrap gap-3 p-0">
        <li><a class="inline-flex items-center rounded-full border border-slate-200/80 bg-white px-5 py-2.5 text-sm font-bold text-ink shadow-sm transition hover:border-orange-500 hover:shadow-md ${RING}" href="/en/" lang="en" hreflang="en">English</a></li>
        <li><a class="inline-flex items-center rounded-full border border-slate-200/80 bg-white px-5 py-2.5 text-sm font-bold text-ink shadow-sm transition hover:border-orange-500 hover:shadow-md ${RING}" href="/ar/" lang="ar" hreflang="ar">العربية</a></li>
        <li><a class="inline-flex items-center rounded-full border border-slate-200/80 bg-white px-5 py-2.5 text-sm font-bold text-ink shadow-sm transition hover:border-orange-500 hover:shadow-md ${RING}" href="/ms/" lang="ms" hreflang="ms">Bahasa Melayu</a></li>
      </ul>
    </main>
  </body>
</html>
`;
}

function writeFile(file, content) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content, 'utf8');
}

// 1. Render every page first so Tailwind can scan the final HTML.
const outputs = new Map();
for (const locale of LOCALE_CODES) {
  outputs.set(join(SITE_ROOT, locale, 'index.html'), renderPage(locale));
}
outputs.set(join(SITE_ROOT, 'index.html'), renderRootPage());
for (const [file, html] of outputs) writeFile(file, html);

// 2. Compile the Tailwind stylesheet (build-time only, no runtime CSS-in-JS).
const requireRoot = createRequire(new URL('../package.json', import.meta.url));
const postcss = requireRoot('postcss');
const tailwindcss = requireRoot('@tailwindcss/postcss');
const tailwindInput = readFileSync(join(HERE, 'tailwind.css'), 'utf8');
const compiled = await postcss([tailwindcss()]).process(tailwindInput, {
  from: join(HERE, 'tailwind.css')
});
const css = compiled.css;
writeFile(join(SITE_ROOT, 'assets', 'site.css'), css);

// 3. Stamp every asset URL with a content hash so caches never pair stale CSS with new HTML.
const version = createHash('sha256')
  .update(css)
  .update(readFileSync(join(SITE_ROOT, 'assets', 'app.js')))
  .update(readFileSync(join(SITE_ROOT, 'assets', 'logo.png')))
  .update(readFileSync(join(SITE_ROOT, 'assets', 'malaysia-wonders.webp')))
  .digest('hex')
  .slice(0, 10);
for (const [file, html] of outputs) {
  writeFile(file, html.replaceAll(VERSION_TOKEN, version));
  console.log('wrote', file.slice(SITE_ROOT.length + 1).replaceAll('\\', '/'));
}
console.log(`wrote assets/site.css v${version} (${css.length} bytes)`);
