import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import {
  DeferBlockState,
  TestBed,
  type ComponentFixture,
  type DeferBlockFixture,
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { SiteAccessibility } from '@core/accessibility';
import { HomeHero } from './hero.component';
import { HomeLiveWindow } from './live-window/live-window.component';

/**
 * Function heroIn
 *
 * @description
 * Renders the hero for a locale and waits for it to settle.
 *
 * @param {string} localeId - Locale id of the build.
 * @returns {Promise<HTMLElement>} The hero's host element.
 */
async function heroIn(localeId: string): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: LOCALE_ID, useValue: localeId }],
  });
  const fixture: ComponentFixture<HomeHero> = TestBed.createComponent(HomeHero);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('HomeHero', () => {
  beforeAll(() => {
    registerLocaleData(localeFr);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.unstubAllGlobals();
    // jsdom has no `matchMedia`: restoring it leaves an own `undefined` property behind.
    Reflect.deleteProperty(globalThis, 'matchMedia');
    localStorage.clear();
    document.documentElement.removeAttribute('data-reduced-motion');
  });

  it('is the top section, labelled by its heading', async () => {
    const hero: HTMLElement = await heroIn('en-US');
    const section: HTMLElement | null = hero.querySelector('section');
    const heading: HTMLElement | null = hero.querySelector('h1');

    expect(section?.id).toBe('top');
    expect(section?.getAttribute('aria-labelledby')).toBe(heading?.id);
    expect(heading?.textContent.trim()).toBe(
      'Know where every task stands, without having to ask.',
    );
    expect(hero.querySelector('p')?.textContent).toContain(
      'When someone changes a status, everyone sees it at once',
    );
  });

  it.each([
    ['en-US', 'http://app.cadenway.localhost/en/signup'],
    ['fr', 'http://app.cadenway.localhost/fr/signup'],
  ])('leads the call to action to the sign-up screen in %s', async (localeId, href) => {
    const hero: HTMLElement = await heroIn(localeId);
    const cta: HTMLAnchorElement | null = hero.querySelector('a[href$="/signup"]');

    expect(cta?.getAttribute('href')).toBe(href);
    expect(cta?.textContent.trim()).toBe('Create a free workspace');
  });

  it('links to the views section of the home page', async () => {
    const hero: HTMLElement = await heroIn('en-US');
    const link: HTMLAnchorElement | null = hero.querySelector('a[href="/#views"]');

    expect(link?.textContent.trim()).toBe('See the product');
    expect(link?.querySelector('ng-icon')?.getAttribute('aria-hidden')).toBe('true');
  });

  it.each([
    [
      'en-US',
      'Free up to 10 members. Then €5 per member per month billed annually, or €6 billed monthly.',
    ],
    [
      'fr',
      'Free up to 10 members. Then 5 € per member per month billed annually, or 6 € billed monthly.',
    ],
  ])(
    'reads the fine print from the plan catalog, with euros formatted in %s',
    async (localeId, text) => {
      const hero: HTMLElement = await heroIn(localeId);
      const paragraphs: HTMLParagraphElement[] = Array.from(hero.querySelectorAll('p'));

      expect(paragraphs.map((paragraph) => paragraph.textContent.trim())).toContain(text);
    },
  );

  it('frames the demo in a figure with a hidden caption and decorative parts', async () => {
    const hero: HTMLElement = await heroIn('en-US');
    const figure: HTMLElement | null = hero.querySelector('figure');

    expect(figure?.querySelector('figcaption')?.className).toContain('sr-only');
    expect(figure?.querySelector('figcaption')?.textContent).toContain(
      'Inès, Hugo and Camille change statuses in sprint 14',
    );
    expect(figure?.querySelector('cw-home-live-sidebar')?.getAttribute('aria-hidden')).toBe('true');
    expect(
      figure?.querySelector('button[aria-pressed]')?.closest('[aria-hidden="true"]'),
    ).toBeNull();
  });

  it('passes a press on the pause button to the deferred live window', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    const fixture: ComponentFixture<HomeHero> = TestBed.createComponent(HomeHero);
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    const blocks: DeferBlockFixture[] = await fixture.getDeferBlocks();
    expect(host.querySelector('cw-home-live-window')).toBeNull();

    host.querySelector<HTMLButtonElement>('button[aria-pressed]')?.click();
    await fixture.whenStable();
    await blocks[0]?.render(DeferBlockState.Complete);
    const live: HomeLiveWindow = fixture.debugElement.query(By.directive(HomeLiveWindow))
      .componentInstance as HomeLiveWindow;

    expect(host.querySelector('button[aria-pressed]')?.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('figure cw-home-live-window')).not.toBeNull();
    expect(live.paused()).toBe(true);
  });

  it('settles the demo while the site setting reduces motion, with nothing to resume it', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    const fixture: ComponentFixture<HomeHero> = TestBed.createComponent(HomeHero);
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    const button: () => HTMLButtonElement | null = () => host.querySelector('button[aria-pressed]');
    expect(button()?.getAttribute('aria-pressed')).toBe('false');
    expect(button()?.textContent.trim()).toBe('Pause');

    TestBed.inject(SiteAccessibility).setSwitch('reducedMotion', true);
    await fixture.whenStable();
    expect(button()?.getAttribute('aria-pressed')).toBe('true');
    expect(button()?.className).toContain('in-data-reduced-motion:hidden!');
    expect(host.querySelector('figcaption')?.textContent).toContain('sprint 14');

    TestBed.inject(SiteAccessibility).setSwitch('reducedMotion', false);
    await fixture.whenStable();
    expect(button()?.getAttribute('aria-pressed')).toBe('false');
    expect(button()?.textContent.trim()).toBe('Pause');
  });

  it('keeps a pause the visitor chose through a motion preference cycle', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    const fixture: ComponentFixture<HomeHero> = TestBed.createComponent(HomeHero);
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    const accessibility: SiteAccessibility = TestBed.inject(SiteAccessibility);
    const button: () => HTMLButtonElement | null = () => host.querySelector('button[aria-pressed]');

    button()?.click();
    await fixture.whenStable();
    expect(button()?.getAttribute('aria-pressed')).toBe('true');
    accessibility.setSwitch('reducedMotion', true);
    await fixture.whenStable();
    expect(button()?.getAttribute('aria-pressed')).toBe('true');
    accessibility.setSwitch('reducedMotion', false);
    await fixture.whenStable();
    expect(button()?.getAttribute('aria-pressed')).toBe('true');
    expect(button()?.textContent.trim()).toBe('Resume the animation');

    button()?.click();
    await fixture.whenStable();
    expect(button()?.getAttribute('aria-pressed')).toBe('false');
  });

  it('settles the demo under the device preference, with nothing to resume it, and plays after', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    let reduce: (event: { matches: boolean }) => void = () => undefined;
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('reduce'),
      addEventListener: (_type: string, listener: (event: { matches: boolean }) => void) => {
        reduce = listener;
      },
      removeEventListener: vi.fn(),
    }));
    const fixture: ComponentFixture<HomeHero> = TestBed.createComponent(HomeHero);
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    TestBed.inject(SiteAccessibility).sync();
    await fixture.whenStable();
    const button: () => HTMLButtonElement | null = () => host.querySelector('button[aria-pressed]');
    const blocks: DeferBlockFixture[] = await fixture.getDeferBlocks();
    await blocks[0]?.render(DeferBlockState.Complete);
    const live: HomeLiveWindow = fixture.debugElement.query(By.directive(HomeLiveWindow))
      .componentInstance as HomeLiveWindow;
    expect(button()?.className).toContain('motion-reduce:hidden!');
    expect(live.paused()).toBe(true);
    button()?.click();
    await fixture.whenStable();
    expect(live.paused()).toBe(true);

    reduce({ matches: false });
    await fixture.whenStable();
    expect(button()?.getAttribute('aria-pressed')).toBe('false');
    expect(live.paused()).toBe(false);
  });
});
