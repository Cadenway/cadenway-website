import {
  type ComponentFixture,
  DeferBlockBehavior,
  type DeferBlockFixture,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';

import { HomeViews } from './views.component';

/**
 * Interface RenderedViews
 *
 * @description
 * The rendered section: its host element and its fixture.
 */
interface RenderedViews {
  // #region Properties
  /**
   * Property host
   *
   * @description
   * Host element of the section, attached to the document.
   *
   * @type {HTMLElement}
   * @readonly
   */
  readonly host: HTMLElement;

  /**
   * Property fixture
   *
   * @description
   * Fixture that settles the section after an interaction.
   *
   * @type {ComponentFixture<HomeViews>}
   * @readonly
   */
  readonly fixture: ComponentFixture<HomeViews>;
  // #endregion
}

/**
 * Function renderViews
 *
 * @description
 * Renders the section, attached to the document so focus can move, with every `@defer` block
 * complete, as the prerendered page shows it.
 *
 * @returns {Promise<RenderedViews>} The section's host element and its fixture.
 */
async function renderViews(): Promise<RenderedViews> {
  TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual });
  const fixture: ComponentFixture<HomeViews> = TestBed.createComponent(HomeViews);
  document.body.appendChild(fixture.nativeElement as HTMLElement);
  const blocks: DeferBlockFixture[] = await fixture.getDeferBlocks();
  for (const block of blocks) await block.render(DeferBlockState.Complete);
  await fixture.whenStable();
  return { host: fixture.nativeElement as HTMLElement, fixture };
}

/**
 * Function tabs
 *
 * @description
 * Lists the tabs of the view switcher, in order.
 *
 * @param {HTMLElement} host - The section's host element.
 * @returns {HTMLButtonElement[]} The tab buttons.
 */
