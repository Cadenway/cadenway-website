import { Component, PLATFORM_ID, signal, type WritableSignal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { HomeLiveWindow } from './live-window.component';
import { LIVE_STEP_MS } from './live-window.constants';

/**
 * Component WindowHost
 *
 * @description
 * Test host that places the live window in a `figure`, as the hero does, and owns the paused
 * state the hero's toolbar toggles.
 */
@Component({
  selector: 'cw-window-host',
  imports: [HomeLiveWindow],
  template: '<figure><cw-home-live-window [paused]="paused()" /></figure>',
})
class WindowHost {
  // #region Properties
  /**
   * Property paused
   *
   * @description
   * Paused state passed to the window.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly paused: WritableSignal<boolean> = signal<boolean>(false);
  // #endregion
}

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
 * @returns {Promise<ComponentFixture<WindowHost>>} The settled fixture.
 */
async function render(
  platform: 'browser' | 'server' = 'browser',
): Promise<ComponentFixture<WindowHost>> {
  TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: platform }] });
  const fixture: ComponentFixture<WindowHost> = TestBed.createComponent(WindowHost);
  await fixture.whenStable();
  return fixture;
}

/**
 * Function advance
 *
 * @description
 * Lets a number of loop steps elapse and renders the result.
 *
 * @param {ComponentFixture<WindowHost>} fixture - The window fixture.
 * @param {number} steps - Steps to elapse.
 * @returns {Promise<void>} Resolves once rendered.
 */
async function advance(fixture: ComponentFixture<WindowHost>, steps: number): Promise<void> {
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
 * @param {ComponentFixture<WindowHost>} fixture - The window fixture.
 * @returns {string[]} One line per group, such as `In testing 1: CAD-475`.
 */
function groups(fixture: ComponentFixture<WindowHost>): string[] {
  const list: Element | null = (fixture.nativeElement as HTMLElement).querySelector(
    'cw-home-live-window > div:first-child',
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
 * @param {ComponentFixture<WindowHost>} fixture - The window fixture.
 * @returns {string[]} Entries such as `CAD-475 Inès`.
 */
function cursors(fixture: ComponentFixture<WindowHost>): string[] {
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
 * @param {ComponentFixture<WindowHost>} fixture - The window fixture.
 * @returns {string[]} Entries such as `Inès Roux moved CAD-475 to In testing just now`.
 */
function feed(fixture: ComponentFixture<WindowHost>): string[] {
  return Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll(
      'cw-home-live-window > div:last-child > div',
    ),
  ).map((entry) => words(entry.querySelector(':scope > span')));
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
    // jsdom has neither global: restoring them leaves an own `undefined` property behind, which
    // would read as present to the specs that run next.
    Reflect.deleteProperty(globalThis, 'matchMedia');
    Reflect.deleteProperty(globalThis, 'IntersectionObserver');
    Reflect.deleteProperty(document, 'hidden');
  });

  it('hides both of its columns from assistive technologies', async () => {
    const fixture: ComponentFixture<WindowHost> = await render();
    const columns: Element[] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('cw-home-live-window > div'),
    );

    expect(columns).toHaveLength(2);
    expect(columns.every((column) => column.getAttribute('aria-hidden') === 'true')).toBe(true);
  });

  it('renders step 0 during prerender and schedules nothing', async () => {
    const fixture: ComponentFixture<WindowHost> = await render('server');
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
    const fixture: ComponentFixture<WindowHost> = await render();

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

  it('stops on its step while paused and resumes from there', async () => {
    const fixture: ComponentFixture<WindowHost> = await render();

    fixture.componentInstance.paused.set(true);
    await fixture.whenStable();
    await advance(fixture, 3);
    expect(cursors(fixture)).toEqual([]);
    expect(vi.getTimerCount()).toBe(0);

    fixture.componentInstance.paused.set(false);
    await fixture.whenStable();
    await advance(fixture, 1);
    expect(cursors(fixture)).toEqual(['CAD-475 Inès']);
  });

  it('starts paused when the visitor pressed pause before it hydrated', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'browser' }] });
    const fixture: ComponentFixture<WindowHost> = TestBed.createComponent(WindowHost);
    fixture.componentInstance.paused.set(true);
    await fixture.whenStable();
    await advance(fixture, 3);

    expect(cursors(fixture)).toEqual([]);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('skips its ticks while the document is hidden', async () => {
    let hidden: boolean = true;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
    const fixture: ComponentFixture<WindowHost> = await render();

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
    const fixture: ComponentFixture<WindowHost> = await render();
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
    const fixture: ComponentFixture<WindowHost> = await render();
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
  });

  it('morphs a changed icon from its previous status, except when settled', async () => {
    const previous: (fixture: ComponentFixture<WindowHost>) => (string | null | undefined)[] = (
      fixture,
    ) =>
      fixture.debugElement
        .queryAll(By.directive(CwStatusIcon))
        .map((icon) => (icon.componentInstance as CwStatusIcon).from())
        .filter((from) => typeof from === 'string');

    const playing: ComponentFixture<WindowHost> = await render();
    await advance(playing, 2);
    expect(previous(playing)).toEqual(['review']);
    TestBed.resetTestingModule();

    motion.matches = true;
    const settled: ComponentFixture<WindowHost> = await render();
    expect(previous(settled)).toEqual([]);
  });

  it('follows a motion preference that changes after load', async () => {
    const fixture: ComponentFixture<WindowHost> = await render();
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
