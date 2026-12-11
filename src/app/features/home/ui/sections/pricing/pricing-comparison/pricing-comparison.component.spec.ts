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

/**
 * Function spoken
 *
 * @description
 * Text an assistive technology reads in an element: its text without the parts hidden by
 * `aria-hidden`.
 *
 * @param {Element} element - The element.
 * @returns {string} The collapsed text.
 */
function spoken(element: Element): string {
  const copy: Element = element.cloneNode(true) as Element;
  for (const hidden of Array.from(copy.querySelectorAll('[aria-hidden="true"]'))) hidden.remove();
  return text(copy);
}

/**
 * Function rowCells
 *
 * @description
 * Spoken texts of the header and cells of the row whose header reads `label`.
 *
 * @param {HTMLElement} host - The comparison host.
 * @param {string} label - The row header.
 * @returns {string[]} The row header, then one text per plan.
 */
function rowCells(host: HTMLElement, label: string): string[] {
  const row: Element | undefined = Array.from(host.querySelectorAll('[role="row"]')).find(
    (candidate: Element) =>
      text(candidate.querySelector('[role="rowheader"]') ?? candidate) === label,
  );
  if (row === undefined) throw new Error(`No row is headed ${label}.`);
  return Array.from(row.children, spoken);
}

describe('HomePricingComparison', () => {
  beforeAll(() => {
    registerLocaleData(localeFr);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('is the security anchor, headed Compare plans, in a named focusable scroll region', async () => {
    const host: HTMLElement = await comparisonIn();
    const anchor: HTMLElement | null = host.querySelector('#security');
    const heading: HTMLElement | null = anchor?.querySelector('h3') ?? null;
    const region: HTMLElement | null = anchor?.querySelector('[role="region"]') ?? null;

    expect(heading?.textContent.trim()).toBe('Compare plans');
    expect(region?.getAttribute('tabindex')).toBe('0');
    expect(region?.getAttribute('aria-labelledby')).toBe(heading?.id);
    expect(region?.className).toContain('overflow-x-auto');
  });

  it('is a table with column headers, row groups and row headers', async () => {
    const host: HTMLElement = await comparisonIn();
    const table: HTMLElement | null = host.querySelector('[role="table"]');

    expect(table?.getAttribute('aria-label')).toBe('Plan comparison');
    expect(Array.from(host.querySelectorAll('[role="columnheader"]'), text)).toEqual([
      'Feature',
      'Starter',
      'Team',
      'Enterprise',
    ]);
    expect(
      Array.from(
        host.querySelectorAll('[role="rowgroup"] > [role="row"]:first-child [role="rowheader"]'),
        text,
      ),
    ).toEqual(['Team', 'Security', 'API and support']);
    for (const row of Array.from(host.querySelectorAll('[role="rowgroup"] [role="row"]'))) {
      expect(row.firstElementChild?.getAttribute('role')).toBe('rowheader');
    }
  });

  it('writes the published limits and values of each plan', async () => {
    const host: HTMLElement = await comparisonIn();

    expect(rowCells(host, 'Members')).toEqual([
      'Members',
      '10',
      'Unlimited, on demand',
      'Unlimited',
    ]);
    expect(rowCells(host, 'Storage')).toEqual(['Storage', '5 GB', '100 GB', '1 TB']);
    expect(rowCells(host, 'Audit log')).toEqual([
      'Audit log',
      '90 days',
      '1 year',
      'Unlimited, SIEM export',
    ]);
    expect(rowCells(host, 'API calls per month')).toEqual([
      'API calls per month',
      '10,000',
      '500,000',
      'By contract',
    ]);
    expect(rowCells(host, 'Single sign-on (SSO)')).toEqual([
      'Single sign-on (SSO)',
      'Not included',
      'OpenID Connect, Entra ID',
      'Plus SAML, with SCIM',
    ]);
    expect(rowCells(host, 'Uptime commitment')).toEqual([
      'Uptime commitment',
      'Not included',
      'Not included',
      '99.9%',
    ]);
  });

  it('names included and missing capabilities for screen readers', async () => {
    const host: HTMLElement = await comparisonIn();
    const cells: Element[] = Array.from(host.querySelectorAll('[role="cell"]'));
    const included: Element[] = cells.filter((cell: Element) => cell.querySelector('ng-icon'));
    const missing: Element[] = cells.filter((cell: Element) => spoken(cell) === 'Not included');

    expect(rowCells(host, 'Migration assistance')).toEqual([
      'Migration assistance',
      'Not included',
      'Not included',
      'Included',
    ]);
    expect(included.length).toBeGreaterThan(0);
    for (const cell of included) {
      expect(cell.querySelector('ng-icon')?.getAttribute('aria-hidden')).toBe('true');
      expect(text(cell.querySelector('.sr-only') ?? cell)).toBe('Included');
    }
    expect(missing.length).toBeGreaterThan(0);
    for (const cell of missing) {
      expect(cell.querySelector('[aria-hidden="true"]')?.textContent).toBe('—');
      expect(cell.querySelector('.sr-only')?.textContent.trim()).toBe('Not included');
    }
  });

  it('groups thousands and writes percentages for the French build', async () => {
    const host: HTMLElement = await comparisonIn('fr');

    expect(rowCells(host, 'API calls per month').slice(1, 3)).toEqual(['10 000', '500 000']);
    expect(rowCells(host, 'Uptime commitment')[3]).toBe('99,9 %');
  });

  it('ends with the price note and no comparison with other tools', async () => {
    const host: HTMLElement = await comparisonIn();
    const notes: string[] = Array.from(host.querySelectorAll(':scope > div:last-child p'), text);

    expect(notes).toEqual([
      'Prices exclude tax. Seats adjust on demand and are prorated. Guests, limited to the lists you share with them, do not count.',
    ]);
  });
});
