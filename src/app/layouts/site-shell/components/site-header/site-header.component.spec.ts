import { LOCALE_ID, PLATFORM_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi, type MockInstance } from 'vitest';

import {
  LAZY_BRICK_STYLES_HREF,
  LAZY_BRICK_STYLES_SENTINEL,
  LAZY_BRICK_STYLES_VERSION,
} from '@core/browser';
import { SiteTheme } from '@core/theme';

import { SiteHeader } from './site-header.component';

/**
 * Function headerIn
 *
 * @description
 * Renders the header for a locale, in a browser or during prerender, and waits for it to settle.
 *
 * @param {string} localeId - Locale id of the build.
 * @param {'browser' | 'server'} platform - Platform id the header runs on.
 * @returns {Promise<ComponentFixture<SiteHeader>>} The settled header fixture.
 */
async function headerIn(
  localeId: string,
  platform: 'browser' | 'server' = 'browser',
): Promise<ComponentFixture<SiteHeader>> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: LOCALE_ID, useValue: localeId },
      { provide: PLATFORM_ID, useValue: platform },
    ],
  });
  const fixture: ComponentFixture<SiteHeader> = TestBed.createComponent(SiteHeader);
  await fixture.whenStable();
  return fixture;
}

/**
 * Function menuDisclosure
 *
 * @description
 * Finds the disclosure that holds the small-screen menu.
 *
 * @param {ComponentFixture<SiteHeader>} fixture - The header fixture.
 * @returns {HTMLDetailsElement} The menu disclosure.
 */
function menuDisclosure(fixture: ComponentFixture<SiteHeader>): HTMLDetailsElement {
  const details: HTMLDetailsElement | null = (
    fixture.nativeElement as HTMLElement
  ).querySelector<HTMLDetailsElement>('details');
  if (details === null) throw new Error('The header has no menu disclosure.');
  return details;
}

/**
 * Function openMenu
 *
 * @description
 * Opens the disclosure as the browser does when the visitor activates its summary: sets `open`
 * and fires `toggle`.
 *
 * @param {ComponentFixture<SiteHeader>} fixture - The header fixture.
 * @returns {Promise<HTMLDetailsElement>} The open disclosure, once the header is stable.
 */
async function openMenu(fixture: ComponentFixture<SiteHeader>): Promise<HTMLDetailsElement> {
  const details: HTMLDetailsElement = menuDisclosure(fixture);
  details.open = true;
  details.dispatchEvent(new Event('toggle'));
  await fixture.whenStable();
  return details;
}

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

