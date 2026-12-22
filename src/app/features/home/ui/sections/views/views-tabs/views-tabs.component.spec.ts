import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { HomeViewsTabs } from './views-tabs.component';

describe('HomeViewsTabs', () => {
  let fixture: ComponentFixture<HomeViewsTabs>;
  let host: HTMLElement;

  /**
   * Function tabs
   *
   * @description
   * Lists the tabs, in order.
   *
   * @returns {HTMLButtonElement[]} The tab buttons.
   */
  function tabs(): HTMLButtonElement[] {
    return Array.from(host.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  }

  /**
   * Function reference
   *
   * @description
   * Names the element another one points to.
   *
   * @param {HTMLElement} element - Element that holds the reference.
   * @param {string} attribute - Attribute with the id.
   * @returns {string} The text of the referenced element.
   */
  function reference(element: HTMLElement, attribute: string): string {
    return (
      host.querySelector(`#${element.getAttribute(attribute) ?? ''}`)?.textContent.trim() ?? ''
    );
  }

  /**
   * Function press
   *
   * @description
   * Presses a key on the focused tab, or on the selected one, and settles.
   *
   * @param {string} key - Name of the key.
   * @param {KeyboardEventInit} init - Modifier keys held.
   * @returns {Promise<boolean>} Whether the tabs handled the key.
   */
  async function press(key: string, init: KeyboardEventInit = {}): Promise<boolean> {
    const event: KeyboardEvent = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...init,
    });
    tabs()
      .find((tab: HTMLButtonElement) => tab.tabIndex === 0)
      ?.dispatchEvent(event);
    await fixture.whenStable();
    return event.defaultPrevented;
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(HomeViewsTabs);
    fixture.componentRef.setInput('panelId', 'panel');
    fixture.componentRef.setInput('selected', 'board');
    host = fixture.nativeElement as HTMLElement;
    document.body.appendChild(host);
    await fixture.whenStable();
  });

  afterEach(() => {
    host.remove();
    TestBed.resetTestingModule();
  });

  it('names one tab per role and describes how the role uses its view', () => {
    expect(host.querySelector('[role="tablist"]')?.getAttribute('aria-label')).toBe(
      'Views by role',
    );
    expect(tabs().map((tab: HTMLButtonElement) => reference(tab, 'aria-labelledby'))).toEqual([
      'Development',
      'Product',
      'Team lead',
    ]);
    expect(tabs().map((tab: HTMLButtonElement) => reference(tab, 'aria-describedby'))).toEqual([
      'Works on the board, with one column per status, a work-in-progress limit and the pull requests linked to each task.',
      'Plans on the Gantt: bars are dragged to reschedule, and dependencies show what has to wait.',
      'Follows the dashboard: tasks completed per week, late and blocked work, and each person’s workload.',
    ]);
    expect(
      tabs().every((tab: HTMLButtonElement) => tab.getAttribute('aria-controls') === 'panel'),
    ).toBe(true);
  });

  it('selects the clicked tab, the only one in the tab order', async () => {
    tabs()[2].click();
    await fixture.whenStable();

    expect(fixture.componentInstance.selected()).toBe('dashboard');
    expect(
      tabs().map((tab: HTMLButtonElement) => [tab.getAttribute('aria-selected'), tab.tabIndex]),
    ).toEqual([
      ['false', -1],
      ['false', -1],
      ['true', 0],
    ]);
  });

  it('follows the arrow keys, Home and End, wraps around and moves the focus', async () => {
    tabs()[0].focus();

    for (const [key, view, index] of [
      ['ArrowRight', 'gantt', 1],
      ['ArrowDown', 'dashboard', 2],
      ['ArrowRight', 'board', 0],
      ['ArrowLeft', 'dashboard', 2],
      ['ArrowUp', 'gantt', 1],
      ['Home', 'board', 0],
      ['End', 'dashboard', 2],
    ] as const) {
      expect(await press(key)).toBe(true);
      expect(fixture.componentInstance.selected()).toBe(view);
      expect(document.activeElement).toBe(tabs()[index]);
    }
  });

  it('leaves the other keys and the browser’s shortcuts alone', async () => {
    tabs()[0].focus();

    expect(await press('a')).toBe(false);
    expect(await press('ArrowLeft', { altKey: true })).toBe(false);
    expect(await press('ArrowRight', { metaKey: true })).toBe(false);
    expect(fixture.componentInstance.selected()).toBe('board');
  });

  it('selects the tab of a replayed key, whose default action can no longer be prevented', async () => {
    const event: KeyboardEvent = new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true });
    Object.defineProperties(event, {
      eventPhase: { value: 101 },
      preventDefault: {
        value: (): void => {
          throw new Error('`preventDefault` called during event replay.');
        },
      },
    });

    tabs()[0].dispatchEvent(event);
    await fixture.whenStable();

    expect(fixture.componentInstance.selected()).toBe('gantt');
  });

  it('keeps the focus where the visitor has moved it before a replayed key', async () => {
    const elsewhere: HTMLButtonElement = document.createElement('button');
    document.body.appendChild(elsewhere);
    elsewhere.focus();

    await press('ArrowRight');

    expect(fixture.componentInstance.selected()).toBe('gantt');
    expect(document.activeElement).toBe(elsewhere);
    elsewhere.remove();
  });
});
