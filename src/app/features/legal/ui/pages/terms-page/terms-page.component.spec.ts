import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it } from 'vitest';

import { TermsPage } from './terms-page.component';

/**
 * Function render
 *
 * @description
 * Renders the page and waits for it to settle.
 *
 * @returns {Promise<HTMLElement>} The host element.
 */
async function render(): Promise<HTMLElement> {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture: ComponentFixture<TermsPage> = TestBed.createComponent(TermsPage);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('TermsPage', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('is titled by its only h1, with nine numbered sections', async () => {
    const host: HTMLElement = await render();

    expect(Array.from(host.querySelectorAll('h1'), (h: Element) => h.textContent.trim())).toEqual([
      'Terms of use',
    ]);
    expect(host.querySelectorAll('section > h2')).toHaveLength(9);
    expect(host.querySelector('nav a[aria-current="page"]')?.textContent.trim()).toBe(
      'Terms of use',
    );
  });

  it('keeps every fact not approved yet as a visible bracketed placeholder', async () => {
    const host: HTMLElement = await render();
    const placeholders: string[] = Array.from(
      host.querySelectorAll('span.font-mono'),
      (span: Element) => span.textContent.trim(),
    );

    expect(new Set(placeholders)).toEqual(
      new Set([
        '[EFFECTIVE DATE]',
        '[COMPANY NAME]',
        '[SOFTWARE LICENSE]',
        '[AVAILABILITY COMMITMENT]',
        '[ANNOUNCEMENT CHANNEL]',
        '[NOTICE PERIOD]',
        '[GOVERNING LAW]',
        '[COMPETENT COURT]',
      ]),
    );
  });

  it('states the password and lockout rules of the identity contract', async () => {
    const text: string = (await render()).textContent.replace(/\s+/gu, ' ');

    expect(text).toContain('It has at least 12 characters.');
    expect(text).toContain('the account is locked for 15 minutes');
  });

  it('says it is a draft while the document is not in force', async () => {
    const host: HTMLElement = await render();

    expect(host.querySelector('cw-alert')?.textContent).toContain(
      'This document is not in force yet: the values in brackets are still to be set.',
    );
  });
});
