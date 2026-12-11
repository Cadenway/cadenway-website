import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';

import { HomeFaqAccordion } from './faq-accordion.component';
import { HOME_FAQ_ENTRIES } from './faq-accordion.constants';

/**
 * Function accordionIn
 *
 * @description
 * Renders the accordion for a locale and waits for it to settle.
 *
 * @param {string} localeId - Locale id of the build.
 * @returns {Promise<ComponentFixture<HomeFaqAccordion>>} The settled fixture.
 */
async function accordionIn(
  localeId: string = 'en-US',
): Promise<ComponentFixture<HomeFaqAccordion>> {
  TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: localeId }] });
  const fixture: ComponentFixture<HomeFaqAccordion> = TestBed.createComponent(HomeFaqAccordion);
  await fixture.whenStable();
  return fixture;
}

/**
 * Function disclosures
 *
 * @description
 * Lists the disclosures of the accordion, one per question, in page order.
 *
 * @param {ComponentFixture<HomeFaqAccordion>} fixture - The accordion fixture.
 * @returns {HTMLDetailsElement[]} The `details` elements.
 */
function disclosures(fixture: ComponentFixture<HomeFaqAccordion>): HTMLDetailsElement[] {
  return Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLDetailsElement>('details'),
  );
}

/**
 * Function answerText
 *
 * @description
 * Reads the answer of a disclosure, with its whitespace collapsed.
 *
 * @param {HTMLDetailsElement} disclosure - The disclosure of a question.
 * @returns {string} The answer text.
 */
function answerText(disclosure: HTMLDetailsElement): string {
  return (disclosure.querySelector(':scope > div')?.textContent ?? '').trim().replace(/\s+/gu, ' ');
}

describe('HomeFaqAccordion', () => {
  beforeAll(() => {
    registerLocaleData(localeFr);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('puts each question in the h3 of a summary, in disclosures that share one name', async () => {
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();
    const items: HTMLDetailsElement[] = disclosures(fixture);

    expect(
      items.map((item: HTMLDetailsElement) =>
        item.querySelector(':scope > summary > h3')?.textContent.trim(),
      ),
    ).toEqual([
      'Is the Free plan really free?',
      'How are members counted?',
      'Can I import my existing projects?',
      'What happens if we reach a limit?',
      'Monthly or yearly, what’s the difference?',
      'Can I stop whenever I want?',
    ]);
    expect(items).toHaveLength(HOME_FAQ_ENTRIES.length);
    for (const item of items) {
      expect(item.getAttribute('name')).toBe('home-faq');
      expect(item.querySelector('summary ng-icon')?.getAttribute('aria-hidden')).toBe('true');
      expect(item.querySelector('summary ng-icon')?.className).toContain('group-open:rotate-45');
    }
  });

  it('opens the first answer and keeps the others in the page, closed', async () => {
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();

    expect(disclosures(fixture).map((item: HTMLDetailsElement) => item.open)).toEqual([
      true,
      false,
      false,
      false,
      false,
      false,
    ]);
  });

  it('answers from the plan catalog and within what the contracts promise', async () => {
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();
    const answers: string[] = disclosures(fixture).map(answerText);

    expect(answers).toEqual([
      'Yes, with no time limit and no credit card, up to 10 members and 5 GB of storage. All views and documents are included.',
      'Each active member takes a seat. Guests, limited to the lists you share with them, don’t count. On Pro, seats are added on demand and billed pro rata.',
      'Yes: a Trello export (JSON), a Jira export (CSV, all fields, English headers) or any CSV file with a header row and a task name column, up to 5,000 tasks per import. Cadenway matches the statuses and people it recognizes, and any other status becomes To do; comments and checklists come along from Trello, comments from Jira.',
      'Owners and administrators get an alert at 80%, and the gauges in Organization › Quotas also flag the 90% mark. At 100%, only the action concerned is refused, such as adding an attachment: nothing is deleted.',
      'Yearly billing comes to €5 per member per month instead of €6, that is two months free. You choose when you pay.',
      'Yes, with no commitment. The return to Free, possible once your organization fits within its limits, takes effect at renewal, and your tasks remain exportable as CSV.',
    ]);
  });

  it('formats the Pro prices for the locale of the build', async () => {
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn('fr');
    const answer: string = answerText(disclosures(fixture)[4]);

    expect(answer).toContain('5 € per member per month instead of 6 €');
  });
});
