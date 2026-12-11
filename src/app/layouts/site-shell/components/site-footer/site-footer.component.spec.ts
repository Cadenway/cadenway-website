import { LOCALE_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  BrowserEnvironment,
  LAZY_BRICK_STYLES_HREF,
  LAZY_BRICK_STYLES_SENTINEL,
  LAZY_BRICK_STYLES_VERSION,
} from '@core/browser';
import { SiteConsent } from '@core/consent';
import { PageMetadata } from '@core/seo';
import { afterEach, describe, expect, it, type MockInstance, vi } from 'vitest';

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
      '/en/privacy#privacy-cookies',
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
});

describe('SiteFooter language flag', () => {
  it.each([
    ['en-US', 'fr', '#000091'],
    ['fr', 'en', '#012169'],
  ])(
    'in %s draws the %s flag of the design system (field %s), hidden from assistive technologies',
    async (localeId, language, flagColor) => {
      TestBed.configureTestingModule({
        providers: [provideRouter([]), { provide: LOCALE_ID, useValue: localeId }],
      });
      const fixture: ComponentFixture<SiteFooter> = TestBed.createComponent(SiteFooter);
      await fixture.whenStable();

      const link: Element | null = (fixture.nativeElement as HTMLElement).querySelector(
        `a[hreflang="${language}"]`,
      );
      const icon: Element | null | undefined = link?.querySelector('ng-icon');
      expect(icon?.getAttribute('aria-hidden')).toBe('true');
      expect(icon?.querySelector(`svg path[fill="${flagColor}"]`)).not.toBeNull();
    },
  );
});

/**
 * Function loadBrickStyles
 *
 * @description
 * Fires the load of the lazy bricks' stylesheet, which the test DOM never fetches, then lets the
 * panel waiting for it open.
 *
 * @returns {Promise<void>} Settles once the waiting code has run.
 */
async function loadBrickStyles(): Promise<void> {
  document.documentElement.style.setProperty(
    LAZY_BRICK_STYLES_SENTINEL,
    String(LAZY_BRICK_STYLES_VERSION),
  );
  for (const link of document.head.querySelectorAll(`link[href="${LAZY_BRICK_STYLES_HREF}"]`)) {
    link.dispatchEvent(new Event('load'));
  }
  await new Promise<void>((resolve) => {
    setTimeout(resolve);
  });
}

describe('SiteFooter Cookies link', () => {
  afterEach(() => {
    for (const link of document.head.querySelectorAll(`link[href="${LAZY_BRICK_STYLES_HREF}"]`)) {
      link.remove();
    }
    vi.restoreAllMocks();
  });

  it.each([
    ['en-US', '/en/privacy#privacy-cookies'],
    ['fr', '/fr/privacy#privacy-cookies'],
  ])('in %s leads to the cookies section of the privacy policy', async (localeId, href) => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: LOCALE_ID, useValue: localeId }],
    });
    const fixture: ComponentFixture<SiteFooter> = TestBed.createComponent(SiteFooter);
    await fixture.whenStable();

    const link: HTMLAnchorElement | undefined = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('a'),
    ).find((anchor: HTMLAnchorElement) => anchor.textContent.trim() === 'Cookies');
    expect(link?.getAttribute('href')).toBe(href);
    expect(link?.getAttribute('aria-haspopup')).toBe('dialog');
  });

  it('opens the cookie preferences in place, keeps the default of a modified click, and follows the link when the opening fails', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture: ComponentFixture<SiteFooter> = TestBed.createComponent(SiteFooter);
    await fixture.whenStable();
    const consent: SiteConsent = TestBed.inject(SiteConsent);
    const link: HTMLAnchorElement | undefined = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('a'),
    ).find((anchor: HTMLAnchorElement) => anchor.textContent.trim() === 'Cookies');

    const modified: MouseEvent = new MouseEvent('click', { ctrlKey: true, cancelable: true });
    link?.dispatchEvent(modified);
    expect(modified.defaultPrevented).toBe(false);
    expect(consent.preferencesOpen()).toBe(false);

    const plain: MouseEvent = new MouseEvent('click', { cancelable: true });
    link?.dispatchEvent(plain);
    expect(plain.defaultPrevented).toBe(true);
    expect(consent.preferencesRequested()).toBe(true);
    expect(consent.preferencesOpen()).toBe(false);
    expect(consent.preferencesOpening.busy()).toBe(true);
    const waiting: MouseEvent = new MouseEvent('click', { cancelable: true });
    link?.dispatchEvent(waiting);
    expect(waiting.defaultPrevented).toBe(true);
    consent.preferencesOpening.markCodeReady();
    await loadBrickStyles();
    expect(consent.preferencesOpen()).toBe(true);

    consent.preferencesOpen.set(false);
    const assign: MockInstance<BrowserEnvironment['assign']> = vi
      .spyOn(TestBed.inject(BrowserEnvironment), 'assign')
      .mockImplementation(() => undefined);
    consent.preferencesOpening.markCodeFailed();
    const failed: MouseEvent = new MouseEvent('click', { cancelable: true });
    link?.dispatchEvent(failed);
    expect(failed.defaultPrevented).toBe(true);
    await new Promise<void>((resolve) => {
      setTimeout(resolve);
    });
    expect(assign).toHaveBeenCalledWith('/en/privacy#privacy-cookies');
  });
});
