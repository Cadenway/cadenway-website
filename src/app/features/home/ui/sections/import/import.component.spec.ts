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
 * Function renderImport
 *
 * @description
 * Renders the section with every `@defer` block complete, as the prerendered page shows it.
 *
 * @returns {Promise<HTMLElement>} The section's host element.
 */
async function renderImport(): Promise<HTMLElement> {
  TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual });
  const fixture: ComponentFixture<HomeImport> = TestBed.createComponent(HomeImport);
  const blocks: DeferBlockFixture[] = await fixture.getDeferBlocks();
  for (const block of blocks) await block.render(DeferBlockState.Complete);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

/**
 * Function statuses
 *
 * @description
 * Reads a column of the picture.
 *
 * @param {HTMLElement} host - The section's host element.
 * @param {number} column - Position of the column, 0 for Jira and 1 for Cadenway.
 * @returns {[string, number][]} Each status of the column with its number of tasks.
 */
function statuses(host: HTMLElement, column: number): [string, number][] {
  return Array.from(
    host.querySelectorAll('[inert] ul')[column].querySelectorAll('li'),
    (row: Element): [string, number] => {
      const cells: string[] = Array.from(row.querySelectorAll('span'), (cell: Element) =>
        cell.textContent.trim(),
      );
      return [cells[0] ?? '', Number(cells[1])];
    },
  );
}

describe('HomeImport', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('is the import section, labelled by its heading', async () => {
    const host: HTMLElement = await renderImport();
    const heading: HTMLElement | null = host.querySelector('h2');

    expect(heading?.textContent.trim()).toBe('Leave your old tool in three weeks.');
    expect(host.querySelector('section#import')?.getAttribute('aria-labelledby')).toBe(heading?.id);
  });

  it('gives every task of the export a Cadenway status', async () => {
    const host: HTMLElement = await renderImport();
    const total: (rows: [string, number][]) => number = (rows: [string, number][]) =>
      rows.reduce((sum: number, row: [string, number]) => sum + row[1], 0);

    expect(statuses(host, 0).map((row: [string, number]) => row[0])).toEqual([
      'Open',
      'To Do',
      'In Progress',
      'Code Review',
      'Done',
    ]);
    expect(statuses(host, 1)).toEqual([
      ['To do', 730],
      ['In progress', 64],
      ['In review', 27],
      ['Done', 419],
    ]);
    expect(total(statuses(host, 0))).toBe(1240);
    expect(total(statuses(host, 1))).toBe(1240);
    expect(host.querySelector('[inert]')?.textContent).toContain('1,240 tasks');
  });

  it('joins each Jira status to the Cadenway status it becomes', async () => {
    const host: HTMLElement = await renderImport();
    const ends: string[] = Array.from(
      host.querySelectorAll('[inert] path[vector-effect]'),
      (line: Element) => line.getAttribute('d')?.split(' ').at(-1) ?? '',
    );

    expect(ends).toEqual(['38', '38', '82', '126', '170']);
  });

  it('hides the picture from assistive technologies and says the mapping instead', async () => {
    const host: HTMLElement = await renderImport();

    expect(host.querySelector('[inert]')?.getAttribute('aria-hidden')).toBe('true');
    expect(host.querySelector('p.sr-only')?.textContent).toContain('Open and To Do become To do');
  });

  it('lists the three steps of a move, with the sources and the limit of an import', async () => {
    const host: HTMLElement = await renderImport();

    expect(
      Array.from(host.querySelectorAll('ol h3'), (title: Element) => title.textContent.trim()),
    ).toEqual(['Import what you have', 'Pilot one sprint', 'Invite everyone']);
    expect(host.querySelector('ol li p')?.textContent.trim()).toBe(
      'Trello, Jira or CSV, up to 5,000 tasks.',
    );
  });
});
