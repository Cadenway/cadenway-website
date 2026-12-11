import { LOCALE_ID, PLATFORM_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';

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
 * Function menuButton
 *
 * @description
 * Finds the button that opens and closes the small-screen menu.
 *
 * @param {ComponentFixture<SiteHeader>} fixture - The header fixture.
 * @returns {HTMLButtonElement} The menu button.
 */
function menuButton(fixture: ComponentFixture<SiteHeader>): HTMLButtonElement {
  const button: HTMLButtonElement | null = (
    fixture.nativeElement as HTMLElement
  ).querySelector<HTMLButtonElement>('button[aria-controls="site-mobile-menu"]');
  if (button === null) throw new Error('The header has no menu button.');
  return button;
}

describe('SiteHeader', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-theme');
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

  it('opens the menu with its state exposed and the page scroll locked', async () => {
    const fixture: ComponentFixture<SiteHeader> = await headerIn('en-US');
    const button: HTMLButtonElement = menuButton(fixture);
    const menu: HTMLElement | null = (fixture.nativeElement as HTMLElement).querySelector(
      '#site-mobile-menu',
    );
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(menu?.hidden).toBe(true);

    button.click();
    await fixture.whenStable();

    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(button.getAttribute('aria-label')).toBe('Close menu');
    expect(menu?.hidden).toBe(false);
    expect(document.documentElement.style.overflow).toBe('hidden');
  });

  it('closes the menu on Escape and returns focus to its button', async () => {
    const fixture: ComponentFixture<SiteHeader> = await headerIn('en-US');
    const button: HTMLButtonElement = menuButton(fixture);
    button.click();
    await fixture.whenStable();
    button.blur();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();

    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.documentElement.style.overflow).toBe('');
    expect(document.activeElement).toBe(button);
  });

  it('prerenders a closed menu and the Product link to the views section, none current', async () => {
    const fixture: ComponentFixture<SiteHeader> = await headerIn('en-US', 'server');
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const product: HTMLAnchorElement[] = Array.from(
      host.querySelectorAll<HTMLAnchorElement>('nav a[href="/#views"]'),
    );

    expect(menuButton(fixture).getAttribute('aria-expanded')).toBe('false');
    expect(product.map((link: HTMLAnchorElement) => link.textContent.trim())).toEqual([
      'Product',
      'Product',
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
