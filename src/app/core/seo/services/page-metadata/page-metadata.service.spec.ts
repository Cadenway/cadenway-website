import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { afterEach, describe, expect, it } from 'vitest';

import { PageMetadata } from './page-metadata.service';

/**
 * Function applyIn
 *
 * @description
 * Applies the metadata of a page in a build of the given locale.
 *
 * @param {string} localeId - Locale id of the build, as `LOCALE_ID` provides it.
 * @param {string} path - Path of the page without a locale segment.
 */
function applyIn(localeId: string, path: string): void {
  TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: localeId }] });
  TestBed.inject(PageMetadata).apply('Title', 'Description', path);
}

/**
 * Function head
 *
 * @description
 * Reads the `href` of every head link matching a selector.
 *
 * @param {string} selector - CSS selector of the links.
 * @returns {string[]} The `href` values, in document order.
 */
function head(selector: string): string[] {
  return Array.from(document.head.querySelectorAll(selector)).map(
    (link: Element): string => link.getAttribute('href') ?? '',
  );
}

describe('PageMetadata', () => {
  afterEach(() => {
    document.head
      .querySelectorAll('link[rel="canonical"], link[rel="alternate"]')
      .forEach((link) => {
        link.remove();
      });
  });

  it('serves the source locale below its own segment', () => {
    applyIn('en-US', '/help');

    expect(TestBed.inject(Title).getTitle()).toBe('Title');
    expect(head('link[rel="canonical"]')).toEqual(['https://cadenway.com/en/help']);
    expect(head('link[rel="alternate"][hreflang]')).toEqual([
      'https://cadenway.com/en/help',
      'https://cadenway.com/fr/help',
      'https://cadenway.com/en/help',
    ]);
  });

  it('serves French below its own segment and keeps the alternates of both locales', () => {
    applyIn('fr', '/privacy');

    expect(head('link[rel="canonical"]')).toEqual(['https://cadenway.com/fr/privacy']);
    expect(
      Array.from(document.head.querySelectorAll('link[rel="alternate"]')).map(
        (link: Element): string =>
          `${link.getAttribute('hreflang') ?? ''} ${link.getAttribute('href') ?? ''}`,
      ),
    ).toEqual([
      'en https://cadenway.com/en/privacy',
      'fr https://cadenway.com/fr/privacy',
      'x-default https://cadenway.com/en/privacy',
    ]);
  });

  it('gives the French home page a trailing slash and replaces stale alternates', () => {
    applyIn('fr', '/');
    const metadata: PageMetadata = TestBed.inject(PageMetadata);
    expect(head('link[rel="canonical"]')).toEqual(['https://cadenway.com/fr/']);

    metadata.apply('Title', 'Description', '/help');

    expect(head('link[rel="canonical"]')).toEqual(['https://cadenway.com/fr/help']);
    expect(head('link[rel="alternate"]')).toHaveLength(3);
  });

  it('marks a page search engines must not list noindex, until an indexable page follows', () => {
    applyIn('en-US', '/help');
    const metadata: PageMetadata = TestBed.inject(PageMetadata);
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();

    metadata.apply('Title', 'Description', '/404', false);
    expect(document.head.querySelectorAll('meta[name="robots"]')).toHaveLength(1);
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex',
    );

    metadata.apply('Title', 'Description', '/help');
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
  });
});
