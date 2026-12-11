import { Component, LOCALE_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import {
  LAZY_BRICK_STYLES_HREF,
  LAZY_BRICK_STYLES_SENTINEL,
  LAZY_BRICK_STYLES_VERSION,
} from '@core/browser';
import { CONSENT_BANNER_DISPLAY, CONSENT_CATEGORIES } from '@core/consent';
import { PageMetadata } from '@core/seo';
import { afterEach, describe, expect, it } from 'vitest';

import { SiteShell } from './site-shell.component';

/**
 * Component TestPage
 *
 * @description
 * Routed page standing in for a public page.
 */
@Component({ template: '<h1>Page</h1>' })
class TestPage {}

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

describe('SiteShell', () => {
  afterEach(() => {
    for (const link of document.head.querySelectorAll(`link[href^="${LAZY_BRICK_STYLES_HREF}"]`)) {
      link.remove();
    }
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('focuses main after a link leads to another page, not after a fragment', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'help', component: TestPage },
          { path: 'privacy', component: TestPage },
        ]),
      ],
    });
    const fixture: ComponentFixture<SiteShell> = TestBed.createComponent(SiteShell);
    const router: Router = TestBed.inject(Router);
    await router.navigateByUrl('/help');
    await fixture.whenStable();
    const main: HTMLElement | null = (fixture.nativeElement as HTMLElement).querySelector('main');
    document.body.append(fixture.nativeElement as HTMLElement);
    expect(document.activeElement).not.toBe(main);

    await router.navigateByUrl('/help#faq');
    await fixture.whenStable();
    expect(document.activeElement).not.toBe(main);

    await router.navigateByUrl('/privacy');
    await fixture.whenStable();
    expect(document.activeElement).toBe(main);
    (fixture.nativeElement as HTMLElement).remove();
  });

  it('frames the page with one banner, one main landmark and one content information', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture: ComponentFixture<SiteShell> = TestBed.createComponent(SiteShell);
    await fixture.whenStable();

    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    expect(host.querySelectorAll('header')).toHaveLength(1);
    expect(host.querySelectorAll('main#main[tabindex="-1"]')).toHaveLength(1);
    expect(host.querySelectorAll('footer')).toHaveLength(1);
    expect(host.firstElementChild?.textContent.trim()).toBe('Skip to content');
  });

  it.each([
    ['en-US', '/', '/en/#main'],
    ['en-US', '/help', '/en/help#main'],
    ['fr', '/', '/fr/#main'],
    ['fr', '/privacy', '/fr/privacy#main'],
  ])('in %s on %s skips to %s', async (localeId, path, href) => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: LOCALE_ID, useValue: localeId }],
    });
    TestBed.inject(PageMetadata).apply('Title', 'Description', path);
    const fixture: ComponentFixture<SiteShell> = TestBed.createComponent(SiteShell);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).firstElementChild?.getAttribute('href')).toBe(
      href,
    );
  });

  it('shows no consent banner while the site declares no non-essential category', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture: ComponentFixture<SiteShell> = TestBed.createComponent(SiteShell);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelector('cw-consent-banner')).toBeNull();
  });

  it('shows the consent banner once a category is declared, until the visitor answers', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: CONSENT_CATEGORIES,
          useValue: [{ id: 'analytics', label: 'audience measurement', description: 'Counts.' }],
        },
      ],
    });
    const fixture: ComponentFixture<SiteShell> = TestBed.createComponent(SiteShell);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const banner: Element | null = host.querySelector('cw-consent-banner');
    expect(banner?.textContent).toContain('audience measurement');

    Array.from(banner?.querySelectorAll('button') ?? [])
      .find((button: HTMLButtonElement) => button.textContent.trim() === 'Reject all')
      ?.click();
    await fixture.whenStable();
    expect(host.querySelector('cw-consent-banner')).toBeNull();
  });

  it('opens the cookie preferences from the footer link', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture: ComponentFixture<SiteShell> = TestBed.createComponent(SiteShell);
    await fixture.whenStable();

    Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('footer a'))
      .find((link: Element) => link.textContent.trim() === 'Cookies')
      ?.dispatchEvent(new MouseEvent('click', { cancelable: true }));
    await loadBrickStyles();
    await fixture.whenStable();
    const dialog: HTMLElement | null = document.querySelector<HTMLElement>('[role="dialog"]');
    expect(
      document.getElementById(dialog?.getAttribute('aria-labelledby') ?? '')?.textContent.trim(),
    ).toBe('Cookie preferences');
  });

  it.each([
    [
      'Customize',
      {
        provide: CONSENT_CATEGORIES,
        useValue: [{ id: 'analytics', label: 'audience measurement', description: 'Counts.' }],
      },
    ],
    ['Details', { provide: CONSENT_BANNER_DISPLAY, useValue: 'always' }],
  ])(
    'gives the focus back to the banner %s button when the preferences close without an answer',
    async (action: string, policy: { provide: unknown; useValue: unknown }) => {
      TestBed.configureTestingModule({ providers: [provideRouter([]), policy] });
      const fixture: ComponentFixture<SiteShell> = TestBed.createComponent(SiteShell);
      await fixture.whenStable();
      const host: HTMLElement = fixture.nativeElement as HTMLElement;
      const trigger: HTMLButtonElement | undefined = Array.from(
        host.querySelectorAll<HTMLButtonElement>('cw-consent-banner button'),
      ).find((button: HTMLButtonElement) => button.textContent.trim() === action);
      expect(trigger).toBeDefined();

      trigger?.focus();
      trigger?.click();
      await loadBrickStyles();
      await fixture.whenStable();
      const dialog: HTMLElement | null = document.querySelector<HTMLElement>('[role="dialog"]');
      expect(dialog).not.toBeNull();
      expect(host.querySelector('cw-consent-banner')).not.toBeNull();

      dialog?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await fixture.whenStable();
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 50);
      });
      expect(document.querySelector('[role="dialog"]')).toBeNull();
      expect(host.querySelector('cw-consent-banner')).not.toBeNull();
      expect(document.activeElement).toBe(trigger);
    },
  );

  describe('focus after an answer', () => {
    const analytics: { provide: unknown; useValue: unknown } = {
      provide: CONSENT_CATEGORIES,
      useValue: [{ id: 'analytics', label: 'audience measurement', description: 'Counts.' }],
    };

    it('lands on main when Reject all, pressed from the keyboard, removes the banner', async () => {
      TestBed.configureTestingModule({ providers: [provideRouter([]), analytics] });
      const fixture: ComponentFixture<SiteShell> = TestBed.createComponent(SiteShell);
      await fixture.whenStable();
      const host: HTMLElement = fixture.nativeElement as HTMLElement;

      const reject: HTMLButtonElement | null = buttonNamed(host, 'Reject all');
      reject?.focus();
      reject?.click();
      await settleFor(fixture, 0);
      expect(host.querySelector('cw-consent-banner')).toBeNull();
      expect(document.activeElement).toBe(host.querySelector('main'));
    });

    it('lands on main when the preferences opened from Customize close after saving', async () => {
      TestBed.configureTestingModule({ providers: [provideRouter([]), analytics] });
      const fixture: ComponentFixture<SiteShell> = TestBed.createComponent(SiteShell);
      await fixture.whenStable();
      const host: HTMLElement = fixture.nativeElement as HTMLElement;

      const customize: HTMLButtonElement | null = buttonNamed(host, 'Customize');
      customize?.focus();
      customize?.click();
      await loadBrickStyles();
      await fixture.whenStable();
      const save: HTMLButtonElement | null = buttonNamed(document.body, 'Save my choices');
      save?.focus();
      save?.click();
      await settleFor(fixture, 400);
      expect(document.querySelector('[role="dialog"]')).toBeNull();
      expect(host.querySelector('cw-consent-banner')).toBeNull();
      expect(document.activeElement).toBe(host.querySelector('main'));
    });

    it('gives the focus back to the footer Cookies link after saving there', async () => {
      TestBed.configureTestingModule({ providers: [provideRouter([]), analytics] });
      const fixture: ComponentFixture<SiteShell> = TestBed.createComponent(SiteShell);
      await fixture.whenStable();
      const host: HTMLElement = fixture.nativeElement as HTMLElement;
      const link: HTMLAnchorElement | undefined = Array.from(
        host.querySelectorAll<HTMLAnchorElement>('footer a'),
      ).find((anchor: HTMLAnchorElement) => anchor.textContent.trim() === 'Cookies');

      link?.focus();
      link?.dispatchEvent(new MouseEvent('click', { cancelable: true }));
      await loadBrickStyles();
      await fixture.whenStable();
      buttonNamed(document.body, 'Save my choices')?.click();
      await settleFor(fixture, 400);
      expect(document.querySelector('[role="dialog"]')).toBeNull();
      expect(document.activeElement).toBe(link);
    });
  });
});

/**
 * Function buttonNamed
 *
 * @description
 * Finds a button by its text.
 *
 * @param {ParentNode} root - Where to look.
 * @param {string} name - The button's text.
 * @returns {HTMLButtonElement | null} The button, or null.
 */
function buttonNamed(root: ParentNode, name: string): HTMLButtonElement | null {
  return (
    Array.from(root.querySelectorAll<HTMLButtonElement>('button')).find(
      (button: HTMLButtonElement) => button.textContent.trim() === name,
    ) ?? null
  );
}

/**
 * Function settleFor
 *
 * @description
 * Lets the shell render, waits a while (for a dialog's exit animation fallback), then renders again.
 *
 * @param {ComponentFixture<SiteShell>} fixture - The shell's fixture.
 * @param {number} delay - How long to wait, in milliseconds.
 * @returns {Promise<void>} Settles once the shell is stable.
 */
async function settleFor(fixture: ComponentFixture<SiteShell>, delay: number): Promise<void> {
  await fixture.whenStable();
  await new Promise<void>((resolve) => {
    setTimeout(resolve, delay);
  });
  await fixture.whenStable();
}
