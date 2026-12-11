import { getCountryCurrencyByCode } from './currencies';

let activeCurrencyConfig = {
  country: 'IN',
  currencyCode: 'INR',
  currencySymbol: '₹',
  currencyLocale: 'en-IN'
};

export const setActiveCurrencyConfig = (settings = {}) => {
  const fallback = getCountryCurrencyByCode(settings?.country || 'IN');
  activeCurrencyConfig = {
    country: settings?.country || fallback.code,
    currencyCode: settings?.currencyCode || fallback.currencyCode,
    currencySymbol: settings?.currencySymbol || fallback.symbol,
    currencyLocale: settings?.currencyLocale || fallback.locale
  };
};

export const getCurrencySymbol = (settings) =>
  settings?.currencySymbol || activeCurrencyConfig.currencySymbol || '₹';

export const formatCurrency = (amount, settings) => {
  const num = parseFloat(amount) || 0;
  const fallback = getCountryCurrencyByCode(settings?.country || activeCurrencyConfig.country);
  const symbol = settings?.currencySymbol || activeCurrencyConfig.currencySymbol || fallback.symbol;
  const locale = settings?.currencyLocale || activeCurrencyConfig.currencyLocale || fallback.locale;
  const code = settings?.currencyCode || activeCurrencyConfig.currencyCode || fallback.currencyCode;
  const decimals = code === 'JPY' || code === 'KRW' || code === 'VND' ? 0 : 2;

  const absFormatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(Math.abs(num));

  const sign = num < 0 ? '-' : '';
  const needsSpace = symbol.length > 1 && !symbol.endsWith('$');
  return `${sign}${symbol}${needsSpace ? ' ' : ''}${absFormatted}`;
};

export const formatDateDisplay = (dateString) => {
  if (!dateString) return '';
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return dateString;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
};

export const formatDateInput = (date = new Date()) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
