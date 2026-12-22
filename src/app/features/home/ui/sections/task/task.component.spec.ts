import {
  type ComponentFixture,
  type DeferBlockFixture,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, type Mock, vi } from 'vitest';

import { HomeTask } from './task.component';

/**
 * Class ObserverStub
 *
 * @description
 * Stand-in for `IntersectionObserver`: the test reports which marks passed the middle of the
 * viewport.
 */
class ObserverStub {
  // #region Properties
  /**
   * Property latest
   *
   * @description
   * The observer the section created last.
   *
   * @type {ObserverStub | null}
   */
  public static latest: ObserverStub | null = null;

  /**
   * Property observed
   *
   * @description
   * The elements it watches, in order.
   *
   * @type {Element[]}
   * @readonly
   */
  public readonly observed: Element[] = [];

  /**
   * Property callback
   *
   * @description
   * What the section does with a report.
   *
   * @type {IntersectionObserverCallback}
   * @readonly
   */
  private readonly callback: IntersectionObserverCallback;
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Keeps the callback for the reports of the test.
   *
   * @constructor
   * @param {IntersectionObserverCallback} callback - What the section does with a report.
   */
  public constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    ObserverStub.latest = this;
  }
  // #endregion

  // #region Methods
  /**
   * Method observe
   *
   * @description
   * Remembers a watched element.
   *
   * @param {Element} element - The element.
   */
  public observe(element: Element): void {
    this.observed.push(element);
  }

  /**
   * Method disconnect
   *
   * @description
   * Forgets every element.
   */
  public disconnect(): void {
    this.observed.length = 0;
  }

  /**
   * Method report
   *
   * @description
   * Reports whether the mark of a step passed the middle of the viewport.
   *
   * @param {number} position - Position of the step.
   * @param {boolean} passed - Whether its mark passed.
   */
  public report(position: number, passed: boolean): void {
    this.callback(
      [
        {
          target: this.observed[position],
          isIntersecting: passed,
        } as unknown as IntersectionObserverEntry,
      ],
      this as unknown as IntersectionObserver,
    );
  }
  // #endregion
}

/**
 * Function render
 *
 * @description
 * Renders the section with its deferred blocks complete, as the prerendered page holds them.
 *
 * @returns {Promise<ComponentFixture<HomeTask>>} The settled fixture.
 */
async function render(): Promise<ComponentFixture<HomeTask>> {
  const fixture: ComponentFixture<HomeTask> = TestBed.createComponent(HomeTask);
  await fixture.whenStable();
  const blocks: DeferBlockFixture[] = await fixture.getDeferBlocks();
  for (const block of blocks) await block.render(DeferBlockState.Complete);
  return fixture;
}

/**
 * Function find
 *
 * @description
 * Finds one element of the section.
 *
 * @param {ComponentFixture<HomeTask>} fixture - The section fixture.
 * @param {string} selector - Its selector.
 * @returns {HTMLElement} The element.
 */
function find(fixture: ComponentFixture<HomeTask>, selector: string): HTMLElement {
  const element: HTMLElement | null = (
    fixture.nativeElement as HTMLElement
  ).querySelector<HTMLElement>(selector);
  if (element === null) throw new Error(`No ${selector} in the section.`);
  return element;
}

/**
 * Function buttons
 *
 * @description
 * Lists the steps, in page order.
 *
 * @param {ComponentFixture<HomeTask>} fixture - The section fixture.
 * @returns {HTMLButtonElement[]} The buttons.
 */
function buttons(fixture: ComponentFixture<HomeTask>): HTMLButtonElement[] {
  return Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('ol button'),
  );
}

/**
 * Function shown
 *
 * @description
 * Reads what the section shows: the step the styles follow and the steps marked as current.
 *
 * @param {ComponentFixture<HomeTask>} fixture - The section fixture.
 * @returns {{ step: string | null; current: number[] }} The step and the current positions.
 */
function shown(fixture: ComponentFixture<HomeTask>): { step: string | null; current: number[] } {
  return {
    step: find(fixture, '[data-step]').getAttribute('data-step'),
    current: buttons(fixture).flatMap((button: HTMLButtonElement, index: number) =>
      button.getAttribute('aria-current') === 'step' ? [index] : [],
    ),
  };
}

