import { LOCALE_ID, PLATFORM_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { SiteAccessibility } from '@core/accessibility';
import {
  LAZY_BRICK_STYLES_HREF,
  LAZY_BRICK_STYLES_SENTINEL,
  LAZY_BRICK_STYLES_VERSION,
} from '@core/browser';
import { SiteConsent } from '@core/consent';
import { PageMetadata } from '@core/seo';
import { SiteTheme } from '@core/theme';
import { afterEach, describe, expect, it, vi, type MockInstance } from 'vitest';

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
  it('lists the home sections, the help page and the legal pages under four headings', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: LOCALE_ID, useValue: 'en-US' }],
    });
    const fixture: ComponentFixture<SiteFooter> = TestBed.createComponent(SiteFooter);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('a[href="/"]')?.getAttribute('aria-label')).toBe('Cadenway, home');
    const columns: [string | undefined, string[]][] = Array.from(
      host.querySelectorAll('nav'),
      (column: HTMLElement): [string | undefined, string[]] => [
        host.querySelector(`#${column.getAttribute('aria-labelledby') ?? ''}`)?.textContent.trim(),
        Array.from(
          column.querySelectorAll('a'),
          (link: HTMLAnchorElement) =>
            `${link.textContent.trim()} ${link.getAttribute('href') ?? ''}`,
        ),
      ],
    );
    expect(columns).toEqual([
      [
        'Product',
        [
          'Views by role /#views',
          'Tasks and code /#task',
          'Onboarding journeys /#onboarding',
          'Desktop app /#download',
          'Templates /#templates',
          'Pricing /#pricing',
        ],
      ],
      [
        'Switch from',
        ['Jira /#import', 'Trello /#import', 'Linear /#compare', 'ClickUp /#compare'],
      ],
      [
        'Resources',
        ['What’s new /#news', 'Security and data /#security', 'Comparison /#compare', 'Help /help'],
      ],
      ['Legal', ['Privacy /privacy', 'Terms of use /terms', 'Cookies /en/privacy#privacy-cookies']],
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
  for (const link of document.head.querySelectorAll(`link[href^="${LAZY_BRICK_STYLES_HREF}"]`)) {
    link.dispatchEvent(new Event('load'));
  }
  await new Promise<void>((resolve) => {
    setTimeout(resolve);
  });
}

describe('SiteFooter Cookies link', () => {
  afterEach(() => {
    for (const link of document.head.querySelectorAll(`link[href^="${LAZY_BRICK_STYLES_HREF}"]`)) {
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

  it('opens the cookie preferences in place, keeps the default of a modified click, and stays on the page when the opening fails', async () => {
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
    consent.preferencesOpening.markCodeFailed();
    const failed: MouseEvent = new MouseEvent('click', { cancelable: true });
    link?.dispatchEvent(failed);
    expect(failed.defaultPrevented).toBe(true);
    await new Promise<void>((resolve) => {
      setTimeout(resolve);
    });
    expect(consent.preferencesOpening.failed()).toBe(true);
    expect(consent.preferencesOpen()).toBe(false);
    expect(TestBed.inject(Router).url).toBe('/');
  });
});

/**
 * Function footerOn
 *
 * @description
 * Renders the footer in English, in a browser or during prerender, and waits for it to settle.
 *
 * @param {'browser' | 'server'} platform - Platform id the footer runs on.
 * @returns {Promise<ComponentFixture<SiteFooter>>} The settled footer fixture.
 */
async function footerOn(
  platform: 'browser' | 'server' = 'browser',
): Promise<ComponentFixture<SiteFooter>> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: LOCALE_ID, useValue: 'en-US' },
      { provide: PLATFORM_ID, useValue: platform },
    ],
  });
  const fixture: ComponentFixture<SiteFooter> = TestBed.createComponent(SiteFooter);
  await fixture.whenStable();
  return fixture;
}

/**
 * Function buttonNamed
 *
 * @description
 * Finds a button of the footer by its accessible name.
 *
 * @param {ComponentFixture<SiteFooter>} fixture - The footer fixture.
 * @param {string} name - The button's accessible name.
 * @returns {HTMLButtonElement} The button.
 */
