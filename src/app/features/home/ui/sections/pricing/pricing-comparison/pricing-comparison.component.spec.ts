import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';

import { HomePricingComparison } from './pricing-comparison.component';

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
  TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: localeId }] });
  const fixture: ComponentFixture<HomePricingComparison> =
    TestBed.createComponent(HomePricingComparison);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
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

describe('HomePricingComparison', () => {
  beforeAll(() => {
    registerLocaleData(localeFr);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('is the compare anchor, headed by the comparison title, in the named scroll region of the table brick', async () => {
    const host: HTMLElement = await comparisonIn();
    const anchor: HTMLElement | null = host.querySelector('#compare');
    const heading: HTMLElement | null = anchor?.querySelector('h3') ?? null;
    const region: HTMLElement | null = anchor?.querySelector('[role="region"]') ?? null;

    expect(heading?.textContent.trim()).toBe('Cadenway compared with Linear and ClickUp');
    expect(region?.tagName).toBe('CW-TABLE-CONTAINER');
    expect(region?.getAttribute('aria-labelledby')).toBe(heading?.id);
    expect(region?.className).toContain('overflow-x-auto');
  });

  it('is one table body of rows with a column per product and no group header', async () => {
    const host: HTMLElement = await comparisonIn();
    const table: HTMLElement | null = host.querySelector('table');

    expect(table?.getAttribute('aria-label')).toBe('Comparison of Cadenway, Linear and ClickUp');
    expect(Array.from(host.querySelectorAll('thead th'), text)).toEqual([
      'Feature',
      'Cadenway',
      'Linear',
      'ClickUp',
    ]);
    expect(host.querySelectorAll('tbody')).toHaveLength(1);
    expect(host.querySelectorAll('[scope="rowgroup"], [colspan]')).toHaveLength(0);
    expect(host.querySelectorAll('img, svg, ng-icon')).toHaveLength(0);
    const rows: Element[] = Array.from(host.querySelectorAll('tbody > tr'));
    expect(rows).toHaveLength(9);
    for (const row of rows) {
      expect(row.firstElementChild?.getAttribute('scope')).toBe('row');
      expect(row.querySelectorAll('td')).toHaveLength(3);
    }
  });

  it('writes Cadenway from the plan catalog beside the vendors’ published values', async () => {
    const host: HTMLElement = await comparisonIn();

    expect(
      Array.from(host.querySelectorAll('tbody > tr'), (row: Element) =>
        Array.from(row.children, text),
      ),
    ).toEqual([
      [
        'Entry paid plan, per member per month, billed yearly',
        'Team: €5',
        'Basic: $10',
        'Core: $9',
      ],
      ['Members on the free plan', 'Up to 10', 'Unlimited', 'Unlimited'],
      ['Storage on the free plan', '5 GB', 'No total published (file uploads: 10 MB)', '60 MB'],
      [
        'Gantt and workload views on the free plan',
        'Included',
        'Timeline only, no workload view',
        'Trial with a limited number of uses',
      ],
      [
        'Two-step verification required for the whole workspace',
        'Team',
        'Not offered in its documentation',
        'Business',
      ],
      [
        'Guests',
        'Free from Team',
        'Business and up, billed as members',
        'Unlimited on Free Forever; on paid plans, unlimited read-only guests plus a plan-dependent number of guest seats',
      ],
      ['SAML single sign-on', 'Enterprise', 'Enterprise', 'Enterprise'],
      [
        'Audit log',
        'Every plan, 90 days; 2 years on Enterprise',
        'Enterprise, 90 days',
        'Enterprise',
      ],
      [
        'Uptime commitment',
        '99.9% on Enterprise',
        'Enterprise (rate not published)',
        '99.9% on Enterprise',
      ],
    ]);
  });

  it('describes the table with the dated footnote and links to the sources', async () => {
    const host: HTMLElement = await comparisonIn();
    const footnote: HTMLElement | null = host.querySelector('#home-pricing-compare-footnote');
    const links: HTMLAnchorElement[] = Array.from(host.querySelectorAll('#compare a'));

    expect(host.querySelector('table')?.getAttribute('aria-describedby')).toBe(footnote?.id);
    expect(text(footnote ?? host)).toBe(
      'Public prices and plan pages of each vendor, read on December 11, 2026. Linear and ClickUp prices are in US dollars as published; Cadenway prices exclude VAT. Linear and ClickUp are trademarks of their respective owners.',
    );
    expect(
      links.map((link: HTMLAnchorElement) => [text(link), link.getAttribute('href'), link.rel]),
    ).toEqual([
      ['Linear pricing', 'https://linear.app/pricing', 'external noopener'],
      ['Linear documentation', 'https://linear.app/docs', 'external noopener'],
      ['ClickUp pricing', 'https://clickup.com/pricing', 'external noopener'],
      ['ClickUp Enterprise plan', 'https://clickup.com/plans/enterprise', 'external noopener'],
    ]);
  });

  it('writes amounts, percentages and the date for the French build', async () => {
    const host: HTMLElement = await comparisonIn('fr');
    const cells: string[][] = Array.from(host.querySelectorAll('tbody > tr'), (row: Element) =>
      Array.from(row.querySelectorAll('td'), text),
    );

    expect(cells[0]?.[0]).toContain('5\u00a0€');
    expect(cells[0]?.[1]).toContain('10\u00a0$');
    expect(cells[8]?.[0]).toContain('99,9\u00a0%');
    expect(text(host.querySelector('#home-pricing-compare-footnote') ?? host)).toContain(
      '11 décembre 2026',
    );
  });

  it('ends with the price note', async () => {
    const host: HTMLElement = await comparisonIn();
    const notes: string[] = Array.from(host.querySelectorAll(':scope > div:last-child p'), text);

    expect(notes).toEqual([
      'Prices exclude tax. Added seats are prorated; removed seats leave at the next renewal, without a credit. Guests, limited to the lists you share with them, do not count.',
    ]);
  });
});
