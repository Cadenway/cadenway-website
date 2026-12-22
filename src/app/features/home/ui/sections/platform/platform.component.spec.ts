import {
  type ComponentFixture,
  DeferBlockBehavior,
  type DeferBlockFixture,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it } from 'vitest';

import { HomePlatform } from './platform.component';

/**
 * Function renderPlatform
 *
 * @description
 * Renders the section with every `@defer` block complete, as the prerendered page shows it.
 *
 * @returns {Promise<HTMLElement>} The section's host element.
 */
async function renderPlatform(): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    deferBlockBehavior: DeferBlockBehavior.Manual,
    providers: [provideRouter([])],
  });
  const fixture: ComponentFixture<HomePlatform> = TestBed.createComponent(HomePlatform);
  const blocks: DeferBlockFixture[] = await fixture.getDeferBlocks();
  for (const block of blocks) await block.render(DeferBlockState.Complete);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

/**
 * Function textOf
 *
 * @description
 * Reads the text of an element as it is displayed, without the spaces of its template.
 *
 * @param {Element | null | undefined} element - Element to read; an absent one reads as an empty
 * text.
 * @returns {string} The text on one line.
 */
function textOf(element: Element | null | undefined): string {
  return (element?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/**
 * Function card
 *
 * @description
 * Finds a card by its title.
 *
 * @param {HTMLElement} host - The section's host element.
 * @param {string} title - Title of the card.
 * @returns {HTMLElement} The card.
 */
function card(host: HTMLElement, title: string): HTMLElement {
  const found: HTMLElement | undefined = Array.from(
    host.querySelectorAll<HTMLElement>('cw-home-detail-card'),
  ).find((element: HTMLElement) => textOf(element.querySelector('h3')) === title);
  if (found === undefined) throw new Error(`The section has no card titled "${title}".`);
  return found;
}

/**
 * Function picture
 *
 * @description
 * Reads the picture of a card.
 *
 * @param {HTMLElement} host - The section's host element.
 * @param {string} title - Title of the card.
 * @returns {string} The text drawn in the picture.
 */
function picture(host: HTMLElement, title: string): string {
  return textOf(card(host, title).querySelector('cw-home-drawing'));
}

describe('HomePlatform', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('is the platform section, labelled by its heading', async () => {
    const host: HTMLElement = await renderPlatform();
    const section: HTMLElement | null = host.querySelector('section#platform');
    const heading: HTMLElement | null = host.querySelector('h2');

    expect(textOf(heading)).toBe('The details that save you from chasing people.');
    expect(section?.getAttribute('aria-labelledby')).toBe(heading?.id);
    expect(section?.getAttribute('tabindex')).toBe('-1');
    expect(textOf(section)).toContain(
      'Dependencies, goals, mentions and workload, tied to the same tasks.',
    );
  });

  it('shows seven cards, each with a title and one sentence', async () => {
    const host: HTMLElement = await renderPlatform();
    const cards: HTMLElement[] = Array.from(host.querySelectorAll('cw-home-detail-card'));

    expect(
      cards.map((element: HTMLElement) => [
        textOf(element.querySelector('h3')),
        textOf(element.querySelector('h3 ~ p')),
      ]),
    ).toEqual([
      ['What waits for what', 'In the Gantt, an arrow links each task to the one it waits for.'],
      [
        'Goals linked to tasks',
        'A key result counts the finished tasks and moves forward on its own.',
      ],
      [
        'Mentions in the right place',
        'Mentions, status changes and assignments all reach the inbox.',
      ],
      ['Everyone’s workload', 'Each person’s open tasks, compared with their capacity.'],
      [
        'A limit per column',
        'The board flags the column that goes over its work in progress limit.',
      ],
      ['Rules for repeated steps', 'Notify, assign or change a priority when a task moves.'],
      [
        'Documents beside the tasks',
        'Specs, meeting notes and wikis, in the space of the project.',
      ],
    ]);
  });

  it('keeps every picture away from the keyboard and from assistive technologies', async () => {
    const host: HTMLElement = await renderPlatform();
    const drawings: HTMLElement[] = Array.from(host.querySelectorAll('cw-home-drawing'));

    expect(drawings).toHaveLength(7);
    for (const drawing of drawings) {
      expect(drawing.getAttribute('aria-hidden')).toBe('true');
      expect(drawing.hasAttribute('inert')).toBe(true);
      expect(drawing.querySelector('h1, h2, h3, a')).toBeNull();
    }
  });

  it('draws the Gantt with its tasks and one arrow per dependency, in both widths', async () => {
    const host: HTMLElement = await renderPlatform();
    const drawing: string = picture(host, 'What waits for what');
    const versions: SVGElement[] = Array.from(
      card(host, 'What waits for what').querySelectorAll<SVGElement>('svg[class*="hidden"]'),
    );

    for (const title of ['Screen mockup', 'Screen build', 'Screen copy', 'Test with a customer'])
      expect(drawing).toContain(title);
    expect(versions).toHaveLength(2);
    for (const version of versions) expect(version.querySelectorAll('g')).toHaveLength(3);
    expect(
      Array.from(versions[0].querySelectorAll('[pathLength]')).map((path: Element) =>
        path.getAttribute('d'),
      ),
    ).toEqual(['M306 53H325V137H341', 'M442 95H461V179H477', 'M442 137H461V221H477']);
  });

  it('draws the goal, the inbox and the workload with their figures', async () => {
    const host: HTMLElement = await renderPlatform();
    const goal: string = picture(host, 'Goals linked to tasks');
    const inbox: string = picture(host, 'Mentions in the right place');
    const workload: string = picture(host, 'Everyone’s workload');

    for (const text of ['At risk', '22%', '24 / 96', '25%', '4 / 10', '40%', 'due Dec 31'])
      expect(goal).toContain(text);
    for (const text of ['Inbox', 'Mark all as read', 'Inès Robert mentioned you', 'CAD-482'])
      expect(inbox).toContain(text);
    for (const text of ['Camille Martin', 'Overloaded', '7 / 6', 'High load', '5 / 6', '3 / 6'])
      expect(workload).toContain(text);
  });

  it('draws the column over its limit, the rules and the editor', async () => {
    const host: HTMLElement = await renderPlatform();
    const column: string = picture(host, 'A limit per column');
    const rules: string = picture(host, 'Rules for repeated steps');
    const editor: string = picture(host, 'Documents beside the tasks');

    for (const text of ['In progress', '18/2', 'Limit of 2 exceeded', 'CAD-482', 'CAD-479'])
      expect(column).toContain(text);
    for (const text of ['When a task moves to Done', 'then notify Hugo Dubois'])
      expect(rules).toContain(text);
    expect(
      Array.from(host.querySelectorAll('cw-switch [role="switch"]')).map((control: Element) =>
        control.getAttribute('aria-checked'),
      ),
    ).toEqual(['true', 'true', 'false']);
    for (const text of ['Heading 2', 'Bulleted list', 'Task list', 'Code block'])
      expect(editor).toContain(text);
  });

  it('ends with the link to the comparison', async () => {
    const host: HTMLElement = await renderPlatform();
    const links: HTMLAnchorElement[] = Array.from(host.querySelectorAll('a'));

    expect(
      links.map((link: HTMLAnchorElement) => [textOf(link), link.getAttribute('href')]),
    ).toEqual([['Compare with Linear and ClickUp', '/#compare']]);
  });
});
