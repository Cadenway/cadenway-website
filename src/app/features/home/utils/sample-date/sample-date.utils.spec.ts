import { describe, expect, it } from 'vitest';

import { sampleDate } from './sample-date.utils';

describe('sampleDate', () => {
  it.each([
    ['2026-11-12', 'en-US', 'Nov 12'],
    ['2026-11-12', 'fr', '12 nov.'],
    ['2026-11-01', 'en-US', 'Nov 1'],
  ])('writes %s in %s as %s', (date, localeId, text) => {
    expect(sampleDate(date, localeId)).toBe(text);
  });
});
