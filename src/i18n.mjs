// Central locale configuration for northstars.my (plain static build).
// Used by src/build.mjs at build time; no runtime API is involved.

export const DEFAULT_LOCALE = 'ar';
export const SITE_ORIGIN = 'https://northstars.my';

export const LOCALES = {
  en: { label: 'English', shortLabel: 'English', dir: 'ltr' },
  ar: { label: 'العربية', shortLabel: 'العربية', dir: 'rtl' },
  ms: { label: 'Bahasa Melayu', shortLabel: 'Malay', dir: 'ltr' }
};

export const LOCALE_CODES = Object.keys(LOCALES);

export function isLocale(value) {
  return LOCALE_CODES.includes(value);
}

/**
 * pickLocalized(record, field, locale)
 * Reads `${field}_${locale}` (e.g. `name_ar`, `description_ms`) and falls back
 * to the base English field (`record[field]` or `${field}_en`) whenever a
 * translation is missing or empty.
 */
/**
 * loc(value, locale)
 * Reads a { en, ar, ms } triplet (used by travel-data.mjs) and falls back to English.
 */
export function loc(value, locale = DEFAULT_LOCALE) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const picked = value[locale];
    if (typeof picked === 'string' && picked.trim() !== '') return picked;
    return value[DEFAULT_LOCALE] || value.en || '';
  }
  return value === undefined || value === null ? '' : String(value);
}

export function pickLocalized(record, field, locale = DEFAULT_LOCALE) {
  if (!record || !field) return '';
  const candidates = [`${field}_${locale}`, field, `${field}_${DEFAULT_LOCALE}`];
  for (const key of candidates) {
    const value = record[key];
    if (typeof value === 'string') {
      if (value.trim() !== '') return value;
    } else if (Array.isArray(value)) {
      if (value.length > 0) return value;
    } else if (value !== null && value !== undefined) {
      return value;
    }
  }
  return '';
}