function tabs(host: HTMLElement): HTMLButtonElement[] {
  return Array.from(host.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
}

/**
 * Function panel
 *
 * @description
 * Finds the tab panel.
 *
 * @param {HTMLElement} host - The section's host element.
 * @returns {HTMLElement} The panel.
 */
function panel(host: HTMLElement): HTMLElement {
  const element: HTMLElement | null = host.querySelector('[role="tabpanel"]');
  if (element === null) throw new Error('The section has no tab panel.');
  return element;
}

describe('HomeViews', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    TestBed.resetTestingModule();
  });

  it('renders the views section with its heading, lede and note', async () => {
    const { host }: RenderedViews = await renderViews();
    const section: HTMLElement | null = host.querySelector('section#views');

    expect(section?.getAttribute('aria-labelledby')).toBe('home-views-heading');
    expect(host.querySelector('h2')?.textContent.trim()).toBe(
      'Everyone works in their own view, on the same tasks.',
    );
    expect(host.textContent).toContain('A task exists only once');
    expect(host.textContent).toContain(
      'Also in every space: a public request form, the activity feed and the timesheet.',
    );
  });

  it('lists six tabs with the list selected and the only Tab stop', async () => {
    const { host }: RenderedViews = await renderViews();
    const list: Element | null = host.querySelector('[role="tablist"]');

    expect(list?.getAttribute('aria-label')).toBe('Views of the list');
    expect(tabs(host).map((tab: HTMLButtonElement) => tab.textContent.trim())).toEqual([
      'List',
      'Board',
      'Calendar',
      'Gantt',
      'Workload',
      'Sheet',
    ]);
    expect(tabs(host).map((tab: HTMLButtonElement) => tab.getAttribute('aria-selected'))).toEqual([
      'true',
      'false',
      'false',
      'false',
      'false',
      'false',
    ]);
    expect(tabs(host).map((tab: HTMLButtonElement) => tab.getAttribute('tabindex'))).toEqual([
      '0',
      '-1',
      '-1',
      '-1',
      '-1',
      '-1',
    ]);
    expect(panel(host).getAttribute('aria-labelledby')).toBe('home-views-tab-list');
  });

  it('shows the open tasks grouped In progress, In review, then To do', async () => {
    const { host }: RenderedViews = await renderViews();
    const text: string = panel(host).textContent;

    expect(text.indexOf('In progress')).toBeLessThan(text.indexOf('In review'));
    expect(text.indexOf('In review')).toBeLessThan(text.indexOf('To do'));
    expect(text).toContain('CAD-482');
    expect(text).toContain('Redesign the SSO sign-in screen');
    expect(text).not.toContain('CAD-471');
  });

  it('switches the panel to the clicked tab', async () => {
    const { host, fixture }: RenderedViews = await renderViews();

    tabs(host)[1]?.click();
    await fixture.whenStable();

    expect(tabs(host)[1]?.getAttribute('aria-selected')).toBe('true');
    expect(tabs(host)[1]?.getAttribute('tabindex')).toBe('0');
    expect(tabs(host)[0]?.getAttribute('aria-selected')).toBe('false');
    expect(tabs(host)[0]?.getAttribute('tabindex')).toBe('-1');
    expect(panel(host).getAttribute('aria-labelledby')).toBe('home-views-tab-board');
    expect(panel(host).textContent).toContain('Done');
    expect(panel(host).textContent).toContain('CAD-471');
  });

  it('moves the selection and the focus with the arrow keys, wrapping at both ends', async () => {
    const { host, fixture }: RenderedViews = await renderViews();
    const press: (key: string) => Promise<void> = async (key: string): Promise<void> => {
      (document.activeElement as HTMLElement).dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      );
      await fixture.whenStable();
    };
    tabs(host)[0]?.focus();

    await press('ArrowLeft');
    expect(document.activeElement).toBe(tabs(host)[5]);
    expect(tabs(host)[5]?.getAttribute('aria-selected')).toBe('true');

    await press('ArrowRight');
    expect(document.activeElement).toBe(tabs(host)[0]);
    expect(tabs(host)[0]?.getAttribute('aria-selected')).toBe('true');

    await press('ArrowRight');
    expect(document.activeElement).toBe(tabs(host)[1]);
    expect(panel(host).getAttribute('aria-labelledby')).toBe('home-views-tab-board');
  });

  it('leaves other keys to the browser', async () => {
    const { host, fixture }: RenderedViews = await renderViews();
    const event: KeyboardEvent = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      bubbles: true,
      cancelable: true,
    });

    tabs(host)[0]?.dispatchEvent(event);
    await fixture.whenStable();

    expect(event.defaultPrevented).toBe(false);
    expect(tabs(host)[0]?.getAttribute('aria-selected')).toBe('true');
  });

  it('draws six weeks in the calendar, October 26 to December 6, today the 10th', async () => {
    const { host, fixture }: RenderedViews = await renderViews();

    tabs(host)[2]?.click();
    await fixture.whenStable();

    const numbers: string[] = Array.from(
      panel(host).querySelectorAll('.rounded-full.tabular-nums'),
    ).map((cell: Element) => cell.textContent.trim());
    expect(numbers).toHaveLength(42);
    expect(numbers[0]).toBe('26');
    expect(numbers[6]).toBe('1');
    expect(numbers[35]).toBe('30');
    expect(numbers[41]).toBe('6');
    expect(panel(host).querySelector('.bg-primary')?.textContent.trim()).toBe('10');
    expect(panel(host).textContent).toContain('Sprint 14 demo');
  });

  it('marks the Gantt milestone and the overloaded days of the workload', async () => {
    const { host, fixture }: RenderedViews = await renderViews();

    tabs(host)[3]?.click();
    await fixture.whenStable();
    expect(panel(host).textContent).toContain('Feature freeze');

    tabs(host)[4]?.click();
    await fixture.whenStable();
    const over: string[] = Array.from(panel(host).querySelectorAll('small.text-grenat-text')).map(
      (cell: Element) => cell.textContent.replace(/\s+/gu, ' ').trim(),
    );
    expect(over).toEqual(['Camille Martin, Thu 12: 9 h', 'Hugo Dubois, Wed 11: 10 h']);
    expect(panel(host).textContent).toContain('35 h');
  });

  it('exposes the sheet as a table with its column headers and one row per task', async () => {
    const { host, fixture }: RenderedViews = await renderViews();

    tabs(host)[5]?.click();
    await fixture.whenStable();

    const table: Element | null = panel(host).querySelector('[role="table"]');
    expect(table?.getAttribute('aria-label')).toBe('Sprint 14 as a sheet');
    expect(
      Array.from(table?.querySelectorAll('[role="columnheader"]') ?? []).map((cell: Element) =>
        cell.textContent.trim(),
      ),
    ).toEqual(['Task', 'Status', 'Priority', 'Estimate', 'Due date', 'Assignee']);
    expect(table?.querySelectorAll('[role="row"]')).toHaveLength(8);
    expect(table?.textContent).toContain('Camille, Inès');
  });
});
