import {
  type ComponentFixture,
  DeferBlockBehavior,
  type DeferBlockFixture,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';

import {
  LAZY_BRICK_STYLES_HREF,
  LAZY_BRICK_STYLES_SENTINEL,
  LAZY_BRICK_STYLES_VERSION,
  LazyBrickStyles,
} from '@core/browser';

import { HomeViews } from './views.component';
import { HOME_VIEWS_WORKLOAD_ROWS, type HomeViewsWorkloadItem } from './views.constants';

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
 * Function completeBlocks
 *
 * @description
 * Renders the given `@defer` blocks and the blocks nested in them, as the browser does once their
 * triggers fire: the section's frame, then the view loaded when its tab is opened.
 *
 * @param {DeferBlockFixture[]} blocks - The blocks to complete.
 * @returns {Promise<void>} Resolves once every block, nested ones included, is complete.
 */
async function completeBlocks(blocks: DeferBlockFixture[]): Promise<void> {
  for (const block of blocks) {
    await block.render(DeferBlockState.Complete);
    await completeBlocks(await block.getDeferBlocks());
  }
}

/**
 * Function settle
 *
 * @description
 * Lets the section react to an interaction, then completes the `@defer` blocks it revealed.
 *
 * @param {ComponentFixture<HomeViews>} fixture - The section's fixture.
 * @returns {Promise<void>} Resolves once the section is stable.
 */
async function settle(fixture: ComponentFixture<HomeViews>): Promise<void> {
  await fixture.whenStable();
  await completeBlocks(await fixture.getDeferBlocks());
  await fixture.whenStable();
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
  await settle(fixture);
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
 * Finds the tab panel shown, the one that is not hidden.
 *
 * @param {HTMLElement} host - The section's host element.
 * @returns {HTMLElement} The panel.
 */
function panel(host: HTMLElement): HTMLElement {
  const element: HTMLElement | null = host.querySelector('[role="tabpanel"]:not([hidden])');
  if (element === null) throw new Error('The section shows no tab panel.');
  return element;
}

/**
 * Function open
 *
 * @description
 * Clicks a tab and waits for its view, loaded on demand, to render.
 *
 * @param {RenderedViews} rendered - The rendered section.
 * @param {number} index - Position of the tab, 0 for List.
 * @returns {Promise<HTMLElement>} The panel of the view.
 */
async function open(rendered: RenderedViews, index: number): Promise<HTMLElement> {
  tabs(rendered.host)[index]?.click();
  await settle(rendered.fixture);
  return panel(rendered.host);
}

/**
 * Function brickStyles
 *
 * @description
 * Lists the links to the views bricks' stylesheet in the document's head.
 *
 * @returns {HTMLLinkElement[]} The links.
 */
function brickStyles(): HTMLLinkElement[] {
  return Array.from(
    document.head.querySelectorAll<HTMLLinkElement>(`link[href^="${LAZY_BRICK_STYLES_HREF}"]`),
  );
}

/**
 * Function failStyles
 *
 * @description
 * Fails the current request for the views bricks' stylesheet, then lets the section note the
 * failure the loader reports.
 *
 * @param {ComponentFixture<HomeViews>} fixture - The section's fixture.
 * @returns {Promise<void>} Resolves once the section is stable.
 */
async function failStyles(fixture: ComponentFixture<HomeViews>): Promise<void> {
  brickStyles()[0]?.dispatchEvent(new Event('error'));
  await new Promise<void>((done: () => void): void => {
    setTimeout(done);
  });
  await fixture.whenStable();
}

/**
 * Function viewAlert
 *
 * @description
 * Finds the error state of the view shown, if it shows one.
 *
 * @param {HTMLElement} host - The section's host element.
 * @returns {Element | null} The alert, or null.
 */
function viewAlert(host: HTMLElement): Element | null {
  return panel(host).querySelector('[role="alert"]');
}

describe('HomeViews', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    for (const link of brickStyles()) link.remove();
    document.documentElement.style.removeProperty(LAZY_BRICK_STYLES_SENTINEL);
    TestBed.resetTestingModule();
  });

  it('asks for the bricks stylesheet once, when the first heavy view opens', async () => {
    const rendered: RenderedViews = await renderViews();
    expect(brickStyles()).toHaveLength(0);

    await open(rendered, 5);
    expect(brickStyles()).toHaveLength(0);

    await open(rendered, 1);
    await open(rendered, 2);
    expect(brickStyles()).toHaveLength(1);
    expect(brickStyles()[0]?.rel).toBe('stylesheet');
  });

  it('shows the error state with a reload button when the bricks stylesheet fails', async () => {
    const rendered: RenderedViews = await renderViews();

    tabs(rendered.host)[1]?.click();
    await rendered.fixture.whenStable();
    await failStyles(rendered.fixture);

    const alert: Element | null = viewAlert(rendered.host);
    expect(alert?.textContent).toContain('This view could not load');
    expect(alert?.querySelector('button')?.textContent).toContain('Reload the page');
    expect(panel(rendered.host).querySelector('cw-kanban')).toBeNull();
  });

  it('waits on the shared loader and draws the view once a load succeeds for anyone, even after a failure', async () => {
    document.documentElement.style.setProperty(
      LAZY_BRICK_STYLES_SENTINEL,
      String(LAZY_BRICK_STYLES_VERSION),
    );
    const rendered: RenderedViews = await renderViews();
    const loader: LazyBrickStyles = TestBed.inject(LazyBrickStyles);

    tabs(rendered.host)[1]?.click();
    await rendered.fixture.whenStable();
    const shared: Promise<boolean> = loader.load();
    expect(brickStyles()).toHaveLength(1);
    brickStyles()[0]?.dispatchEvent(new Event('error'));
    await expect(shared).resolves.toBe(false);
    await rendered.fixture.whenStable();
    expect(viewAlert(rendered.host)?.textContent).toContain('This view could not load');

    const retry: Promise<boolean> = loader.load();
    expect(brickStyles()[0]?.getAttribute('href')).toBe(`${LAZY_BRICK_STYLES_HREF}?retry=1`);
    brickStyles()[0]?.dispatchEvent(new Event('load'));
    await expect(retry).resolves.toBe(true);
    await rendered.fixture.whenStable();
    expect(viewAlert(rendered.host)).toBeNull();

    await settle(rendered.fixture);
    expect(panel(rendered.host).querySelector('cw-kanban')).not.toBeNull();
  });

  it('asks for the stylesheet again when a heavy view opens after a failure', async () => {
    const rendered: RenderedViews = await renderViews();

    tabs(rendered.host)[1]?.click();
    await rendered.fixture.whenStable();
    await failStyles(rendered.fixture);
    expect(viewAlert(rendered.host)).not.toBeNull();

    tabs(rendered.host)[2]?.click();
    await rendered.fixture.whenStable();
    expect(brickStyles().map((link: HTMLLinkElement) => link.getAttribute('href'))).toEqual([
      `${LAZY_BRICK_STYLES_HREF}?retry=1`,
    ]);
    expect(viewAlert(rendered.host)).toBeNull();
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
    expect(panel(host).getAttribute('aria-labelledby')).toBe(tabs(host)[0]?.id);
  });

  it('renders the selected view only, the other panels empty and hidden', async () => {
    const { host }: RenderedViews = await renderViews();
    const panels: HTMLElement[] = Array.from(
      host.querySelectorAll<HTMLElement>('[role="tabpanel"]'),
    );

    expect(panels).toHaveLength(6);
    expect(panels.filter((element: HTMLElement) => element.hidden)).toHaveLength(5);
    expect(
      panels
        .filter((element: HTMLElement) => element.hidden)
        .map((element: HTMLElement) => element.childElementCount),
    ).toEqual([0, 0, 0, 0, 0]);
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

  it('names the priority of each listed task for assistive technology', async () => {
    const { host }: RenderedViews = await renderViews();
    const hidden: string[] = Array.from(panel(host).querySelectorAll('.sr-only')).map(
      (element: Element) => element.textContent.trim(),
    );

    expect(hidden).toContain('High');
    expect(hidden).toContain('Urgent');
  });

  it('switches the panel to the clicked tab and draws the board', async () => {
    const rendered: RenderedViews = await renderViews();
    const { host }: RenderedViews = rendered;

    const board: HTMLElement = await open(rendered, 1);

    expect(tabs(host)[1]?.getAttribute('aria-selected')).toBe('true');
    expect(tabs(host)[1]?.getAttribute('tabindex')).toBe('0');
    expect(tabs(host)[0]?.getAttribute('aria-selected')).toBe('false');
    expect(tabs(host)[0]?.getAttribute('tabindex')).toBe('-1');
    expect(board.getAttribute('aria-labelledby')).toBe(tabs(host)[1]?.id);
    expect(board.querySelector('cw-kanban')).not.toBeNull();
    expect(board.textContent).toContain('Done');
    expect(board.textContent).toContain('CAD-471');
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
    expect(panel(host).getAttribute('aria-labelledby')).toBe(tabs(host)[1]?.id);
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

  it('opens the calendar on November 2026 with the sprint demo', async () => {
    const calendar: HTMLElement = await open(await renderViews(), 2);

    expect(calendar.querySelector('cw-calendar-view')).not.toBeNull();
    expect(calendar.textContent).toContain('November 2026');
    expect(calendar.textContent).toContain('Sprint 14 demo');
    expect(calendar.querySelector('[aria-current="date"]')?.textContent).toContain('10');
  });

  it('draws the Gantt with its milestone and the workload as a grid', async () => {
    const rendered: RenderedViews = await renderViews();

    const gantt: HTMLElement = await open(rendered, 3);
    expect(gantt.querySelector('cw-timeline')).not.toBeNull();
    expect(gantt.textContent).toContain('Feature freeze');

    const workload: HTMLElement = await open(rendered, 4);
    const grid: Element | null = workload.querySelector('[role="grid"]');
    expect(grid?.getAttribute('aria-label')).toBe('Team workload, week of November 9');
    expect(grid?.textContent).toContain('Hugo Dubois');
    expect(grid?.textContent).toContain('10 h');
  });

  it('backs every workload day with tasks whose hours add up to the day', () => {
    for (const row of HOME_VIEWS_WORKLOAD_ROWS) {
      for (const cell of Object.values(row.cells)) {
        const items: readonly HomeViewsWorkloadItem[] = cell.items ?? [];
        expect(items.length).toBeGreaterThan(0);
        expect(
          items.reduce((sum: number, item: HomeViewsWorkloadItem): number => sum + item.hours, 0),
        ).toBe(cell.value);
        for (const item of items) {
          expect(item.task.assignees.map((person) => person.name)).toContain(row.label);
        }
      }
    }
  });

  it('exposes the sheet as a native table with its column headers and one row per task', async () => {
    const sheet: HTMLElement = await open(await renderViews(), 5);

    const table: HTMLTableElement | null = sheet.querySelector('table');
    expect(table?.getAttribute('aria-label')).toBe('Sprint 14 as a sheet');
    expect(
      Array.from(table?.querySelectorAll('th') ?? []).map((cell: Element) =>
        cell.textContent.trim(),
      ),
    ).toEqual(['Task', 'Status', 'Priority', 'Estimate', 'Due date', 'Assignee']);
    expect(table?.tBodies[0]?.rows).toHaveLength(7);
    expect(table?.textContent).toContain('Camille, Inès');
    expect(table?.textContent).toContain('In review');
  });
});
