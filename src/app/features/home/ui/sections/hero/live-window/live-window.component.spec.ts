import { PLATFORM_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { HomeLiveWindow } from './live-window.component';
import { LIVE_STEP_MS } from './live-window.constants';

/**
 * Interface FakeMotionQuery
 *
 * @description
 * Stand-in for the `prefers-reduced-motion: reduce` media query list, whose answer a test changes.
 */
interface FakeMotionQuery {
  // #region Properties
  /**
   * Property matches
   *
   * @description
   * Whether the visitor asks to reduce motion.
   *
   * @type {boolean}
   */
  matches: boolean;

  /**
   * Property listeners
   *
   * @description
   * `change` listeners the window registered.
   *
   * @type {((event: { matches: boolean }) => void)[]}
   * @readonly
   */
  readonly listeners: ((event: { matches: boolean }) => void)[];
  // #endregion
}

/**
 * Constant motion
 *
 * @description
 * The motion preference the stubbed `matchMedia` answers, reset before each test.
 *
 * @type {FakeMotionQuery}
 */
const motion: FakeMotionQuery = { matches: false, listeners: [] };

/**
 * Constant viewport
 *
 * @description
 * Callbacks of the stubbed `IntersectionObserver`, to report the figure entering or leaving the
 * viewport.
 *
 * @type {((entries: { isIntersecting: boolean }[]) => void)[]}
 */
const viewport: ((entries: { isIntersecting: boolean }[]) => void)[] = [];

/**
 * Function render
 *
 * @description
 * Renders the window on a platform and runs its first browser render.
 *
 * @param {'browser' | 'server'} platform - Platform id the window runs on.
 * @returns {Promise<ComponentFixture<HomeLiveWindow>>} The settled fixture.
 */
async function render(
  platform: 'browser' | 'server' = 'browser',
): Promise<ComponentFixture<HomeLiveWindow>> {
  TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: platform }] });
  const fixture: ComponentFixture<HomeLiveWindow> = TestBed.createComponent(HomeLiveWindow);
  await fixture.whenStable();
  return fixture;
}

/**
 * Function advance
 *
 * @description
 * Lets a number of loop steps elapse and renders the result.
 *
 * @param {ComponentFixture<HomeLiveWindow>} fixture - The window fixture.
 * @param {number} steps - Steps to elapse.
 * @returns {Promise<void>} Resolves once rendered.
 */
async function advance(fixture: ComponentFixture<HomeLiveWindow>, steps: number): Promise<void> {
  vi.advanceTimersByTime(steps * LIVE_STEP_MS);
  await fixture.whenStable();
}

/**
 * Function words
 *
 * @description
 * Reads the text of an element as its text nodes, trimmed and joined by one space, as a visitor
 * reads separate elements.
 *
 * @param {Element | null | undefined} element - The element to read.
 * @returns {string} The text, such as `In testing 1`.
 */
function words(element: Element | null | undefined): string {
  if (!element) return '';
  const walker: TreeWalker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const parts: string[] = [];
  for (let node: Node | null = walker.nextNode(); node !== null; node = walker.nextNode()) {
    const text: string = (node.textContent ?? '').replace(/\s+/gu, ' ').trim();
    if (text !== '') parts.push(text);
  }
  return parts.join(' ');
}

/**
 * Function groups
 *
 * @description
 * Reads the list as one line per status group: its label and count, then its task keys.
 *
 * @param {ComponentFixture<HomeLiveWindow>} fixture - The window fixture.
 * @returns {string[]} One line per group, such as `In testing 1: CAD-475`.
 */
function groups(fixture: ComponentFixture<HomeLiveWindow>): string[] {
  const list: Element | null = (fixture.nativeElement as HTMLElement).querySelector(
    'figure > div:nth-of-type(2) > div:nth-of-type(2)',
  );
  return Array.from(list?.children ?? []).map((group) => {
    const children: Element[] = Array.from(group.children);
    const keys: string = children
      .slice(1)
      .map((row) => words(row.querySelector('.font-mono')))
      .join(' ');
    return `${words(children[0])}: ${keys}`;
  });
}

/**
 * Function cursors
 *
 * @description
 * Reads the teammate cursors shown in the list, with the task each one sits on.
 *
 * @param {ComponentFixture<HomeLiveWindow>} fixture - The window fixture.
 * @returns {string[]} Entries such as `CAD-475 Inès`.
 */
function cursors(fixture: ComponentFixture<HomeLiveWindow>): string[] {
  return Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('.animate-pop-in'),
  ).map((chip) => {
    const row: Element | null | undefined = chip.parentElement?.parentElement;
    return `${words(row?.querySelector('.font-mono'))} ${words(chip)}`;
  });
}

