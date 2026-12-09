import type { Type } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';

import { PrivacyPage } from '../../pages/privacy-page/privacy-page.component';
import { TermsPage } from '../../pages/terms-page/terms-page.component';

/**
 * Interface PageCase
 *
 * @description
 * One provisional page under test with the heading and path it must publish.
 */
interface PageCase {
  // #region Properties
  /**
   * Property page
   *
   * @description
   * The page component to render.
   *
   * @type {Type<unknown>}
   * @readonly
   */
  readonly page: Type<unknown>;

  /**
   * Property heading
   *
   * @description
   * The expected level-one heading and title prefix.
   *
   * @type {string}
   * @readonly
   */
  readonly heading: string;

  /**
   * Property path
   *
   * @description
   * The expected public path and canonical path.
   *
   * @type {string}
   * @readonly
   */
  readonly path: string;
  // #endregion
}

describe('ProvisionalDocument', () => {
  it.each([
    { page: PrivacyPage, heading: 'Privacy policy', path: '/privacy' },
    { page: TermsPage, heading: 'Terms of use', path: '/terms' },
  ])('renders the provisional $path page', async ({ page, heading, path }: PageCase) => {
    TestBed.configureTestingModule({ imports: [page], providers: [provideRouter([])] });
    const fixture: ComponentFixture<unknown> = TestBed.createComponent(page);
    await fixture.whenStable();

    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    expect(host.querySelectorAll('h1')).toHaveLength(1);
    expect(host.querySelector('h1')?.textContent).toBe(heading);
    expect(host.textContent).toContain('This document is being written');
    expect(host.querySelector('main a[href="/help"]')?.textContent).toBe('Help');
    expect(TestBed.inject(Title).getTitle()).toBe(`${heading} — Cadenway`);
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      `https://cadenway.com${path}`,
    );
  });

  it('links the footer to the three public pages and the French version of the page', async () => {
    TestBed.configureTestingModule({ imports: [PrivacyPage], providers: [provideRouter([])] });
    const fixture: ComponentFixture<PrivacyPage> = TestBed.createComponent(PrivacyPage);
    await fixture.whenStable();

    const links: string[] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('footer a'),
    ).map((link) => link.getAttribute('href') ?? '');
    expect(links).toEqual(['/privacy', '/terms', '/help', '/fr/privacy']);
  });
});