describe('HomeTask', () => {
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', ObserverStub);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    ObserverStub.latest = null;
  });

  it('is the section the menu links to, named by its heading', async () => {
    const fixture: ComponentFixture<HomeTask> = await render();
    const section: HTMLElement = find(fixture, 'section#task');

    expect(section.getAttribute('aria-labelledby')).toBe('home-task-heading');
    expect(find(fixture, 'h2#home-task-heading').textContent.trim()).toBe(
      'The task moves with the code.',
    );
  });

  it('starts on In review and describes the hidden drawing in words', async () => {
    const fixture: ComponentFixture<HomeTask> = await render();

    expect(
      buttons(fixture).map((button: HTMLButtonElement) =>
        button.textContent.trim().replace(/\s+/gu, ' '),
      ),
    ).toEqual([
      expect.stringMatching(/^To do ?The task is created$/u),
      expect.stringMatching(/^In progress ?The branch is created$/u),
      expect.stringMatching(/^In review ?The pull request is open$/u),
      expect.stringMatching(/^Done ?The pull request is merged$/u),
    ]);
    expect(shown(fixture)).toEqual({ step: 'review', current: [2] });
    expect(find(fixture, 'ol ~ p.sr-only').textContent).toContain('pull request 214 is open');
    expect(find(fixture, 'cw-home-task-panel').closest('[aria-hidden="true"][inert]')).not.toBe(
      null,
    );
    expect(find(fixture, '[role="status"]').textContent).toBe('');
  });

  it('shows the step the visitor chooses and announces it for a while', async () => {
    const fixture: ComponentFixture<HomeTask> = await render();
    vi.useFakeTimers();

    buttons(fixture)[3]?.click();
    fixture.detectChanges();

    expect(shown(fixture)).toEqual({ step: 'done', current: [3] });
    expect(find(fixture, 'ol ~ p.sr-only').textContent).toContain('pull request 214 is merged');
    expect(find(fixture, '[role="status"]').textContent).toContain('pull request 214 is merged');

    vi.advanceTimersByTime(5000);
    fixture.detectChanges();

    expect(find(fixture, '[role="status"]').textContent).toBe('');
    expect(shown(fixture).step).toBe('done');
  });

  it('follows the marks the page scrolls past, both ways, without announcing them', async () => {
    const fixture: ComponentFixture<HomeTask> = await render();
    const observer: ObserverStub | null = ObserverStub.latest;
    if (observer === null) throw new Error('The section observes nothing.');
    expect(observer.observed).toHaveLength(4);

    const steps: (string | null)[] = [];
    for (const [position, passed] of [
      [0, true],
      [1, true],
      [2, true],
      [3, true],
      [3, false],
    ] as const) {
      observer.report(position, passed);
      await fixture.whenStable();
      steps.push(shown(fixture).step);
      expect(find(fixture, '[role="status"]').textContent).toBe('');
    }

    expect(steps).toEqual(['todo', 'progress', 'review', 'done', 'review']);
  });

  it('keeps the chosen step when the marks stop being displayed', async () => {
    const fixture: ComponentFixture<HomeTask> = await render();
    const observer: ObserverStub | null = ObserverStub.latest;
    observer?.report(0, true);
    await fixture.whenStable();
    buttons(fixture)[1]?.click();
    observer?.report(0, false);
    await fixture.whenStable();

    expect(shown(fixture).step).toBe('progress');
  });

  it('scrolls to the mark of the chosen step while the panel is pinned', async () => {
    const fixture: ComponentFixture<HomeTask> = await render();
    const mark: HTMLElement | undefined = ObserverStub.latest?.observed[1] as
      HTMLElement | undefined;
    if (mark === undefined) throw new Error('The second step has no mark.');
    vi.spyOn(mark, 'offsetHeight', 'get').mockReturnValue(400);
    const scroll: Mock<HTMLElement['scrollIntoView']> = vi.fn<HTMLElement['scrollIntoView']>();
    mark.scrollIntoView = scroll;

    buttons(fixture)[1]?.click();
    await fixture.whenStable();

    expect(scroll).toHaveBeenCalledWith({ block: 'end' });
    expect(shown(fixture).step).toBe('review');
    expect(find(fixture, '[role="status"]').textContent).toContain('In progress');
  });

  it('stops watching the marks when the section goes', async () => {
    const fixture: ComponentFixture<HomeTask> = await render();
    const observer: ObserverStub | null = ObserverStub.latest;

    fixture.destroy();

    expect(observer?.observed).toEqual([]);
  });
});
