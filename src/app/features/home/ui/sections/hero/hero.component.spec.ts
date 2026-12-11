import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import {
  DeferBlockState,
  TestBed,
  type ComponentFixture,
  type DeferBlockFixture,
} from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';

import { HomeHero } from './hero.component';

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

  it('renders the live app window in its deferred block', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture: ComponentFixture<HomeHero> = TestBed.createComponent(HomeHero);
    const blocks: DeferBlockFixture[] = await fixture.getDeferBlocks();
    await blocks[0]?.render(DeferBlockState.Complete);

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('cw-home-live-window figure'),
    ).not.toBeNull();
  });
});
