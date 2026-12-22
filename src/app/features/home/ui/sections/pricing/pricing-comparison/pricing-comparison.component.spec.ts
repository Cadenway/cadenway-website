import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { afterEach, beforeAll, describe, expect, it, vi, type MockInstance } from 'vitest';

import { HomePricingComparison } from './pricing-comparison.component';

/**
 * Function fixtureIn
 *
 * @description
 * Renders the comparison for a locale and waits for it to settle.
 *
 * @param {string} localeId - Locale id of the build.
 * @returns {Promise<ComponentFixture<HomePricingComparison>>} The settled fixture.
 */
async function fixtureIn(
  localeId: string = 'en-US',
): Promise<ComponentFixture<HomePricingComparison>> {
  TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: localeId }] });
  const fixture: ComponentFixture<HomePricingComparison> =
    TestBed.createComponent(HomePricingComparison);
  await fixture.whenStable();
  return fixture;
}

/**
 * Function comparisonIn
 *
 * @description
 * Renders the comparison for a locale and returns its host element.
 *
 * @param {string} localeId - Locale id of the build.
 * @returns {Promise<HTMLElement>} The host element.
 */
async function comparisonIn(localeId: string = 'en-US'): Promise<HTMLElement> {
  return (await fixtureIn(localeId)).nativeElement as HTMLElement;
}

/**
 * Function text
 *
 * @description
 * Text of an element with its ASCII white space collapsed (no-break spaces are kept).
 *
 * @param {Element} element - The element.
 * @returns {string} The collapsed text.
 */
function text(element: Element): string {
  return element.textContent.replace(/[ \t\r\n]+/gu, ' ').trim();
}

/**
 * Function spoken
 *
 * @description
 * What a screen reader reads of an element: its text without the parts hidden from it.
 *
 * @param {Element} element - The element.
 * @returns {string} The collapsed text.
 */
function spoken(element: Element): string {
  const copy: Element = element.cloneNode(true) as Element;
  for (const hidden of copy.querySelectorAll('[aria-hidden="true"]')) hidden.remove();
  return text(copy);
}

