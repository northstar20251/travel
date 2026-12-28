// Multi-currency display for northstars.my.
// All prices are stored in Malaysian Ringgit (MYR). Fixed, consistent rates are applied
// everywhere (no live API): 1 MYR = 0.85 SAR, and every other currency is derived from that
// same SAR peg so a price converts to the same SAR value on every page.

export const BASE_CURRENCY = 'MYR';
export const DEFAULT_CURRENCY = 'SAR';
export const SAR_PER_MYR = 0.85;

// rate = units of this currency for 1 MYR
export const CURRENCIES = [
  {
    code: 'SAR',
    label: 'SAR',
    rate: 0.85,
    name: { en: 'Saudi Riyal (SAR)', ar: 'ريال سعودي (SAR)', ms: 'Riyal Saudi (SAR)' }
  },
  {
    code: 'AED',
    label: 'AED',
    rate: 0.8324,
    name: { en: 'UAE Dirham (AED)', ar: 'درهم إماراتي (AED)', ms: 'Dirham UAE (AED)' }
  },
  {
    code: 'KWD',
    label: 'KWD',
    rate: 0.0695,
    name: { en: 'Kuwaiti Dinar (KWD)', ar: 'دينار كويتي (KWD)', ms: 'Dinar Kuwait (KWD)' }
  },
  {
    code: 'QAR',
    label: 'QAR',
    rate: 0.8255,
    name: { en: 'Qatari Riyal (QAR)', ar: 'ريال قطري (QAR)', ms: 'Riyal Qatar (QAR)' }
  },
  {
    code: 'BHD',
    label: 'BHD',
    rate: 0.0854,
    name: { en: 'Bahraini Dinar (BHD)', ar: 'دينار بحريني (BHD)', ms: 'Dinar Bahrain (BHD)' }
  },
  {
    code: 'OMR',
    label: 'OMR',
    rate: 0.0872,
    name: { en: 'Omani Rial (OMR)', ar: 'ريال عماني (OMR)', ms: 'Rial Oman (OMR)' }
  },
  {
    code: 'JOD',
    label: 'JOD',
    rate: 0.1607,
    name: { en: 'Jordanian Dinar (JOD)', ar: 'دينار أردني (JOD)', ms: 'Dinar Jordan (JOD)' }
  },
  {
    code: 'EGP',
    label: 'EGP',
    rate: 10.93,
    name: { en: 'Egyptian Pound (EGP)', ar: 'جنيه مصري (EGP)', ms: 'Paun Mesir (EGP)' }
  },
  {
    code: 'USD',
    label: 'USD',
    rate: 0.2267,
    name: { en: 'US Dollar (USD)', ar: 'دولار أمريكي (USD)', ms: 'Dolar AS (USD)' }
  },
  {
    code: 'EUR',
    label: 'EUR',
    rate: 0.2083,
    name: { en: 'Euro (EUR)', ar: 'يورو (EUR)', ms: 'Euro (EUR)' }
  },
  {
    code: 'GBP',
    label: 'GBP',
    rate: 0.1799,
    name: { en: 'British Pound (GBP)', ar: 'جنيه إسترليني (GBP)', ms: 'Paun British (GBP)' }
  },
  {
    code: 'MYR',
    label: 'RM',
    rate: 1,
    name: { en: 'Malaysian Ringgit (RM)', ar: 'رينغيت ماليزي (RM)', ms: 'Ringgit Malaysia (RM)' }
  }
];

const byCode = new Map(CURRENCIES.map((currency) => [currency.code, currency]));
const numberFormat = new Intl.NumberFormat('en-GB', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2
});

export function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function convertFromMyr(myr, code) {
  const currency = byCode.get(code) || byCode.get(DEFAULT_CURRENCY);
  return roundMoney(Number(myr) * currency.rate);
}

/** e.g. formatPrice(4900, 'SAR') → "SAR 4,165" and formatPrice(4900, 'MYR') → "RM 4,900". */
export function formatPrice(myr, code) {
  const currency = byCode.get(code) || byCode.get(DEFAULT_CURRENCY);
  return `${currency.label} ${numberFormat.format(convertFromMyr(myr, code))}`;
}

export function currencyByCode(code) {
  return byCode.get(code) || null;
}