function buttonNamed(fixture: ComponentFixture<SiteFooter>, name: string): HTMLButtonElement {
  const button: HTMLButtonElement | null = (
    fixture.nativeElement as HTMLElement
  ).querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`);
  if (button === null) throw new Error(`The footer has no ${name} button.`);
  return button;
}

describe('SiteFooter theme and accessibility settings', () => {
  afterEach(() => {
    for (const link of document.head.querySelectorAll(`link[href^="${LAZY_BRICK_STYLES_HREF}"]`)) {
      link.remove();
    }
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-contrast');
    localStorage.clear();
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
  });

  it('switches the theme and names the next one', async () => {
    const fixture: ComponentFixture<SiteFooter> = await footerOn();
    const toggle: HTMLButtonElement = buttonNamed(fixture, 'Switch to dark theme');

    toggle.click();
    await fixture.whenStable();

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(toggle.getAttribute('aria-label')).toBe('Switch to light theme');
  });

  it('starts the theme reveal from the center of the toggle', async () => {
    const fixture: ComponentFixture<SiteFooter> = await footerOn();
    const switchTheme: MockInstance<SiteTheme['toggle']> = vi
      .spyOn(TestBed.inject(SiteTheme), 'toggle')
      .mockImplementation(() => undefined);
    const toggle: HTMLButtonElement = buttonNamed(fixture, 'Switch to dark theme');
    vi.spyOn(toggle, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 10, 32, 36));

    toggle.click();

    expect(switchTheme).toHaveBeenCalledExactlyOnceWith({ x: 116, y: 28 });
  });

  it('offers the accessibility settings next to the theme toggle, both only once hydrated', async () => {
    const prerendered: ComponentFixture<SiteFooter> = await footerOn('server');
    expect(buttonNamed(prerendered, 'Accessibility settings').disabled).toBe(true);
    expect(buttonNamed(prerendered, 'Switch to dark theme').disabled).toBe(true);
    TestBed.resetTestingModule();

    const fixture: ComponentFixture<SiteFooter> = await footerOn();
    const button: HTMLButtonElement = buttonNamed(fixture, 'Accessibility settings');
    expect(button.disabled).toBe(false);
    expect(button.getAttribute('aria-haspopup')).toBe('dialog');
    expect(button.nextElementSibling).toBe(buttonNamed(fixture, 'Switch to dark theme'));
    expect(buttonNamed(fixture, 'Switch to dark theme').disabled).toBe(false);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it('loads and opens the accessibility settings on demand, then applies a setting', async () => {
    const fixture: ComponentFixture<SiteFooter> = await footerOn();
    const button: HTMLButtonElement = buttonNamed(fixture, 'Accessibility settings');

    button.click();
    await fixture.whenStable();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(button.getAttribute('aria-busy')).toBe('true');
    await loadBrickStyles();
    await fixture.whenStable();
    const dialog: HTMLElement | null = document.querySelector<HTMLElement>('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(button.getAttribute('aria-busy')).toBeNull();

    dialog?.querySelector<HTMLButtonElement>('#site-accessibility-contrast')?.click();
    await fixture.whenStable();
    expect(document.documentElement.getAttribute('data-contrast')).toBe('more');
  });

  it('offers to reload the page when the accessibility settings cannot load', async () => {
    const fixture: ComponentFixture<SiteFooter> = await footerOn();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('[role="alert"]')).toBeNull();

    buttonNamed(fixture, 'Accessibility settings').click();
    TestBed.inject(SiteAccessibility).panelOpening.markCodeFailed();
    await fixture.whenStable();

    const alert: Element | null = host.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('The accessibility settings could not load.');
    expect(alert?.querySelector('button')?.textContent.trim()).toBe('Reload the page');
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it('reads the stored accessibility settings once hydrated', async () => {
    localStorage.setItem('cadenway-accessibility', JSON.stringify({ contrast: true }));
    await footerOn();

    expect(document.documentElement.getAttribute('data-contrast')).toBe('more');
  });
});
