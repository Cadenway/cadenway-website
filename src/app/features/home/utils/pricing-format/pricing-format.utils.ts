import { formatCurrency, formatNumber, formatPercent } from '@angular/common';

/**
 * Constant BYTES_PER_TERABYTE
 *
 * @description
 * Decimal bytes in a terabyte, the unit the billing catalog counts storage in.
 *
 * @type {number}
 */
const BYTES_PER_TERABYTE: number = 1_000_000_000_000;

/**
 * Constant BYTES_PER_GIGABYTE
 *
 * @description
 * Decimal bytes in a gigabyte.
 *
 * @type {number}
 */
const BYTES_PER_GIGABYTE: number = 1_000_000_000;

/**
 * Constant DAYS_PER_YEAR
 *
 * @description
 * Days of a retention the catalog counts as one year (`auditLogRetentionDays` 365 on Team).
 *
 * @type {number}
 */
const DAYS_PER_YEAR: number = 365;

/**
 * Function formatAmount
 *
 * @description
 * Writes an amount in the currency's smallest unit with Angular's currency format for the locale:
 * the narrow symbol (read from `Intl`, as Angular advises) where the locale puts it, thousands
 * grouped, cents only when there are some ("€5", "€300,000" in English; "5 €", "300 000 €" in
 * French).
 *
 * @param {number} minorUnits - Amount in the currency's smallest unit (cents).
 * @param {string} currency - ISO 4217 currency code.
 * @param {string} localeId - Locale id of the build.
 * @returns {string} The formatted amount.
 */
export function formatAmount(minorUnits: number, currency: string, localeId: string): string {
  const symbol: string =
    new Intl.NumberFormat(localeId, {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
    })
      .formatToParts(0)
      .find((part: Intl.NumberFormatPart): boolean => part.type === 'currency')?.value ?? currency;
  return formatCurrency(minorUnits / 100, localeId, symbol, currency, '1.0-2');
}

/**
 * Function formatCount
 *
 * @description
 * Writes a whole number with the locale's thousands grouping ("10,000" or "10 000").
 *
 * @param {number} value - The number.
 * @param {string} localeId - Locale id of the build.
 * @returns {string} The formatted number.
 */
export function formatCount(value: number, localeId: string): string {
  return formatNumber(value, localeId, '1.0-0');
}

/**
 * Function formatStorage
 *
 * @description
 * Writes a storage allowance in decimal units: terabytes from 1 TB, gigabytes below ("5 GB",
 * "1 TB"; "5 Go", "1 To" in French).
 *
 * @param {number} bytes - Allowance in decimal bytes.
 * @param {string} localeId - Locale id of the build.
 * @returns {string} The translated allowance.
 */
export function formatStorage(bytes: number, localeId: string): string {
  if (bytes >= BYTES_PER_TERABYTE) {
    const amount: string = formatNumber(bytes / BYTES_PER_TERABYTE, localeId, '1.0-1');
    return $localize`:@@home.pricing.unit.terabytes:${amount}:AMOUNT: TB`;
  }
  const amount: string = formatNumber(bytes / BYTES_PER_GIGABYTE, localeId, '1.0-1');
  return $localize`:@@home.pricing.unit.gigabytes:${amount}:AMOUNT: GB`;
}

/**
 * Function formatRetention
 *
 * @description
 * Writes a retention period: in years when it is a whole number of years ("1 year"), in days
 * otherwise ("90 days"). Retentions are at least one day, where English and French plurals agree.
 *
 * @param {number} days - Retention in days.
 * @param {string} localeId - Locale id of the build.
 * @returns {string} The translated period.
 */
export function formatRetention(days: number, localeId: string): string {
  if (days % DAYS_PER_YEAR === 0) {
    const years: number = days / DAYS_PER_YEAR;
    const count: string = formatCount(years, localeId);
    return years === 1
      ? $localize`:@@home.pricing.unit.year:${count}:COUNT: year`
      : $localize`:@@home.pricing.unit.years:${count}:COUNT: years`;
  }
  const count: string = formatCount(days, localeId);
  return days === 1
    ? $localize`:@@home.pricing.unit.day:${count}:COUNT: day`
    : $localize`:@@home.pricing.unit.days:${count}:COUNT: days`;
}

/**
 * Function formatRatio
 *
 * @description
 * Writes a ratio as a percentage with the locale's notation, up to one decimal ("99.9%",
 * "99,9 %").
 *
 * @param {number} ratio - The ratio, 0.999 for 99.9%.
 * @param {string} localeId - Locale id of the build.
 * @returns {string} The formatted percentage.
 */
export function formatRatio(ratio: number, localeId: string): string {
  return formatPercent(ratio, localeId, '1.0-1');
}