describe('SiteHeader', () => {
  afterEach(() => {
    for (const link of document.head.querySelectorAll(`link[href^="${LAZY_BRICK_STYLES_HREF}"]`)) {
      link.remove();
    }
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-contrast');
    localStorage.clear();
    document.documentElement.style.overflow = '';
    vi.unstubAllGlobals();
    TestBed.resetTestingModule();
  });

  it.each([
    ['en-US', 'en'],
    ['fr', 'fr'],
  ])('in %s leads sign-in and sign-up to the web application in %s', async (localeId, segment) => {
    const fixture: ComponentFixture<SiteHeader> = await headerIn(localeId);
    const hrefs: (string | null)[] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('a[href^="http"]'),
    ).map((link: Element) => link.getAttribute('href'));

    expect(new Set(hrefs)).toEqual(
      new Set([
        `http://app.cadenway.localhost/${segment}/login`,
        `http://app.cadenway.localhost/${segment}/signup`,
      ]),
    );
  });

  it('links the logo to the home page with an accessible name', async () => {
    const fixture: ComponentFixture<SiteHeader> = await headerIn('en-US');
    const home: Element | null = (fixture.nativeElement as HTMLElement).querySelector(
      'a[href="/"]',
    );

    expect(home?.getAttribute('aria-label')).toBe('Cadenway, home');
  });

  it('switches the theme and names the next one', async () => {
    const fixture: ComponentFixture<SiteHeader> = await headerIn('en-US');
    const toggle: HTMLButtonElement | null = (
      fixture.nativeElement as HTMLElement
    ).querySelector<HTMLButtonElement>('button[aria-label="Switch to dark theme"]');

    toggle?.click();
    await fixture.whenStable();

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(toggle?.getAttribute('aria-label')).toBe('Switch to light theme');
  });

  it('starts the theme reveal from the center of the toggle', async () => {
    const fixture: ComponentFixture<SiteHeader> = await headerIn('en-US');
    const switchTheme: MockInstance<SiteTheme['toggle']> = vi
      .spyOn(TestBed.inject(SiteTheme), 'toggle')
      .mockImplementation(() => undefined);
    const toggle: HTMLButtonElement | null = (
      fixture.nativeElement as HTMLElement
    ).querySelector<HTMLButtonElement>('button[aria-label="Switch to dark theme"]');
    if (toggle === null) throw new Error('The header has no theme toggle.');
    vi.spyOn(toggle, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 10, 32, 36));

    toggle.click();

    expect(switchTheme).toHaveBeenCalledExactlyOnceWith({ x: 116, y: 28 });
  });

  it('offers the accessibility settings next to the theme toggle, only once hydrated', async () => {
    const prerendered: ComponentFixture<SiteHeader> = await headerIn('en-US', 'server');
    const label: string = 'button[aria-label="Accessibility settings"]';
    expect(
      (prerendered.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(label)?.disabled,
    ).toBe(true);
    TestBed.resetTestingModule();

    const fixture: ComponentFixture<SiteHeader> = await headerIn('en-US');
    const button: HTMLButtonElement | null = (
      fixture.nativeElement as HTMLElement
    ).querySelector<HTMLButtonElement>(label);
    expect(button?.disabled).toBe(false);
    expect(button?.getAttribute('aria-haspopup')).toBe('dialog');
    expect(button?.nextElementSibling?.getAttribute('aria-label')).toBe('Switch to dark theme');
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it('loads and opens the accessibility settings on demand, then applies a setting', async () => {
    const fixture: ComponentFixture<SiteHeader> = await headerIn('en-US');
    const button: HTMLButtonElement | null = (
      fixture.nativeElement as HTMLElement
    ).querySelector<HTMLButtonElement>('button[aria-label="Accessibility settings"]');

    button?.click();
    await fixture.whenStable();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    await loadBrickStyles();
    await fixture.whenStable();
    const dialog: HTMLElement | null = document.querySelector<HTMLElement>('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(button?.getAttribute('aria-expanded')).toBe('true');

    dialog?.querySelector<HTMLButtonElement>('#site-accessibility-contrast')?.click();
    await fixture.whenStable();
    expect(document.documentElement.getAttribute('data-contrast')).toBe('more');
  });

  it('reads the stored accessibility settings once hydrated', async () => {
    localStorage.setItem('cadenway-accessibility', JSON.stringify({ contrast: true }));
    await headerIn('en-US');

    expect(document.documentElement.getAttribute('data-contrast')).toBe('more');
  });

  it('follows the opened menu and locks the page scroll, under one summary name', async () => {
    const fixture: ComponentFixture<SiteHeader> = await headerIn('en-US');
    const summary: HTMLElement | null = menuDisclosure(fixture).querySelector('summary');
    expect(summary?.getAttribute('aria-label')).toBe('Menu');

    await openMenu(fixture);

    expect(summary?.getAttribute('aria-label')).toBe('Menu');
    expect(document.documentElement.style.overflow).toBe('hidden');
  });

  it('closes the menu and releases the scroll lock once its button stops being displayed', async () => {
    let resized: (() => void) | undefined;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        public constructor(callback: () => void) {
          resized = callback;
        }

        public observe(): void {
          return undefined;
        }

        public disconnect(): void {
          return undefined;
        }
      },
    );
    const fixture: ComponentFixture<SiteHeader> = await headerIn('en-US');
    const details: HTMLDetailsElement = await openMenu(fixture);
    const summary: HTMLElement | null = details.querySelector('summary');
    if (summary === null) throw new Error('The menu has no summary.');
    const rects: MockInstance<() => DOMRectList> = vi
      .spyOn(summary, 'getClientRects')
      .mockReturnValue([new DOMRect(0, 0, 40, 40)] as unknown as DOMRectList);

    resized?.();
    await fixture.whenStable();
    expect(details.open).toBe(true);

    rects.mockReturnValue([] as unknown as DOMRectList);
    resized?.();
    await fixture.whenStable();
    expect(details.open).toBe(false);
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('closes the menu on Escape and returns focus to its summary', async () => {
    const fixture: ComponentFixture<SiteHeader> = await headerIn('en-US');
    const details: HTMLDetailsElement = await openMenu(fixture);
    const summary: HTMLElement | null = details.querySelector('summary');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();

    expect(details.open).toBe(false);
    expect(document.documentElement.style.overflow).toBe('');
    expect(document.activeElement).toBe(summary);
  });

  it('prerenders a closed menu that holds the sign-in link, and the section links, none current', async () => {
    const fixture: ComponentFixture<SiteHeader> = await headerIn('en-US', 'server');
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const details: HTMLDetailsElement = menuDisclosure(fixture);
    const sections: string[] = Array.from(
      host.querySelectorAll<HTMLAnchorElement>('nav a[href^="/#"]'),
    ).map(
      (link: HTMLAnchorElement) => `${link.textContent.trim()} ${link.getAttribute('href') ?? ''}`,
    );

    expect(details.open).toBe(false);
    expect(details.querySelector('a[href$="/en/login"]')).not.toBeNull();
    expect(sections).toEqual([
      'Product /#views',
      'Platform /#platform',
      'Import /#import',
      'Pricing /#pricing',
      'FAQ /#faq',
      'Product /#views',
      'Platform /#platform',
      'Import /#import',
      'Pricing /#pricing',
      'FAQ /#faq',
    ]);
    expect(host.querySelector('[aria-current]')).toBeNull();
  });

  it('marks Product current when the views section crosses the middle of the viewport', async () => {
    let notify: IntersectionObserverCallback = () => undefined;
    const observed: Element[] = [];
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        public constructor(callback: IntersectionObserverCallback) {
          notify = callback;
        }

        public observe(element: Element): void {
          observed.push(element);
        }

        public disconnect(): void {
          observed.length = 0;
        }
      },
    );
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: false,
      media: query,
      addEventListener: (): void => undefined,
      removeEventListener: (): void => undefined,
    }));
    const views: HTMLElement = document.createElement('section');
    views.id = 'views';
    document.body.appendChild(views);
    const fixture: ComponentFixture<SiteHeader> = await headerIn('en-US');
    const product: () => HTMLAnchorElement | null = (): HTMLAnchorElement | null =>
      (fixture.nativeElement as HTMLElement).querySelector<HTMLAnchorElement>(
        'nav a[href="/#views"]',
      );
    expect(observed).toEqual([views]);
    expect(product()?.getAttribute('aria-current')).toBeNull();

    notify(
      [{ isIntersecting: true, target: views } as unknown as IntersectionObserverEntry],
      {} as IntersectionObserver,
    );
    await fixture.whenStable();

    expect(product()?.getAttribute('aria-current')).toBe('location');
    views.remove();
  });
});