describe('HomePricingComparison', () => {
  beforeAll(() => {
    registerLocaleData(localeFr);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it('is the compare anchor, a table named by the comparison title', async () => {
    const host: HTMLElement = await comparisonIn();
    const anchor: HTMLElement | null = host.querySelector('#compare');
    const heading: HTMLElement | null = anchor?.querySelector('h3') ?? null;
    const table: HTMLElement | null = anchor?.querySelector('table') ?? null;

    expect(heading?.textContent.trim()).toBe('Cadenway compared with Linear and ClickUp');
    expect(table?.getAttribute('aria-labelledby')).toBe(heading?.id);
  });

  it('keeps the table roles its grid layout would lose, with one column per product', async () => {
    const host: HTMLElement = await comparisonIn();

    expect(host.querySelector('table')?.getAttribute('role')).toBe('table');
    expect(Array.from(host.querySelectorAll('[role="columnheader"]'), text)).toEqual([
      'Feature',
      'Cadenway',
      'Linear',
      'ClickUp',
    ]);
    const rows: Element[] = Array.from(host.querySelectorAll('tbody[role="rowgroup"] > tr'));
    expect(rows).toHaveLength(11);
    for (const row of rows) {
      expect(row.getAttribute('role')).toBe('row');
      expect(row.firstElementChild?.getAttribute('role')).toBe('rowheader');
      expect(row.querySelectorAll('td[role="cell"]')).toHaveLength(3);
    }
    for (const drawing of host.querySelectorAll('svg, ng-icon')) {
      expect(drawing.closest('[aria-hidden="true"]')).not.toBeNull();
    }
  });

  it('names the product in each cell for the enlarged text, where the cells stack', async () => {
    const host: HTMLElement = await comparisonIn();

    for (const row of host.querySelectorAll('tbody > tr')) {
      expect(
        Array.from(row.querySelectorAll('td > [aria-hidden="true"]:first-child'), text),
      ).toEqual(['Cadenway', 'Linear', 'ClickUp']);
    }
  });

  it('writes Cadenway from the plan catalog beside the vendors’ published values', async () => {
    const host: HTMLElement = await comparisonIn();

    expect(
      Array.from(host.querySelectorAll('tbody > tr'), (row: Element) =>
        Array.from(row.children, spoken),
      ),
    ).toEqual([
      [
        'Customizable onboarding journeys per project',
        'Yes: Every plan',
        'No: Not documented',
        'Partly: Through templates',
      ],
      [
        'Time in each status',
        'Yes: Every plan',
        'Yes: Available, plan not stated',
        'Partly: From Business',
      ],
      [
        'Work in progress limit per column',
        'Yes: Every plan',
        'No: Not documented',
        'Partly: From Business',
      ],
      ['Members on the free plan', 'Partly: Up to 10', 'Yes: Unlimited', 'Yes: Unlimited'],
      [
        'Storage on the free plan',
        'Yes: 5 GB',
        'Partly: Not published, 10\u00a0MB per file',
        'Partly: 60 MB',
      ],
      [
        'Gantt and Workload views on the free plan',
        'Yes: Included',
        'No: Timeline only',
        'No: Limited trial',
      ],
      ['Enforced two-step verification', 'Yes: Team', 'No: Not documented', 'Yes: Business'],
      ['Guests', 'Yes: Free from Team', 'Partly: From Business, paid', 'Partly: Quota by plan'],
      ['SAML SSO', 'Yes: Enterprise', 'Yes: Enterprise', 'Yes: Enterprise'],
      [
        'Audit log',
        'Yes: Every plan (2 years on Enterprise)',
        'Yes: Enterprise',
        'Yes: Enterprise',
      ],
      [
        'Uptime commitment',
        'Yes: 99.9% on Enterprise',
        'Yes: Enterprise',
        'Yes: 99.9% on Enterprise',
      ],
    ]);
  });

  it('draws each value with the mark its words say', async () => {
    const host: HTMLElement = await comparisonIn();
    const tones: Readonly<Record<string, string>> = {
      'Yes:': 'text-jade',
      'No:': 'text-grenat',
      'Partly:': 'text-muted-foreground',
    };

    for (const cell of host.querySelectorAll('tbody td')) {
      const word: string = text(cell.querySelector('.sr-only') ?? cell);
      expect(cell.querySelector('ng-icon')?.classList).toContain(tones[word]);
    }
  });

  it('writes the figures for the French build', async () => {
    const host: HTMLElement = await comparisonIn('fr');
    const uptime: Element | null = host.querySelector('tbody > tr:last-child');

    expect(Array.from(uptime?.querySelectorAll('td') ?? [], text)[0]).toContain('99,9\u00a0%');
  });

  it('folds the rows after the fifth on phones, except without script, until the visitor asks', async () => {
    const scroll: MockInstance = vi.spyOn(window, 'scrollBy').mockReturnValue();
    const fixture: ComponentFixture<HomePricingComparison> = await fixtureIn();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const button: HTMLButtonElement | null = host.querySelector('button');
    const folded: () => boolean[] = () =>
      Array.from(host.querySelectorAll('tbody > tr'), (row: Element) =>
        row.classList.contains('max-[759px]:hidden'),
      );
    const lastSix: boolean[] = Array.from({ length: 11 }, (_: unknown, index: number) => index > 4);

    expect(folded()).toEqual(lastSix);
    expect(host.querySelectorAll('tbody > tr.max-\\[759px\\]\\:noscript\\:grid')).toHaveLength(6);
    expect(button?.getAttribute('aria-controls')).toBe(host.querySelector('table')?.id);
    expect(button?.getAttribute('aria-expanded')).toBe('false');
    expect(text(button ?? host)).toBe('Show all 11 criteria');

    button?.click();
    await fixture.whenStable();
    expect(folded()).not.toContain(true);
    expect(button?.getAttribute('aria-expanded')).toBe('true');
    expect(text(button ?? host)).toBe('Collapse the comparison');
    expect(scroll).not.toHaveBeenCalled();

    button?.click();
    await fixture.whenStable();
    expect(folded()).toEqual(lastSix);
    expect(button?.getAttribute('aria-expanded')).toBe('false');
    expect(text(button ?? host)).toBe('Show all 11 criteria');
  });

  it('scrolls by as much as the button moved when the rows fold', async () => {
    const scroll: MockInstance = vi.spyOn(window, 'scrollBy').mockReturnValue();
    const fixture: ComponentFixture<HomePricingComparison> = await fixtureIn();
    const button: HTMLButtonElement | null = (fixture.nativeElement as HTMLElement).querySelector(
      'button',
    );
    button?.click();
    await fixture.whenStable();
    vi.spyOn(Element.prototype, 'getBoundingClientRect')
      .mockReturnValueOnce(new DOMRect(0, 600, 100, 36))
      .mockReturnValue(new DOMRect(0, 150, 100, 36));

    button?.click();
    await fixture.whenStable();

    expect(scroll).toHaveBeenCalledExactlyOnceWith({ top: -450, behavior: 'instant' });
  });

  it('stays unfolded for a visitor who comes back from another page of the site', async () => {
    vi.spyOn(window, 'scrollBy').mockReturnValue();
    const first: ComponentFixture<HomePricingComparison> = await fixtureIn();
    (first.nativeElement as HTMLElement).querySelector('button')?.click();
    await first.whenStable();
    first.destroy();

    const second: ComponentFixture<HomePricingComparison> =
      TestBed.createComponent(HomePricingComparison);
    await second.whenStable();
    const host: HTMLElement = second.nativeElement as HTMLElement;

    expect(host.querySelector('button')?.getAttribute('aria-expanded')).toBe('true');
    expect(host.querySelector('tbody > tr.max-\\[759px\\]\\:hidden')).toBeNull();
  });
});