/**
 * Function feed
 *
 * @description
 * Reads the activity feed, one line per entry.
 *
 * @param {ComponentFixture<HomeLiveWindow>} fixture - The window fixture.
 * @returns {string[]} Entries such as `Inès Roux moved CAD-475 to In testing just now`.
 */
function feed(fixture: ComponentFixture<HomeLiveWindow>): string[] {
  return Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll('figure > div:last-child > div'),
  )
    .slice(1)
    .map((entry) => words(entry.querySelector(':scope > span')));
}

/**
 * Function pauseButton
 *
 * @description
 * Finds the pause button of the toolbar.
 *
 * @param {ComponentFixture<HomeLiveWindow>} fixture - The window fixture.
 * @returns {HTMLButtonElement} The button.
 */
function pauseButton(fixture: ComponentFixture<HomeLiveWindow>): HTMLButtonElement {
  const button: HTMLButtonElement | null = (
    fixture.nativeElement as HTMLElement
  ).querySelector<HTMLButtonElement>('button[aria-pressed]');
  if (button === null) throw new Error('The window has no pause button.');
  return button;
}

describe('HomeLiveWindow', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    motion.matches = false;
    motion.listeners.length = 0;
    viewport.length = 0;
    vi.stubGlobal(
      'matchMedia',
      (query: string) =>
        ({
          media: query,
          get matches(): boolean {
            return motion.matches;
          },
          addEventListener: (_type: string, listener: (event: { matches: boolean }) => void) => {
            motion.listeners.push(listener);
          },
          removeEventListener: vi.fn(),
        }) as unknown as MediaQueryList,
    );
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(document, 'hidden');
  });

  it('describes the demo in a visually hidden caption and hides the decorative parts', async () => {
    const fixture: ComponentFixture<HomeLiveWindow> = await render();
    const figure: HTMLElement | null = (fixture.nativeElement as HTMLElement).querySelector(
      'figure',
    );

    expect(figure?.querySelector('figcaption')?.className).toContain('sr-only');
    expect(figure?.querySelector('figcaption')?.textContent).toContain(
      'Inès, Hugo and Camille change statuses in sprint 14',
    );
    expect(figure?.querySelectorAll(':scope > div[aria-hidden="true"]')).toHaveLength(2);
    expect(pauseButton(fixture).closest('[aria-hidden="true"]')).toBeNull();
  });

  it('renders step 0 during prerender and schedules nothing', async () => {
    const fixture: ComponentFixture<HomeLiveWindow> = await render('server');
    await advance(fixture, 3);

    expect(groups(fixture)).toEqual([
      'In progress 2: CAD-482 CAD-479',
      'In review 2: CAD-475 CAD-484',
      'To do 2: CAD-488 CAD-490',
    ]);
    expect(cursors(fixture)).toEqual([]);
    expect(feed(fixture)).toEqual([
      'Léa Petit commented on CAD-475 12 min ago',
      'Camille Martin created CAD-490 1 h ago',
    ]);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('replays the three changes: cursor first, then the change and its feed entry', async () => {
    const fixture: ComponentFixture<HomeLiveWindow> = await render();

    await advance(fixture, 1);
    expect(cursors(fixture)).toEqual(['CAD-475 Inès']);
    expect(groups(fixture)[1]).toBe('In review 2: CAD-475 CAD-484');

    await advance(fixture, 1);
    expect(cursors(fixture)).toEqual(['CAD-475 Inès']);
    expect(groups(fixture)).toContain('In testing 1: CAD-475');
    expect(feed(fixture)[0]).toBe('Inès Roux moved CAD-475 to In testing just now');

    await advance(fixture, 1);
    expect(cursors(fixture)).toEqual(['CAD-479 Hugo']);
    expect(feed(fixture)[0]).toBe('Inès Roux moved CAD-475 to In testing 2 s ago');

    await advance(fixture, 3);
    expect(cursors(fixture)).toEqual(['CAD-488 Camille']);
    expect(groups(fixture)).toEqual([
      'In progress 2: CAD-482 CAD-488',
      'In review 2: CAD-479 CAD-484',
      'In testing 1: CAD-475',
      'To do 1: CAD-490',
    ]);
    expect(feed(fixture).slice(0, 3)).toEqual([
      'Camille Martin moved CAD-488 to In progress just now',
      'Hugo Dubois moved CAD-479 to In review 4 s ago',
      'Inès Roux moved CAD-475 to In testing 8 s ago',
    ]);

    await advance(fixture, 1);
    expect(cursors(fixture)).toEqual([]);

    await advance(fixture, 1);
    expect(groups(fixture)[0]).toBe('In progress 2: CAD-482 CAD-479');
    expect(feed(fixture)).toHaveLength(2);
  });

  it('pauses and resumes the loop with the pause button', async () => {
    const fixture: ComponentFixture<HomeLiveWindow> = await render();
    const button: HTMLButtonElement = pauseButton(fixture);
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.textContent.trim()).toBe('Pause');

    button.click();
    await fixture.whenStable();
    await advance(fixture, 3);

    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.textContent.trim()).toBe('Resume the animation');
    expect(cursors(fixture)).toEqual([]);

    button.click();
    await advance(fixture, 1);
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(cursors(fixture)).toEqual(['CAD-475 Inès']);
  });

  it('skips its ticks while the document is hidden', async () => {
    let hidden: boolean = true;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
    const fixture: ComponentFixture<HomeLiveWindow> = await render();

    await advance(fixture, 2);
    expect(cursors(fixture)).toEqual([]);

    hidden = false;
    await advance(fixture, 1);
    expect(cursors(fixture)).toEqual(['CAD-475 Inès']);
  });

  it('runs only while the figure is in the viewport', async () => {
    const observed: Element[] = [];
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        public constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
          viewport.push(callback);
        }

        public observe(element: Element): void {
          observed.push(element);
        }

        public disconnect(): void {
          viewport.length = 0;
        }
      },
    );
    const fixture: ComponentFixture<HomeLiveWindow> = await render();
    expect(observed.map((element) => element.tagName)).toEqual(['FIGURE']);

    await advance(fixture, 2);
    expect(cursors(fixture)).toEqual([]);
    expect(vi.getTimerCount()).toBe(0);

    viewport[0]?.([{ isIntersecting: true }]);
    await advance(fixture, 1);
    expect(cursors(fixture)).toEqual(['CAD-475 Inès']);

    viewport[0]?.([{ isIntersecting: false }]);
    await advance(fixture, 3);
    expect(cursors(fixture)).toEqual(['CAD-475 Inès']);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('shows the settled step without a timer when motion is reduced at load', async () => {
    motion.matches = true;
    const fixture: ComponentFixture<HomeLiveWindow> = await render();
    await advance(fixture, 3);

    expect(groups(fixture)).toEqual([
      'In progress 2: CAD-482 CAD-488',
      'In review 2: CAD-479 CAD-484',
      'In testing 1: CAD-475',
      'To do 1: CAD-490',
    ]);
    expect(cursors(fixture)).toEqual([]);
    expect(feed(fixture).slice(0, 3)).toEqual([
      'Camille Martin moved CAD-488 to In progress 3 min ago',
      'Hugo Dubois moved CAD-479 to In review 3 min ago',
      'Inès Roux moved CAD-475 to In testing 3 min ago',
    ]);
    expect(feed(fixture).join(' ')).not.toContain('just now');
    expect(vi.getTimerCount()).toBe(0);
    expect(pauseButton(fixture).className).toContain('motion-reduce:hidden!');
  });

  it('morphs a changed icon from its previous status, except when settled', async () => {
    const previous: (fixture: ComponentFixture<HomeLiveWindow>) => (string | null | undefined)[] = (
      fixture,
    ) =>
      fixture.debugElement
        .queryAll(By.directive(CwStatusIcon))
        .map((icon) => (icon.componentInstance as CwStatusIcon).from())
        .filter((from) => typeof from === 'string');

    const playing: ComponentFixture<HomeLiveWindow> = await render();
    await advance(playing, 2);
    expect(previous(playing)).toEqual(['review']);
    TestBed.resetTestingModule();

    motion.matches = true;
    const settled: ComponentFixture<HomeLiveWindow> = await render();
    expect(previous(settled)).toEqual([]);
  });

  it('follows a motion preference that changes after load', async () => {
    const fixture: ComponentFixture<HomeLiveWindow> = await render();
    await advance(fixture, 1);
    expect(cursors(fixture)).toEqual(['CAD-475 Inès']);

    motion.matches = true;
    for (const listener of motion.listeners) listener({ matches: true });
    await advance(fixture, 2);
    expect(cursors(fixture)).toEqual([]);
    expect(feed(fixture)[0]).toBe('Camille Martin moved CAD-488 to In progress 3 min ago');
    expect(vi.getTimerCount()).toBe(0);

    motion.matches = false;
    for (const listener of motion.listeners) listener({ matches: false });
    await advance(fixture, 1);
    expect(groups(fixture)[0]).toBe('In progress 2: CAD-482 CAD-479');
    await advance(fixture, 1);
    expect(cursors(fixture)).toEqual(['CAD-475 Inès']);
  });
});
