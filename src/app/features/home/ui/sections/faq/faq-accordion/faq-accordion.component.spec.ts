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
 * Function items
 *
 * @description
 * Lists the accordion items, one per question, in page order.
 *
 * @param {ComponentFixture<HomeFaqAccordion>} fixture - The accordion fixture.
 * @returns {HTMLElement[]} The `cw-accordion-item` elements.
 */
function items(fixture: ComponentFixture<HomeFaqAccordion>): HTMLElement[] {
  return Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('cw-accordion-item'),
  );
}

/**
 * Function trigger
 *
 * @description
 * Returns the question button of an item.
 *
 * @param {HTMLElement} item - The item of a question.
 * @returns {HTMLButtonElement} The trigger.
 */
function trigger(item: HTMLElement): HTMLButtonElement {
  const button: HTMLButtonElement | null = item.querySelector('h3 > button');
  if (button === null) throw new Error(`No trigger in ${item.id}.`);
  return button;
}

/**
 * Function answerText
 *
 * @description
 * Reads the answer of an item, with its whitespace collapsed.
 *
 * @param {HTMLElement} item - The item of a question.
 * @returns {string} The answer text.
 */
function answerText(item: HTMLElement): string {
  return (item.querySelector('[id^="home-faq-answer-"]')?.textContent ?? '')
    .trim()
    .replace(/\s+/gu, ' ');
}

describe('HomeFaqAccordion', () => {
  beforeAll(() => {
    registerLocaleData(localeFr);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('puts each question in a trigger button inside an h3 of the accordion brick', async () => {
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();
    const questions: HTMLElement[] = items(fixture);

    expect(questions.map((item: HTMLElement) => trigger(item).textContent.trim())).toEqual([
      'Is the Free plan really free?',
      'How are members counted?',
      'Can I import my existing projects?',
      'What happens if we reach a limit?',
      'Monthly or yearly, what’s the difference?',
      'Can I stop whenever I want?',
    ]);
    expect(questions).toHaveLength(HOME_FAQ_ENTRIES.length);
    questions.forEach((item: HTMLElement, index: number) => {
      const entry: string = HOME_FAQ_ENTRIES[index] ?? '';
      expect(item.id).toBe(`home-faq-${entry}`);
      expect(item.querySelector(`#home-faq-question-${entry}`)?.closest('button')).toBe(
        trigger(item),
      );
      expect(item.querySelector(`#home-faq-answer-${entry}`)?.closest('[role="region"]')).not.toBe(
        null,
      );
    });
  });

  it('opens the first answer and keeps the others in the page, closed and inert', async () => {
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();
    const questions: HTMLElement[] = items(fixture);

    expect(
      questions.map((item: HTMLElement) => trigger(item).getAttribute('aria-expanded')),
    ).toEqual(['true', 'false', 'false', 'false', 'false', 'false']);
    expect(
      questions.map((item: HTMLElement) =>
        item.querySelector('cw-accordion-content')?.hasAttribute('inert'),
      ),
    ).toEqual([false, true, true, true, true, true]);
    for (const item of questions) expect(answerText(item)).not.toBe('');
  });

  it('opens one answer at a time and closes it on a second click', async () => {
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();
    const questions: HTMLElement[] = items(fixture);
    const first: HTMLElement = questions[0] ?? document.body;
    const third: HTMLElement = questions[2] ?? document.body;

    trigger(third).click();
    await fixture.whenStable();
    expect(trigger(third).getAttribute('aria-expanded')).toBe('true');
    expect(trigger(first).getAttribute('aria-expanded')).toBe('false');

    trigger(third).click();
    await fixture.whenStable();
    expect(
      items(fixture).every(
        (item: HTMLElement) => trigger(item).getAttribute('aria-expanded') === 'false',
      ),
    ).toBe(true);
  });

  it('answers from the plan catalog and within what the contracts promise', async () => {
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();
    const answers: string[] = items(fixture).map(answerText);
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
    const answer: string = answerText(items(fixture)[4] ?? document.body);

    expect(answer).toContain('5 € per member per month instead of 6 €');
  });
});
