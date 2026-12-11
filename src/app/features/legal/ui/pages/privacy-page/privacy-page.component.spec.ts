import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it } from 'vitest';

import { PrivacyPage } from './privacy-page.component';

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
  const fixture: ComponentFixture<PrivacyPage> = TestBed.createComponent(PrivacyPage);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('PrivacyPage', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('is titled by its only h1, with nine numbered sections', async () => {
    const host: HTMLElement = await render();

    expect(Array.from(host.querySelectorAll('h1'), (h: Element) => h.textContent.trim())).toEqual([
      'Privacy policy',
    ]);
    expect(
      Array.from(host.querySelectorAll('section > h2'), (h: Element) => h.textContent.trim()),
    ).toEqual([
      '1. Data controller',
      '2. Data processed',
      '3. Purposes',
      '4. Legal bases',
      '5. Retention periods',
      '6. Hosting and recipients',
      '7. Your rights',
      '8. Cookies and local storage',
      '9. Contact',
    ]);
    expect(host.querySelector('nav a[aria-current="page"]')?.textContent.trim()).toBe('Privacy');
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
        '[REGISTERED OFFICE ADDRESS]',
        '[RCS OR SIREN NUMBER]',
        '[DPO NAME]',
        '[DPO EMAIL]',
        '[DELETION PERIOD]',
        '[LOG RETENTION PERIOD]',
        '[BACKUP RETENTION PERIOD]',
        '[HOSTING PROVIDER AND SERVER COUNTRY]',
        '[LIST OF PROCESSORS]',
        '[TRANSFERS OUTSIDE THE EU AND SAFEGUARDS]',
      ]),
    );
  });

  it('states the session and code periods of the identity contract', async () => {
    const text: string = (await render()).textContent.replace(/\s+/gu, ' ');

    expect(text).toContain(
      '(1 hour, 12 hours, 7 days or 30 days), 12 hours without an organization',
    );
    expect(text).toContain('Sign-in code: 10 minutes. Reset link: 30 minutes, single use.');
  });

  it('sends data questions to the contact section of the help page', async () => {
    const host: HTMLElement = await render();
    const link: HTMLAnchorElement | null = host.querySelector('section:last-of-type a');

    expect(link?.textContent.trim()).toBe('Contact support');
    expect(link?.getAttribute('href')).toBe('/help#contact');
  });

  it('says it is a draft while the document is not in force', async () => {
    const host: HTMLElement = await render();

    expect(host.querySelector('cw-alert')?.textContent).toContain(
      'This document is not in force yet: the values in brackets are still to be set.',
    );
  });
});
