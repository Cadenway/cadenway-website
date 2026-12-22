import { LOCALE_ID } from '@angular/core';
import {
  DeferBlockState,
  TestBed,
  type ComponentFixture,
  type DeferBlockFixture,
} from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';

import { HomeNews } from './news.component';

/**
 * Function newsIn
 *
 * @description
 * Renders the section for a locale with its deferred block complete.
 *
 * @param {string} localeId - Locale id of the build.
 * @returns {Promise<HTMLElement>} The section's host element.
 */
async function newsIn(localeId: string = 'en-US'): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [{ provide: LOCALE_ID, useValue: localeId }],
  });
  const fixture: ComponentFixture<HomeNews> = TestBed.createComponent(HomeNews);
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

describe('HomeNews', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('is the news anchor, labelled by its heading', async () => {
    const news: HTMLElement = await newsIn();
    const section: HTMLElement | null = news.querySelector('section');
    const heading: HTMLElement | null = news.querySelector('h2');

    expect(section?.id).toBe('news');
    expect(section?.getAttribute('aria-labelledby')).toBe(heading?.id);
    expect(textOf(heading)).toBe('What’s new');
  });

  it('dates the changes that shipped and announces the one that has not', async () => {
    const news: HTMLElement = await newsIn();

    expect(
      Array.from(news.querySelectorAll('li'), (item) => [
        textOf(item.querySelector('h3')),
        textOf(item.querySelector('p:last-child')),
        item.querySelector('time')?.getAttribute('datetime') ?? null,
      ]),
    ).toEqual([
      ['Time in each status', 'December 2026', '2026-12'],
      ['Dependencies in the Gantt', 'December 2026', '2026-12'],
      ['Trello, Jira and CSV import', 'December 2026', '2026-12'],
      ['The Linux app leaves beta', 'Soon', null],
    ]);
  });

  it('writes the months in the language of the page', async () => {
    const news: HTMLElement = await newsIn('de');

    expect(textOf(news.querySelector('time'))).toBe('Dezember 2026');
  });
});
