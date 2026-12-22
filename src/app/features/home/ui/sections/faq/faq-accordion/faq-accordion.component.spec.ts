import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { Router } from '@angular/router';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { UnfoldedParts } from '../../../../state/unfolded-parts/unfolded-parts.service';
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
 * Function settled
 *
 * @description
 * Waits past two readings of the scroll position, after which the accordion has closed the answers
 * it closes once the page settles, then for the fixture to be stable.
 *
 * @param {ComponentFixture<HomeFaqAccordion>} fixture - The accordion fixture.
 * @returns {Promise<void>} Resolves once settled.
 */
async function settled(fixture: ComponentFixture<HomeFaqAccordion>): Promise<void> {
  await new Promise<void>((resolve) => setTimeout(resolve, 400));
  await fixture.whenStable();
}

/**
 * Function openIndexes
 *
 * @description
 * Positions of the open questions, in page order.
 *
 * @param {ComponentFixture<HomeFaqAccordion>} fixture - The accordion fixture.
 * @returns {number[]} The index of each open question.
 */
function openIndexes(fixture: ComponentFixture<HomeFaqAccordion>): number[] {
  return items(fixture).flatMap((item: HTMLElement, index: number) =>
    trigger(item).getAttribute('aria-expanded') === 'true' ? [index] : [],
  );
}

/**
 * Function allBut
 *
 * @description
 * Positions of every question except the given ones.
 *
 * @param {number[]} closed - Index of each closed question.
 * @returns {number[]} The other indexes, in page order.
 */
