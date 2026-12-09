import { LOCALE_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PageMetadata } from '@core/seo';
import { describe, expect, it } from 'vitest';

import { PublicFooter } from './public-footer.component';

describe('PublicFooter language link', () => {
  it.each([
    ['en-US', 'fr'],
    ['fr', 'en'],
  ])('in %s names the %s language in that language, capitalized', async (localeId, language) => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: LOCALE_ID, useValue: localeId }],
    });
    const fixture: ComponentFixture<PublicFooter> = TestBed.createComponent(PublicFooter);
    await fixture.whenStable();

    const name: string =
      new Intl.DisplayNames([language], { type: 'language' }).of(language) ?? language;
    expect((fixture.nativeElement as HTMLElement).querySelector('a[hreflang]')?.textContent).toBe(
      name.charAt(0).toLocaleUpperCase(language) + name.slice(1),
    );
  });

  it.each([
    ['en-US', '/', 'fr', '/fr/'],
    ['en-US', '/help', 'fr', '/fr/help'],
    ['fr', '/', 'en', '/'],
    ['fr', '/privacy', 'en', '/privacy'],
  ])(
    'in %s on %s leads to the %s page %s with its language attributes',
    async (localeId, path, language, href) => {
      TestBed.configureTestingModule({
        providers: [provideRouter([]), { provide: LOCALE_ID, useValue: localeId }],
      });
      TestBed.inject(PageMetadata).apply('Title', 'Description', path);
      const fixture: ComponentFixture<PublicFooter> = TestBed.createComponent(PublicFooter);
      await fixture.whenStable();

      const link: Element | null = (fixture.nativeElement as HTMLElement).querySelector(
        `a[hreflang="${language}"]`,
      );
      expect(link?.getAttribute('href')).toBe(href);
      expect(link?.getAttribute('lang')).toBe(language);
    },
  );
});
