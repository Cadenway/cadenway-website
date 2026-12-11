import { LOCALE_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PageMetadata } from '@core/seo';
import { describe, expect, it } from 'vitest';

import { SiteFooter } from './site-footer.component';

describe('SiteFooter language link', () => {
  it.each([
    ['en-US', 'fr'],
    ['fr', 'en'],
  ])('in %s names the %s language in that language, capitalized', async (localeId, language) => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: LOCALE_ID, useValue: localeId }],
    });
    const fixture: ComponentFixture<SiteFooter> = TestBed.createComponent(SiteFooter);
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
    ['fr', '/', 'en', '/en/'],
    ['fr', '/privacy', 'en', '/en/privacy'],
  ])(
    'in %s on %s leads to the %s page %s with its language attributes',
    async (localeId, path, language, href) => {
      TestBed.configureTestingModule({
        providers: [provideRouter([]), { provide: LOCALE_ID, useValue: localeId }],
      });
      TestBed.inject(PageMetadata).apply('Title', 'Description', path);
      const fixture: ComponentFixture<SiteFooter> = TestBed.createComponent(SiteFooter);
      await fixture.whenStable();

      const link: Element | null = (fixture.nativeElement as HTMLElement).querySelector(
        `a[hreflang="${language}"]`,
      );
      expect(link?.getAttribute('href')).toBe(href);
      expect(link?.getAttribute('lang')).toBe(language);
    },
  );
});

describe('SiteFooter links', () => {
  it('leads to the home page, its section anchors, the help page and the legal pages', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: LOCALE_ID, useValue: 'en-US' }],
    });
    const fixture: ComponentFixture<SiteFooter> = TestBed.createComponent(SiteFooter);
    await fixture.whenStable();

    const hrefs: (string | null)[] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('a:not([hreflang])'),
    ).map((link: Element) => link.getAttribute('href'));
    expect(hrefs).toEqual([
      '/',
      '/#views',
      '/#statuses',
      '/#platform',
      '/#pricing',
      '/#import',
      '/#compare',
      '/help',
      '/privacy',
      '/terms',
    ]);
  });

  it('names the copyright year of the rendering', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture: ComponentFixture<SiteFooter> = TestBed.createComponent(SiteFooter);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      `© ${String(new Date().getFullYear())} Cadenway`,
    );
  });

  it('remembers the chosen language in the cw_locale cookie the root address reads', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: LOCALE_ID, useValue: 'fr' }],
    });
    const fixture: ComponentFixture<SiteFooter> = TestBed.createComponent(SiteFooter);
    await fixture.whenStable();
    const link: HTMLAnchorElement | null = (
      fixture.nativeElement as HTMLElement
    ).querySelector<HTMLAnchorElement>('a[hreflang="en"]');
    link?.addEventListener('click', (event: Event) => {
      event.preventDefault();
    });

    link?.click();

    expect(document.cookie).toContain('cw_locale=en');
    document.cookie = 'cw_locale=; Path=/; Max-Age=0';
  });
});
