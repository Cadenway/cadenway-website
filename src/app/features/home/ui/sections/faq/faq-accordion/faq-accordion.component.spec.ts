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
 * Function questions
 *
 * @description
 * Lists the question buttons of the accordion, in page order.
 *
 * @param {ComponentFixture<HomeFaqAccordion>} fixture - The accordion fixture.
 * @returns {HTMLButtonElement[]} The buttons.
 */
function questions(fixture: ComponentFixture<HomeFaqAccordion>): HTMLButtonElement[] {
  return Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('h3 > button'),
  );
}

/**
 * Function answerOf
 *
 * @description
 * Finds the answer a question button controls.
 *
 * @param {ComponentFixture<HomeFaqAccordion>} fixture - The accordion fixture.
 * @param {HTMLButtonElement} button - The question button.
 * @returns {HTMLElement} The answer region.
 */
function answerOf(
  fixture: ComponentFixture<HomeFaqAccordion>,
  button: HTMLButtonElement,
): HTMLElement {
  const id: string = button.getAttribute('aria-controls') ?? '';
  const answer: HTMLElement | null = (fixture.nativeElement as HTMLElement).querySelector(`#${id}`);
  if (answer === null) throw new Error(`No answer ${id}.`);
  return answer;
}

/**
 * Function openStates
 *
 * @description
 * Reads which questions are expanded and which answers are shown, in page order.
 *
 * @param {ComponentFixture<HomeFaqAccordion>} fixture - The accordion fixture.
 * @returns {[string | null, string | null][]} `aria-expanded` and `hidden` of each question.
 */
function openStates(fixture: ComponentFixture<HomeFaqAccordion>): [string | null, string | null][] {
  return questions(fixture).map((button: HTMLButtonElement) => [
    button.getAttribute('aria-expanded'),
    answerOf(fixture, button).getAttribute('hidden'),
  ]);
}

describe('HomeFaqAccordion', () => {
  beforeAll(() => {
    registerLocaleData(localeFr);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('puts each question in an h3 button that controls a region labelled by it', async () => {
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();
    const buttons: HTMLButtonElement[] = questions(fixture);

    expect(buttons.map((button: HTMLButtonElement) => button.textContent.trim())).toEqual([
      'Is the Free plan really free?',
      'How are members counted?',
      'Can I import my existing projects?',
      'What happens if we reach a limit?',
      'Monthly or yearly, what’s the difference?',
      'Can I stop whenever I want?',
    ]);
    expect(buttons).toHaveLength(HOME_FAQ_ENTRIES.length);
    for (const button of buttons) {
      const answer: HTMLElement = answerOf(fixture, button);
      expect(button.type).toBe('button');
      expect(answer.getAttribute('role')).toBe('region');
      expect(answer.getAttribute('aria-labelledby')).toBe(button.id);
      expect(button.querySelector('ng-icon')?.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('opens the first answer and keeps the others in the page, hidden until found', async () => {
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();

    expect(openStates(fixture)).toEqual([
      ['true', null],
      ['false', 'until-found'],
      ['false', 'until-found'],
      ['false', 'until-found'],
      ['false', 'until-found'],
      ['false', 'until-found'],
    ]);
    expect(questions(fixture)[0]?.querySelector('ng-icon')?.classList).toContain('rotate-45');
    expect(questions(fixture)[1]?.querySelector('ng-icon')?.classList).not.toContain('rotate-45');
  });

  it('opens one answer at a time and closes the open one on a second click', async () => {
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();
    const buttons: HTMLButtonElement[] = questions(fixture);

    buttons[2]?.click();
    await fixture.whenStable();
    expect(
      openStates(fixture).map(([expanded]: [string | null, string | null]) => expanded),
    ).toEqual(['false', 'false', 'true', 'false', 'false', 'false']);
    expect(buttons[2]?.querySelector('ng-icon')?.classList).toContain('rotate-45');

    buttons[2]?.click();
    await fixture.whenStable();
    expect(
      openStates(fixture).every(
        ([, hidden]: [string | null, string | null]) => hidden === 'until-found',
      ),
    ).toBe(true);
    expect(
      buttons.every(
        (button: HTMLButtonElement) => button.getAttribute('aria-expanded') === 'false',
      ),
    ).toBe(true);
  });

  it('opens the question whose answer the browser reveals for find-in-page', async () => {
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();
    const buttons: HTMLButtonElement[] = questions(fixture);

    answerOf(fixture, buttons[4]).dispatchEvent(new Event('beforematch'));
    await fixture.whenStable();

    expect(buttons[4]?.getAttribute('aria-expanded')).toBe('true');
    expect(buttons[0]?.getAttribute('aria-expanded')).toBe('false');
  });

  it('answers from the plan catalog and within what the contracts promise', async () => {
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();
    const answers: string[] = questions(fixture).map((button: HTMLButtonElement) =>
      answerOf(fixture, button).textContent.trim().replace(/\s+/gu, ' '),
    );

    expect(answers).toEqual([
      'Yes, with no time limit and no credit card, up to 10 members and 5 GB of storage. All views and documents are included.',
      'Each active member takes a seat. Guests, limited to the lists you share with them, don’t count. On Pro, seats are added on demand and billed pro rata.',
      'Yes: a Trello export (JSON), a Jira export (CSV, all fields) or any CSV file with a header row, up to 5,000 tasks per import. Cadenway matches statuses and people on its own; comments and checklists come along from Trello, comments from Jira.',
      'Owners and administrators get an alert at 80%, and the gauges in Organization › Quotas also flag the 90% mark. At 100%, only the action concerned is refused, such as adding an attachment: nothing is deleted.',
      'Yearly billing comes to €5 per member per month instead of €6, that is two months free. You choose when you pay.',
      'Yes, with no commitment. The return to Free, possible once your organization fits within its limits, takes effect at renewal, and your tasks remain exportable as CSV.',
    ]);
  });

  it('formats the Pro prices for the locale of the build', async () => {
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn('fr');
    const answer: string = answerOf(fixture, questions(fixture)[4]).textContent;

    expect(answer).toContain('5\u00a0€ per member per month instead of 6\u00a0€');
  });
});
