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

import { PLAN_CATALOG } from '../../../constants/plan-catalog/plan-catalog.constants';
import { HomeHero } from './hero.component';

/**
 * Function heroIn
 *
 * @description
 * Renders the hero for a locale, its drawing included.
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
  const blocks: DeferBlockFixture[] = await fixture.getDeferBlocks();
  for (const block of blocks) await block.render(DeferBlockState.Complete);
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
  });

  it('leads to the import, the downloads and the other platforms on the page', async () => {
    const hero: HTMLElement = await heroIn('en-US');
    const links: string[] = Array.from(
      hero.querySelectorAll('a[href^="/#"]'),
      (link: Element) => link.getAttribute('href') ?? '',
    );

    expect(links).toEqual(['/#import', '/#download', '/#download']);
  });

  it.each([
    ['en-US', 'http://app.cadenway.localhost/en/signup'],
    ['fr', 'http://app.cadenway.localhost/fr/signup'],
  ])('opens the sign-up screen of the web application in %s', async (localeId, href) => {
    const hero: HTMLElement = await heroIn(localeId);
    const link: HTMLAnchorElement | null = hero.querySelector('a[href$="/signup"]');

    expect(link?.getAttribute('href')).toBe(href);
    expect(link?.textContent.trim()).toBe('Start in the browser');
  });

  it('reads the number of free members from the plan catalog', async () => {
    expect((await heroIn('en-US')).textContent).toContain(
      `Free for up to ${String(PLAN_CATALOG.free.limits.seatLimit)} members`,
    );
  });

  it('describes its drawn window in words and hides the drawing', async () => {
    const hero: HTMLElement = await heroIn('en-US');
    const drawing: HTMLElement | null = hero.querySelector('cw-home-drawing');

    expect(drawing?.getAttribute('aria-hidden')).toBe('true');
    expect(drawing?.textContent).toContain('CAD-482');
    expect(hero.querySelector('p.sr-only')?.textContent).toContain(
      'one column per status, from Triage to In testing',
    );
  });
});
