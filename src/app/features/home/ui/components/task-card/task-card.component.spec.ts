import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import {
  SAMPLE_TASKS,
  type SampleTask,
} from '../../../constants/sample-workspace/sample-workspace.constants';
import { HomeTaskCard } from './task-card.component';

/**
 * Function cardOf
 *
 * @description
 * Renders a card.
 *
 * @param {SampleTask} task - Task of the sample workspace.
 * @returns {Promise<HTMLElement>} Its host element.
 */
async function cardOf(task: SampleTask): Promise<HTMLElement> {
  const fixture: ComponentFixture<HomeTaskCard> = TestBed.createComponent(HomeTaskCard);
  fixture.componentRef.setInput('task', task);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('HomeTaskCard', () => {
  it('shows the task as the application does', async () => {
    const card: HTMLElement = await cardOf(SAMPLE_TASKS[482]);

    expect(card.textContent).toContain('CAD-482');
    expect(card.textContent).toContain('Redesign the SSO sign-in screen');
    expect(card.textContent).toContain('High');
    expect(card.textContent).toContain('Nov 12');
    expect(card.textContent).toContain('1/3');
    expect(card.textContent).toContain('#214');
    expect(card.querySelectorAll('cw-avatar')).toHaveLength(2);
  });

  it.each([
    ['late', SAMPLE_TASKS[500], 'Nov 3'],
    ['today', SAMPLE_TASKS[479], 'Today'],
  ])('marks a task that is due %s', async (state, task, label) => {
    const card: HTMLElement = await cardOf(task);

    expect(card.querySelector('[data-due]')?.getAttribute('data-due')).toBe(state);
    expect(card.querySelector('[data-due]')?.textContent.trim()).toBe(label);
  });

  it('leaves a task that is due later unmarked', async () => {
    expect((await cardOf(SAMPLE_TASKS[482])).querySelector('[data-due]')).toBeNull();
  });
});
