import { DOCUMENT, LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';

import { WebappLinks } from './webapp-links.service';

/**
 * Function signInIn
 *
 * @description
 * Asks the service for the sign-in address of a build, with a page that declares an origin.
 *
 * @param {string} localeId - Locale id of the build.
 * @param {string | null} origin - Content of the `cw-webapp-origin` tag, or null for no tag.
 * @returns {string} The sign-in address.
 */
function signInIn(localeId: string, origin: string | null): string {
  const page: Document = document.implementation.createHTMLDocument('');
  if (origin !== null) {
    const tag: HTMLMetaElement = page.createElement('meta');
    tag.name = 'cw-webapp-origin';
    tag.content = origin;
    page.head.appendChild(tag);
  }
  TestBed.configureTestingModule({
    providers: [
      { provide: LOCALE_ID, useValue: localeId },
      { provide: DOCUMENT, useValue: page },
    ],
  });
  return TestBed.inject(WebappLinks).signInAddress();
}

describe('WebappLinks', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it.each([
    ['en-US', 'https://app.cadenway.com', 'https://app.cadenway.com/en/login'],
    ['fr', 'https://app.cadenway.com', 'https://app.cadenway.com/fr/login'],
    ['fr', 'https://app.staging.cadenway.com/', 'https://app.staging.cadenway.com/fr/login'],
    ['de', 'https://app.cadenway.com', 'https://app.cadenway.com/en/login'],
  ])('builds <origin>/<locale>/login for %s and %s', (localeId, origin, expected) => {
    expect(signInIn(localeId, origin)).toBe(expected);
  });

  it('falls back to the local stack when the page declares no origin', () => {
    expect(signInIn('en', null)).toBe('http://app.cadenway.localhost/en/login');
    TestBed.resetTestingModule();
    expect(signInIn('en', '  ')).toBe('http://app.cadenway.localhost/en/login');
  });

  it.each([
    ['en-US', 'https://app.cadenway.com/en/signup'],
    ['fr', 'https://app.cadenway.com/fr/signup'],
    ['de', 'https://app.cadenway.com/en/signup'],
  ])('builds <origin>/<locale>/signup for %s', (localeId, expected) => {
    signInIn(localeId, 'https://app.cadenway.com');
    expect(TestBed.inject(WebappLinks).signUpAddress()).toBe(expected);
  });

  it('builds the password reset, email code and organizations addresses in the page language', () => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'fr' }] });
    const links: WebappLinks = TestBed.inject(WebappLinks);

    expect(links.passwordResetAddress()).toBe('http://app.cadenway.localhost/fr/forgot');
    expect(links.emailCodeAddress()).toBe('http://app.cadenway.localhost/fr/login/code');
    expect(links.organizationsAddress()).toBe('http://app.cadenway.localhost/fr/organizations');
  });
});
