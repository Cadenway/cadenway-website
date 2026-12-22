import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import {
  DeferBlockState,
  TestBed,
  type ComponentFixture,
  type DeferBlockFixture,
} from '@angular/core/testing';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';

import { PLAN_CATALOG } from '../../../constants/plan-catalog/plan-catalog.constants';
import { HomeTrust } from './trust.component';

/**
 * Function trustIn
 *
 * @description
 * Renders the section for a locale with its deferred block complete.
 *
 * @param {string} localeId - Locale id of the build.
 * @returns {Promise<HTMLElement>} The section's host element.
 */
async function trustIn(localeId: string = 'en-US'): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [{ provide: LOCALE_ID, useValue: localeId }],
  });
  const fixture: ComponentFixture<HomeTrust> = TestBed.createComponent(HomeTrust);
  const blocks: DeferBlockFixture[] = await fixture.getDeferBlocks();
  for (const block of blocks) await block.render(DeferBlockState.Complete);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

/**
 * Function textOf
 *
 * @description
 * Text of an element, spaces collapsed (the no-break ones of a formatted number included).
 *
 * @param {Element | null | undefined} element - The element, or null.
 * @returns {string} The text, empty without an element.
 */
function textOf(element: Element | null | undefined): string {
  return element?.textContent.replace(/\s+/gu, ' ').trim() ?? '';
}

describe('HomeTrust', () => {
  beforeAll(() => {
    registerLocaleData(localeFr);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('is the security anchor, labelled by its heading', async () => {
    const trust: HTMLElement = await trustIn();
    const section: HTMLElement | null = trust.querySelector('section');
    const heading: HTMLElement | null = trust.querySelector('h2');

    expect(section?.id).toBe('security');
    expect(section?.getAttribute('aria-labelledby')).toBe(heading?.id);
    expect(textOf(heading)).toBe('Your data stays yours.');
  });

  it('states four facts, each access control with the plan it starts at', async () => {
    const trust: HTMLElement = await trustIn();

    expect(
      Array.from(trust.querySelectorAll('li'), (item) => [
        textOf(item.querySelector('h3')),
        textOf(item.querySelector('p')),
      ]),
    ).toEqual([
      ['Hosted at OVHcloud', 'Your data, your files and their backups.'],
      ['CSV export', 'Every list exports to CSV, with the filters of the view.'],
      ['Two-step verification', 'From the Team plan up, you can require it for every member.'],
      [
        'SAML SSO and audit log',
        'Enterprise plan: SAML SSO, two years of audit log and 99.9% uptime.',
      ],
    ]);
  });

  it('groups in one sentence what the catalog gives the Enterprise plan', () => {
    expect(PLAN_CATALOG.enterprise.limits.auditLogRetentionDays).toBe(2 * 365);
    expect(PLAN_CATALOG.enterprise.features).toEqual(
      expect.arrayContaining(['saml-sso', 'unlimited-audit-log', 'uptime-sla']),
    );
  });

  it('formats the uptime for the locale of the build', async () => {
    const trust: HTMLElement = await trustIn('fr');

    expect(textOf(trust.querySelector('li:last-child p'))).toContain('99,9 %');
  });
});
