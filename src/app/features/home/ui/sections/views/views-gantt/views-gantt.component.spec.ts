import { LOCALE_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SAMPLE_TASKS } from '../../../../constants/sample-workspace/sample-workspace.constants';
import { HomeViewsGantt } from './views-gantt.component';

/**
 * Function ganttText
 *
 * @description
 * Renders the drawing for a locale and reads its text, one space between two elements.
 *
 * @param {string} localeId - Locale id of the build.
 * @returns {Promise<string>} The visible text.
 */
async function ganttText(localeId: string): Promise<string> {
  TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: localeId }] });
  const fixture: ComponentFixture<HomeViewsGantt> = TestBed.createComponent(HomeViewsGantt);
  await fixture.whenStable();
  const walker: TreeWalker = document.createTreeWalker(
    fixture.nativeElement as HTMLElement,
    NodeFilter.SHOW_TEXT,
  );
  const texts: string[] = [];
  while (walker.nextNode()) {
    texts.push(walker.currentNode.textContent ?? '');
  }
  return texts.join(' ').replace(/\s+/g, ' ');
}

describe('HomeViewsGantt', () => {
  it('shows five weeks around the sprint on a scale of days', async () => {
    const text: string = await ganttText('en-US');

    expect(text).toContain('Oct 26 – Nov 29, 2026');
    expect(text).toContain('October 2026 November 2026 M 26 T 27 W 28 T 29 F 30 S 31 S 1 M 2');
  });

  it('groups the tasks by status, with the duration their dates give', async () => {
    const text: string = await ganttText('en-US');

    expect(text).toContain('Triage 5');
    expect(text).toContain('In progress 18');
    expect(text).toContain(`${SAMPLE_TASKS[482].title} CAD-482 7 d`);
    expect(text).toContain(`${SAMPLE_TASKS[479].title} CAD-479 4 d`);
    expect(text).toContain('Alert at 80% of the storage quota CAD-519 2 d');
  });

  it('writes the dates the way the language of the page does', async () => {
    const text: string = await ganttText('fr');

    expect(text).toContain('26 oct. – 29 nov. 2026');
    expect(text).toContain('L 26 M 27 M 28 J 29 V 30 S 31 D 1');
  });
});