function allBut(...closed: number[]): number[] {
  return Array.from(HOME_FAQ_ENTRIES.keys()).filter((index: number) => !closed.includes(index));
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
    vi.restoreAllMocks();
    window.location.hash = '';
  });

  it('puts each question in a trigger button inside an h3 of the accordion brick', async () => {
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();
    const questions: HTMLElement[] = items(fixture);

    expect(questions.map((item: HTMLElement) => trigger(item).textContent.trim())).toEqual([
      'Is the Free plan really free?',
      'How are members counted?',
      'Can I import my existing projects?',
      'What happens if we reach a limit?',
      'Is there a desktop app?',
      'Monthly or yearly, what’s the difference?',
      'How do we get our data back if we leave?',
      'How long does it take to move to Cadenway?',
      'Where is our data hosted?',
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

  it('keeps every answer open and readable while all of them reach the viewport', async () => {
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();
    await settled(fixture);
    const questions: HTMLElement[] = items(fixture);

    expect(openIndexes(fixture)).toEqual(allBut());
    for (const item of questions) {
      expect(item.querySelector('cw-accordion-content')?.hasAttribute('inert')).toBe(false);
      expect(answerText(item)).not.toBe('');
    }
  });

  it('closes the answers below the viewport, except the first and the one the address names', async () => {
    window.location.hash = '#home-faq-answer-cancel';
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, window.innerHeight, 100, 100),
    );
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();
    await settled(fixture);

    expect(openIndexes(fixture)).toEqual([0, 9]);
    const closed: Element | null | undefined =
      items(fixture)[1]?.querySelector('cw-accordion-content');
    expect(closed?.getAttribute('data-state')).toBe('closed');
    expect(
      closed?.getAttribute('hidden') === 'until-found' || closed?.hasAttribute('inert') === true,
      'a closed answer is searchable until found, or inert where the browser cannot search it',
    ).toBe(true);
  });

  it.each([
    { hash: '', open: [0] },
    { hash: '#home-faq-cancel', open: [0, 9] },
  ])(
    'starts with the first answer and the one the address names after another page ("$hash")',
    async ({ hash, open }: { hash: string; open: number[] }) => {
      window.location.hash = hash;
      TestBed.configureTestingModule({
        providers: [
          {
            provide: Router,
            useValue: { lastSuccessfulNavigation: signal({ previousNavigation: {} }) },
          },
        ],
      });
      const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();
      expect(openIndexes(fixture)).toEqual(open);

      await settled(fixture);
      expect(openIndexes(fixture)).toEqual(open);
    },
  );

  it('opens again the answers a visitor who comes back had left open', async () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: Router,
          useValue: { lastSuccessfulNavigation: signal({ previousNavigation: {} }) },
        },
      ],
    });
    const first: ComponentFixture<HomeFaqAccordion> = await accordionIn();
    trigger(items(first)[4] ?? document.body).click();
    await first.whenStable();
    first.destroy();

    const second: ComponentFixture<HomeFaqAccordion> = TestBed.createComponent(HomeFaqAccordion);
    await settled(second);

    expect(openIndexes(second)).toEqual([4]);
  });

  it.each([
    { trigger: 'popstate', open: [] },
    { trigger: 'imperative', open: [9] },
  ])(
    'leaves the question of the address closed on a step back, not after a link ($trigger)',
    async ({ trigger: cause, open }: { trigger: string; open: number[] }) => {
      window.location.hash = '#home-faq-cancel';
      TestBed.configureTestingModule({
        providers: [
          {
            provide: Router,
            useValue: {
              lastSuccessfulNavigation: signal({ previousNavigation: {}, trigger: cause }),
            },
          },
        ],
      });
      TestBed.inject(UnfoldedParts).answers.set([]);

      const fixture: ComponentFixture<HomeFaqAccordion> = TestBed.createComponent(HomeFaqAccordion);
      await settled(fixture);

      expect(openIndexes(fixture)).toEqual(open);
    },
  );

  it('forgets the answers of a prerendered page left before they were closed', async () => {
    const early: ComponentFixture<HomeFaqAccordion> = await accordionIn();
    expect(openIndexes(early)).toEqual(allBut());
    early.destroy();
    expect(TestBed.inject(UnfoldedParts).answers()).toBeNull();

    const late: ComponentFixture<HomeFaqAccordion> = TestBed.createComponent(HomeFaqAccordion);
    await settled(late);
    late.destroy();
    expect(TestBed.inject(UnfoldedParts).answers()).toHaveLength(HOME_FAQ_ENTRIES.length);
  });

  it('opens one answer at a time and closes it on a second click', async () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, window.innerHeight, 100, 100),
    );
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();
    await settled(fixture);
    const third: HTMLElement = items(fixture)[2] ?? document.body;

    trigger(third).click();
    await fixture.whenStable();
    expect(openIndexes(fixture)).toEqual([2]);

    trigger(third).click();
    await fixture.whenStable();
    expect(openIndexes(fixture)).toEqual([]);
  });

  it('closes only the clicked answer while several are open, then opens one alone', async () => {
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();
    const third: HTMLElement = items(fixture)[2] ?? document.body;

    trigger(third).click();
    await fixture.whenStable();
    expect(openIndexes(fixture)).toEqual(allBut(2));

    trigger(third).click();
    await fixture.whenStable();
    expect(openIndexes(fixture)).toEqual([2]);
  });

  it('opens an answer the browser search reveals and leaves the open one open', async () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, window.innerHeight, 100, 100),
    );
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();
    await settled(fixture);
    const limits: Element | null | undefined =
      items(fixture)[3]?.querySelector('cw-accordion-content');

    limits?.dispatchEvent(new Event('beforematch', { bubbles: true }));
    await fixture.whenStable();

    expect(openIndexes(fixture)).toEqual([0, 3]);

    await settled(fixture);
    expect(openIndexes(fixture)).toEqual([0, 3]);
  });

  it.each([
    { clicks: [1], open: allBut(1) },
    { clicks: [1, 1], open: [1] },
    { clicks: [1, 1, 1], open: [] },
    { clicks: [2, 4], open: allBut(2, 4) },
  ])(
    'applies clicks made in a row before the view updates, each on the previous result ($clicks)',
    async ({ clicks, open }: { clicks: number[]; open: number[] }) => {
      const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();
      const all: HTMLElement[] = items(fixture);

      for (const index of clicks) trigger(all[index]).click();
      await fixture.whenStable();

      expect(openIndexes(fixture)).toEqual(open);
      await settled(fixture);
      expect(openIndexes(fixture)).toEqual(open);
    },
  );

  it('answers from the plan catalog and within what the contracts promise', async () => {
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn();
    const answers: string[] = items(fixture).map(answerText);
    expect(answers).toEqual([
      'Yes, with no time limit and no credit card, up to 10 members and 5 GB of storage. All views and documents are included.',
      'Each active member takes a seat. Guests, limited to the lists you share with them, don’t count. On Team, seats are added on demand and billed pro rata.',
      'Yes: Trello (JSON), Jira (CSV) or any CSV file, up to 5,000 tasks per import. Unknown statuses become To do.',
      'An alert warns the owners and administrators at 80%. At 100%, only the action concerned is refused: nothing is deleted.',
      'Yes, for macOS and Windows, and in beta for Linux. Same account and same data as the web version.',
      'Yearly billing comes to €5 per member per month instead of €6, that is two months free. You choose when you pay. Prices exclude tax.',
      'Every list exports to CSV, with the filters of the view.',
      'The import is done in one go. Then allow about three weeks, at your own pace.',
      'On the infrastructure of OVHcloud, a French hosting provider.',
      'Yes, with no commitment. The return to Free, possible once your organization fits within its limits, takes effect at renewal, and your tasks remain exportable as CSV.',
    ]);
  });

  it('formats the Team prices for the locale of the build', async () => {
    const fixture: ComponentFixture<HomeFaqAccordion> = await accordionIn('fr');
    const answer: string = answerText(items(fixture)[5] ?? document.body);

    expect(answer).toContain('5 € per member per month instead of 6 €');
  });
});
