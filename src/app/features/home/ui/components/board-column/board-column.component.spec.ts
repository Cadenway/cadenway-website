import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { HomeBoardColumn } from './board-column.component';

/**
 * Function columnWith
 *
 * @description
 * Renders a column.
 *
 * @param {Readonly<Record<string, unknown>>} inputs - Inputs of the column.
 * @returns {Promise<HTMLElement>} Its host element.
 */
async function columnWith(inputs: Readonly<Record<string, unknown>>): Promise<HTMLElement> {
  const fixture: ComponentFixture<HomeBoardColumn> = TestBed.createComponent(HomeBoardColumn);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('HomeBoardColumn', () => {
  it('names its status and counts its tasks', async () => {
    const column: HTMLElement = await columnWith({ status: 'review', count: 9 });

    expect(column.textContent).toContain('In review');
    expect(column.textContent).toContain('9');
    expect(column.textContent).not.toContain('exceeded');
  });

  it('warns when it holds more tasks than its limit', async () => {
    const column: HTMLElement = await columnWith({ status: 'progress', count: 3, limit: 2 });

    expect(column.textContent).toContain('3/2');
    expect(column.textContent).toContain('Limit of 2 exceeded');
  });

  it('stays quiet while the limit holds', async () => {
    const column: HTMLElement = await columnWith({ status: 'progress', count: 2, limit: 2 });

    expect(column.textContent).toContain('2/2');
    expect(column.textContent).not.toContain('exceeded');
  });

  it('keeps its name and its count when closed', async () => {
    const column: HTMLElement = await columnWith({ status: 'backlog', count: 0, closed: true });

    expect(column.textContent).toContain('Backlog');
    expect(column.textContent).toContain('0');
    expect(column.textContent).not.toContain('Add a task');
  });
});
