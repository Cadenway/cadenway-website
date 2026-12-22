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
 * Function renderViews
 *
 * @description
 * Renders the section with every `@defer` block complete, as the prerendered page shows it.
 *
 * @returns {Promise<ComponentFixture<HomeViews>>} The settled fixture.
 */
async function renderViews(): Promise<ComponentFixture<HomeViews>> {
  TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual });
  const fixture: ComponentFixture<HomeViews> = TestBed.createComponent(HomeViews);
  const blocks: DeferBlockFixture[] = await fixture.getDeferBlocks();
  for (const block of blocks) await block.render(DeferBlockState.Complete);
  await fixture.whenStable();
  return fixture;
}

/**
 * Function find
 *
 * @description
 * Finds an element of the section or fails the test.
 *
 * @param {ComponentFixture<HomeViews>} fixture - The section's fixture.
 * @param {string} selector - CSS selector of the element.
 * @returns {HTMLElement} The element.
 */
function find(fixture: ComponentFixture<HomeViews>, selector: string): HTMLElement {
  const element: HTMLElement | null = (fixture.nativeElement as HTMLElement).querySelector(
    selector,
  );
  if (element === null) throw new Error(`No element matches ${selector}.`);
  return element;
}

/**
 * Function panelState
 *
 * @description
 * Reads the name and the description of the panel, and the view it shows.
 *
 * @param {ComponentFixture<HomeViews>} fixture - The section's fixture.
 * @returns {Readonly<Record<'label' | 'picture' | 'view', string>>} The three texts.
 */
function panelState(
  fixture: ComponentFixture<HomeViews>,
): Readonly<Record<'label' | 'picture' | 'view', string>> {
  const panel: HTMLElement = find(fixture, '[role="tabpanel"]');
  return {
    label: find(fixture, `#${panel.getAttribute('aria-labelledby') ?? ''}`).textContent.trim(),
    picture: panel.querySelector('p')?.textContent.trim() ?? '',
    view: panel.dataset['view'] ?? '',
  };
}

describe('HomeViews', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('is the views section, labelled by its heading', async () => {
    const fixture: ComponentFixture<HomeViews> = await renderViews();
    const heading: HTMLElement = find(fixture, 'h2');

    expect(heading.textContent.trim()).toBe('Everyone works in their own view, on the same tasks.');
    expect(find(fixture, 'section#views').getAttribute('aria-labelledby')).toBe(heading.id);
    expect(find(fixture, 'section#views').textContent).toContain(
      'A task changed on the Gantt also changes on the board and in the list.',
    );
  });

  it('starts on the board, in a panel named after the selected role', async () => {
    const fixture: ComponentFixture<HomeViews> = await renderViews();
    const panel: HTMLElement = find(fixture, '[role="tabpanel"]');

    expect(find(fixture, '[role="tab"][aria-selected="true"]').getAttribute('aria-controls')).toBe(
      panel.id,
    );
    expect(panel.tabIndex).toBe(0);
    expect(panelState(fixture)).toEqual({
      view: 'board',
      label: 'Development',
      picture: 'The board of sprint 14: task CAD-482 moves from In progress to In review.',
    });
  });

  it('shows and describes the view of the role the visitor picks', async () => {
    const fixture: ComponentFixture<HomeViews> = await renderViews();
    const [, product, lead]: HTMLButtonElement[] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    );

    product.click();
    await fixture.whenStable();
    expect(panelState(fixture)).toMatchObject({ view: 'gantt', label: 'Product' });
    expect(panelState(fixture).picture).toContain('The Gantt of sprint 14');

    lead.click();
    await fixture.whenStable();
    expect(panelState(fixture)).toMatchObject({ view: 'dashboard', label: 'Team lead' });
    expect(panelState(fixture).picture).toContain(
      '95 open tasks, 52 completed, 18 late, 6 blocked',
    );
  });

  it('draws the three pictures once, hidden from assistive technologies', async () => {
    const fixture: ComponentFixture<HomeViews> = await renderViews();
    const drawing: HTMLElement = find(fixture, '[role="tabpanel"] cw-home-drawing');

    expect(drawing.getAttribute('aria-hidden')).toBe('true');
    expect(drawing.hasAttribute('inert')).toBe(true);
    for (const picture of [
      'cw-home-sprint-board',
      'cw-home-views-gantt',
      'cw-home-views-dashboard',
    ]) {
      expect(drawing.querySelectorAll(picture)).toHaveLength(1);
    }
  });
});
