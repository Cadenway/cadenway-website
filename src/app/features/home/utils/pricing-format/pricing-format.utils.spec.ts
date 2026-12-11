import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { beforeAll, describe, expect, it } from 'vitest';

import {
  formatAmount,
  formatCount,
  formatRatio,
  formatRetention,
  formatStorage,
} from './pricing-format.utils';

describe('pricing formats', () => {
  beforeAll(() => {
    registerLocaleData(localeFr);
  });

  it.each([
    [500, 'en-US', '€5'],
    [0, 'en-US', '€0'],
    [30_000_000, 'en-US', '€300,000'],
    [500, 'fr', '5 €'],
    [30_000_000, 'fr', '300 000 €'],
  ])('writes %s cents in %s as %s', (minorUnits, localeId, text) => {
    expect(formatAmount(minorUnits, 'EUR', localeId)).toBe(text);
  });

  it('groups thousands per locale', () => {
    expect(formatCount(500_000, 'en-US')).toBe('500,000');
    expect(formatCount(10_000, 'fr')).toBe('10 000');
  });

  it('writes storage in gigabytes, and in terabytes from 1 TB', () => {
    expect(formatStorage(5_000_000_000, 'en-US')).toBe('5 GB');
    expect(formatStorage(100_000_000_000, 'en-US')).toBe('100 GB');
    expect(formatStorage(1_000_000_000_000, 'en-US')).toBe('1 TB');
  });

  it('writes a retention in years when it is whole years, in days otherwise', () => {
    expect(formatRetention(90, 'en-US')).toBe('90 days');
    expect(formatRetention(1, 'en-US')).toBe('1 day');
    expect(formatRetention(365, 'en-US')).toBe('1 year');
    expect(formatRetention(730, 'en-US')).toBe('2 years');
  });

  it('writes a ratio as a percentage per locale', () => {
    expect(formatRatio(0.999, 'en-US')).toBe('99.9%');
    expect(formatRatio(0.999, 'fr')).toBe('99,9 %');
  });
});
