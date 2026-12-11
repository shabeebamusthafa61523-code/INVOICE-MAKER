export const COUNTRY_CURRENCIES = [
  { code: 'IN', name: 'India', currencyCode: 'INR', symbol: '₹', locale: 'en-IN' },
  { code: 'AE', name: 'United Arab Emirates', currencyCode: 'AED', symbol: 'AED', locale: 'en-AE' },
  { code: 'SA', name: 'Saudi Arabia', currencyCode: 'SAR', symbol: 'SAR', locale: 'en-SA' },
  { code: 'QA', name: 'Qatar', currencyCode: 'QAR', symbol: 'QAR', locale: 'en-QA' },
  { code: 'OM', name: 'Oman', currencyCode: 'OMR', symbol: 'OMR', locale: 'en-OM' },
  { code: 'KW', name: 'Kuwait', currencyCode: 'KWD', symbol: 'KWD', locale: 'en-KW' },
  { code: 'BH', name: 'Bahrain', currencyCode: 'BHD', symbol: 'BHD', locale: 'en-BH' },
  { code: 'US', name: 'United States', currencyCode: 'USD', symbol: '$', locale: 'en-US' },
  { code: 'GB', name: 'United Kingdom', currencyCode: 'GBP', symbol: '£', locale: 'en-GB' },
  { code: 'EU', name: 'European Union (Euro)', currencyCode: 'EUR', symbol: '€', locale: 'en-IE' },
  { code: 'AU', name: 'Australia', currencyCode: 'AUD', symbol: 'A$', locale: 'en-AU' },
  { code: 'CA', name: 'Canada', currencyCode: 'CAD', symbol: 'C$', locale: 'en-CA' },
  { code: 'SG', name: 'Singapore', currencyCode: 'SGD', symbol: 'S$', locale: 'en-SG' },
  { code: 'MY', name: 'Malaysia', currencyCode: 'MYR', symbol: 'RM', locale: 'en-MY' },
  { code: 'JP', name: 'Japan', currencyCode: 'JPY', symbol: '¥', locale: 'ja-JP' },
  { code: 'CN', name: 'China', currencyCode: 'CNY', symbol: '¥', locale: 'zh-CN' },
  { code: 'CH', name: 'Switzerland', currencyCode: 'CHF', symbol: 'CHF', locale: 'de-CH' },
  { code: 'NZ', name: 'New Zealand', currencyCode: 'NZD', symbol: 'NZ$', locale: 'en-NZ' },
  { code: 'ZA', name: 'South Africa', currencyCode: 'ZAR', symbol: 'R', locale: 'en-ZA' },
  { code: 'LK', name: 'Sri Lanka', currencyCode: 'LKR', symbol: 'Rs', locale: 'en-LK' },
  { code: 'NP', name: 'Nepal', currencyCode: 'NPR', symbol: 'रू', locale: 'ne-NP' },
  { code: 'BD', name: 'Bangladesh', currencyCode: 'BDT', symbol: '৳', locale: 'en-BD' },
  { code: 'PK', name: 'Pakistan', currencyCode: 'PKR', symbol: 'Rs', locale: 'en-PK' },
  { code: 'TH', name: 'Thailand', currencyCode: 'THB', symbol: '฿', locale: 'th-TH' },
  { code: 'ID', name: 'Indonesia', currencyCode: 'IDR', symbol: 'Rp', locale: 'id-ID' },
  { code: 'PH', name: 'Philippines', currencyCode: 'PHP', symbol: '₱', locale: 'en-PH' },
  { code: 'VN', name: 'Vietnam', currencyCode: 'VND', symbol: '₫', locale: 'vi-VN' },
  { code: 'KR', name: 'South Korea', currencyCode: 'KRW', symbol: '₩', locale: 'ko-KR' },
  { code: 'NG', name: 'Nigeria', currencyCode: 'NGN', symbol: '₦', locale: 'en-NG' },
  { code: 'KE', name: 'Kenya', currencyCode: 'KES', symbol: 'KSh', locale: 'en-KE' },
  { code: 'BR', name: 'Brazil', currencyCode: 'BRL', symbol: 'R$', locale: 'pt-BR' },
  { code: 'MX', name: 'Mexico', currencyCode: 'MXN', symbol: 'MX$', locale: 'es-MX' }
];

export const getCountryCurrencyByCode = (countryCode = 'IN') => {
  const code = String(countryCode || 'IN').trim().toUpperCase();
  return COUNTRY_CURRENCIES.find((c) => c.code === code) || COUNTRY_CURRENCIES[0];
};
