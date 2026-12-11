import { describe, expect, it } from 'vitest';

import { localeCookie } from './locale-cookie.utils';

describe('localeCookie', () => {
  it('remembers the locale for a year on the whole site, Secure over HTTPS only', () => {
    expect(localeCookie('fr', 'https:')).toBe(
      'cw_locale=fr; Path=/; Max-Age=31536000; SameSite=Lax; Secure',
    );
    expect(localeCookie('en', 'http:')).toBe(
      'cw_locale=en; Path=/; Max-Age=31536000; SameSite=Lax',
    );
  });
});
