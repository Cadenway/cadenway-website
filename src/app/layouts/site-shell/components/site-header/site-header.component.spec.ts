import { LOCALE_ID, PLATFORM_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi, type MockInstance } from 'vitest';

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

describe('SiteHeader', () => {
  afterEach(() => {
    document.documentElement.style.overflow = '';
    vi.unstubAllGlobals();
    TestBed.resetTestingModule();
  });

  it.each([
    ['en-US', 'en'],
    ['fr', 'fr'],
  ])('in %s leads Sign in to the web application in %s', async (localeId, segment) => {
    const fixture: ComponentFixture<SiteHeader> = await headerIn(localeId);
    const hrefs: (string | null)[] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('a[href^="http"]'),
    ).map((link: Element) => link.getAttribute('href'));

    expect(new Set(hrefs)).toEqual(new Set([`http://app.cadenway.localhost/${segment}/login`]));
  });

  it('leads Download, in the row and in the menu, to the desktop app section', async () => {
    const fixture: ComponentFixture<SiteHeader> = await headerIn('en-US');
    const names: string[] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>(
        'a[cwButton][href="/#download"]',
      ),
      (link: HTMLAnchorElement) => link.textContent.trim(),
    );

    expect(names).toEqual(['Download', 'Download the app']);
  });

  it('links the logo to the home page with an accessible name', async () => {
    const fixture: ComponentFixture<SiteHeader> = await headerIn('en-US');
    const home: Element | null = (fixture.nativeElement as HTMLElement).querySelector(
      'a[href="/"]',
    );

    expect(home?.getAttribute('aria-label')).toBe('Cadenway, home');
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

  it('closes the menu when the visitor presses the scrim, which is not a keyboard stop', async () => {
    const fixture: ComponentFixture<SiteHeader> = await headerIn('en-US');
    const details: HTMLDetailsElement = await openMenu(fixture);
    const scrim: HTMLButtonElement | null = details.querySelector<HTMLButtonElement>('button');
    expect(scrim?.tabIndex).toBe(-1);
    expect(scrim?.getAttribute('aria-hidden')).toBe('true');

    scrim?.click();
    await fixture.whenStable();

    expect(details.open).toBe(false);
    expect(document.documentElement.style.overflow).toBe('');
    expect(document.activeElement).toBe(details.querySelector('summary'));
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
      'Onboarding /#onboarding',
      'Desktop app /#download',
      'Pricing /#pricing',
      'FAQ /#faq',
      'Product /#views',
      'Onboarding /#onboarding',
      'Desktop app /#download',
      'Pricing /#pricing',
      'FAQ /#faq',
    ]);
    expect(host.querySelector('[aria-current]')).toBeNull();
  });

  it.each([
    ['views', 'Product'],
    ['task', 'Product'],
    ['platform', 'Product'],
    ['onboarding', 'Onboarding'],
    ['download', 'Desktop app'],
    ['import', 'Desktop app'],
    ['templates', 'Desktop app'],
    ['security', 'Pricing'],
    ['pricing', 'Pricing'],
    ['faq', 'FAQ'],
    ['news', 'FAQ'],
  ])(
    'while the %s section crosses the middle of the viewport, marks %s current',
    async (id, label) => {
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
      const section: HTMLElement = document.createElement('section');
      section.id = id;
      document.body.appendChild(section);
      const fixture: ComponentFixture<SiteHeader> = await headerIn('en-US');
      const current: () => string[] = (): string[] =>
        Array.from(
          (fixture.nativeElement as HTMLElement).querySelectorAll('nav a[aria-current="location"]'),
          (link: Element) => link.textContent.trim(),
        );
      expect(observed).toEqual([section]);
      expect(current()).toEqual([]);

      notify(
        [{ isIntersecting: true, target: section } as unknown as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
      await fixture.whenStable();

      expect(current()).toEqual([label, label]);
      section.remove();
    },
  );
});
