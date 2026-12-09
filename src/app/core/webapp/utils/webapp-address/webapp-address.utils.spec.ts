import { describe, expect, it } from 'vitest';

import { webappSignInAddress } from './webapp-address.utils';

describe('webappSignInAddress', () => {
  it.each([
    ['en', 'https://app.cadenway.com/en/login'],
    ['en-US', 'https://app.cadenway.com/en/login'],
    ['fr', 'https://app.cadenway.com/fr/login'],
    ['de', 'https://app.cadenway.com/en/login'],
  ])('opens the sign-in screen for %s at %s', (localeId: string, expected: string) => {
    expect(webappSignInAddress(localeId)).toBe(expected);
  });
});
