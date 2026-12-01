/**
 * Currency conversion and formatting. Catalog prices are stored in COP.
 */

export interface CurrencyConfig {
  symbol: string;
  locale: string;
  decimals: number;
  /** How many COP one unit of this currency is worth. */
  copPerUnit: number;
}

export const BASE_CURRENCY = 'COP';

export const CURRENCIES: Record<string, CurrencyConfig> = {
  COP: { symbol: '$', locale: 'es-CO', decimals: 0, copPerUnit: 1 },
  USD: { symbol: 'US$', locale: 'en-US', decimals: 2, copPerUnit: 4000 },
};

export function convertFromCop(amountCop: number, currency: string): number {
  const { copPerUnit, decimals } = CURRENCIES[currency];
  const factor = 10 ** decimals;
  return Math.round((amountCop / copPerUnit) * factor) / factor;
}

/** Formats an amount expressed in COP in the customer's currency, e.g. `$ 59.000` or `US$ 14.75`. */
export function formatMoney(amountCop: number, currency: string = BASE_CURRENCY): string {
  const { symbol, locale, decimals } = CURRENCIES[currency];
  const amount = convertFromCop(amountCop, currency);
  const digits = amount.toLocaleString(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${symbol} ${digits}`;
}
