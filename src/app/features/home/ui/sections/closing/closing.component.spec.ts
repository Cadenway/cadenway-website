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

import { HomeClosing } from './closing.component';

/**
 * Function closingIn
 *
 * @description
 * Renders the final call for a locale with its deferred block complete.
 *
 * @param {string} localeId - Locale id of the build.
 * @returns {Promise<HTMLElement>} The section's host element.
 */
async function closingIn(localeId: string = 'en-US'): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: LOCALE_ID, useValue: localeId }],
  });
  const fixture: ComponentFixture<HomeClosing> = TestBed.createComponent(HomeClosing);
  const blocks: DeferBlockFixture[] = await fixture.getDeferBlocks();
  for (const block of blocks) await block.render(DeferBlockState.Complete);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('HomeClosing', () => {
  beforeAll(() => {
    registerLocaleData(localeFr);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('is labelled by its heading and reads the free member limit from the plan catalog', async () => {
    const closing: HTMLElement = await closingIn();
    const section: HTMLElement | null = closing.querySelector('section');
    const heading: HTMLElement | null = closing.querySelector('h2');

    expect(section?.id).toBe('start');
    expect(section?.getAttribute('aria-labelledby')).toBe(heading?.id);
    expect(heading?.textContent.trim()).toBe('Try it on your next sprint.');
    expect(closing.querySelector('p')?.textContent.trim().replace(/\s+/gu, ' ')).toBe(
      'Import from Trello, Jira or CSV, invite the team and start a sprint. Free for up to 10 members.',
    );
  });

  it.each([
    ['en-US', 'http://app.cadenway.localhost/en/signup'],
    ['fr', 'http://app.cadenway.localhost/fr/signup'],
  ])('leads the browser call to the sign-up screen in %s', async (localeId, href) => {
    const closing: HTMLElement = await closingIn(localeId);
    const cta: HTMLAnchorElement | null = closing.querySelector('a[href$="/signup"]');

    expect(cta?.getAttribute('href')).toBe(href);
    expect(cta?.textContent.trim()).toBe('Start in the browser');
  });

  it('leads the main call to the Download section', async () => {
    const closing: HTMLElement = await closingIn();
    const link: HTMLAnchorElement | null = closing.querySelector('a[href="/#download"]');

    expect(link?.textContent.trim()).toMatch(/^Download /u);
  });

  it('shows the status icon as decoration', async () => {
    const closing: HTMLElement = await closingIn();

    expect(closing.querySelectorAll('cw-status-icon')).toHaveLength(2);
    expect(closing.querySelector('cw-status-icon')?.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
