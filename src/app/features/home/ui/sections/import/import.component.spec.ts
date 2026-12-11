import {
  type ComponentFixture,
  DeferBlockBehavior,
  type DeferBlockFixture,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';

import { HomeImport } from './import.component';

/**
 * Interface RenderedImport
 *
 * @description
 * The rendered section: its host element and its fixture.
 */
interface RenderedImport {
  // #region Properties
  /**
   * Property host
   *
   * @description
   * Host element of the section.
   *
   * @type {HTMLElement}
   * @readonly
   */
  readonly host: HTMLElement;

  /**
   * Property fixture
   *
   * @description
   * Fixture that settles the section after a click.
   *
   * @type {ComponentFixture<HomeImport>}
   * @readonly
   */
  readonly fixture: ComponentFixture<HomeImport>;
  // #endregion
}

/**
 * Function renderImport
 *
 * @description
 * Renders the section with every `@defer` block complete, as the prerendered page shows it.
 *
 * @returns {Promise<RenderedImport>} The section's host element and its fixture.
 */
async function renderImport(): Promise<RenderedImport> {
  TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual });
  const fixture: ComponentFixture<HomeImport> = TestBed.createComponent(HomeImport);
  const blocks: DeferBlockFixture[] = await fixture.getDeferBlocks();
  for (const block of blocks) await block.render(DeferBlockState.Complete);
  await fixture.whenStable();
  return { host: fixture.nativeElement as HTMLElement, fixture };
}

/**
 * Function sourceButtons
 *
 * @description
 * Lists the source options, in order.
 *
 * @param {HTMLElement} host - The section's host element.
 * @returns {HTMLButtonElement[]} The buttons of the source group.
 */
function sourceButtons(host: HTMLElement): HTMLButtonElement[] {
  return Array.from(host.querySelectorAll<HTMLButtonElement>('[role="radiogroup"] button'));
}

/**
 * Function preview
 *
 * @description
 * Finds the mapping preview.
 *
 * @param {HTMLElement} host - The section's host element.
 * @returns {HTMLElement} The preview.
 */
function preview(host: HTMLElement): HTMLElement {
  const element: HTMLElement | null = host.querySelector<HTMLElement>('[data-import-preview]');
  if (element === null) throw new Error('The section has no preview.');
  return element;
}

describe('HomeImport', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('is the import section, labelled by its heading', async () => {
    const { host }: RenderedImport = await renderImport();
    const heading: HTMLElement | null = host.querySelector('h2');

    expect(heading?.textContent.trim()).toBe('Arrive with your history.');
    expect(host.querySelector('section#import')?.getAttribute('aria-labelledby')).toBe(heading?.id);
    expect(host.textContent).toContain('Cadenway matches the statuses and the people on its own');
  });

  it('offers Trello, Jira and CSV as a single choice with Jira checked, and announces the preview', async () => {
    const { host }: RenderedImport = await renderImport();
    const group: HTMLElement | null = host.querySelector('[role="radiogroup"]');

    expect(group?.getAttribute('aria-label')).toBe('Source tool');
    expect(
      sourceButtons(host).map((button: HTMLButtonElement) => button.textContent.trim()),
    ).toEqual(['Trello', 'Jira', 'CSV']);
    expect(
      sourceButtons(host).map((button: HTMLButtonElement) => button.getAttribute('aria-checked')),
    ).toEqual(['false', 'true', 'false']);
    expect(preview(host).getAttribute('aria-live')).toBe('polite');
    expect(preview(host).textContent).toContain('jira-export-cad.csv');
    expect(preview(host).textContent).toContain('Analysis ready');
    expect(preview(host).querySelector('[cwBadge]')?.getAttribute('data-tone')).toBe('success');
    expect(preview(host).textContent).toContain('Hugo Dubois');
    expect(preview(host).textContent).toContain('Import 912 tasks');
  });

  it('switches the preview to the clicked source and checks it alone', async () => {
    const { host, fixture }: RenderedImport = await renderImport();

    sourceButtons(host)[0].click();
    await fixture.whenStable();

    expect(
      sourceButtons(host).map((button: HTMLButtonElement) => button.getAttribute('aria-checked')),
    ).toEqual(['true', 'false', 'false']);
    const rows: string[] = Array.from(preview(host).querySelectorAll('code')).map((code: Element) =>
      code.textContent.trim(),
    );
    expect(rows).toEqual(['Backlog', 'To do', 'Doing', 'Review', 'Done']);
    expect(preview(host).textContent).toContain('atelier-nord-product.json');
    expect(preview(host).textContent).toContain('Import 486 tasks');
  });

  it('promises no comments for a generic CSV file', async () => {
    const { host, fixture }: RenderedImport = await renderImport();

    sourceButtons(host)[2].click();
    await fixture.whenStable();

    expect(preview(host).textContent).toContain(
      'Recognized columns: title, status, due date, assignee.',
    );
    expect(preview(host).textContent.toLowerCase()).not.toContain('comment');
    expect(preview(host).textContent).toContain('Camille Martin');
  });

  it('draws the import button without making it a control', async () => {
    const { host }: RenderedImport = await renderImport();

    expect(preview(host).querySelector('button, a')).toBeNull();
    expect(preview(host).textContent).toContain('Import 912 tasks');
  });
});
