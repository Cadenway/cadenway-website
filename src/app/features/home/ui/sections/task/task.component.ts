import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  type ElementRef,
  inject,
  signal,
  type Signal,
  viewChildren,
  type WritableSignal,
} from '@angular/core';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';

import { BrowserEnvironment, BrowserTimers } from '@core/browser';
import { HomeSectionHeading } from '../../components/section-heading/section-heading.component';
import { HomeTaskPanel } from './task-panel/task-panel.component';
import { TASK_STEPS, type TaskStep, type TaskStepKey } from './task.constants';

/**
 * Constant PASSED_AREA
 *
 * @description
 * Area in which a mark counts as passed: everything above the middle of the viewport, however far,
 * so that a mark enters it once on the way down, leaves it once on the way up and is never jumped
 * over.
 *
 * @type {string}
 */
const PASSED_AREA: string = '1000000px 0px -50% 0px';

/**
 * Constant ANNOUNCEMENT_LIFETIME
 *
 * @description
 * Time an announcement stays in the live region, in milliseconds: long enough to be read by a
 * screen reader, then removed so that the page does not hold the text twice.
 *
 * @type {number}
 */
const ANNOUNCEMENT_LIFETIME: number = 5000;

/**
 * Component HomeTask
 *
 * @description
 * The Task section (`#task`): task CAD-482 from To do to Done while its code advances. Four steps
 * say what happens, and the application's task panel, drawn under them, shows the result.
 *
 * `data-step` on the wrapper names the step that shows. Every state of the panel is in the
 * prerendered page and `styles.css` shows one of them from that attribute (`.site-story`), so the
 * drawing stays in a `@defer (hydrate never)` block and only the steps are live code. The page is
 * prerendered on In review, which a visitor without JavaScript keeps.
 *
 * On a wide enough screen with motion allowed, `styles.css` pins the steps and the panel while the
 * visitor scrolls along a tall track, and displays one mark per step in that track. A single
 * `IntersectionObserver` watches the marks: the step is the last one that passed the middle of the
 * viewport. Choosing a step then scrolls to its mark. Everywhere else (phones, reduced motion,
 * enlarged text, very low or tall windows) the marks are not displayed and choosing a step shows
 * it. The style sheet alone decides between the two modes: this component only looks at whether a
 * mark is displayed.
 *
 * Assistive technologies read the description of the current state in place of the drawing. A
 * change is announced only when the visitor chose the step, never while the page scrolls.
 */
@Component({
  selector: 'cw-home-task',
  imports: [CwStatusIcon, HomeSectionHeading, HomeTaskPanel],
  providers: [BrowserTimers],
  templateUrl: './task.component.html',
})
export class HomeTask {
  // #region Properties
  /**
   * Property browser
   *
   * @description
   * Gate to the browser window, whose `IntersectionObserver` watches the marks.
   *
   * @type {BrowserEnvironment}
   * @readonly
   */
  private readonly browser: BrowserEnvironment = inject(BrowserEnvironment);

  /**
   * Property timers
   *
   * @description
   * Removes the announcement after a while.
   *
   * @type {BrowserTimers}
   * @readonly
   */
  private readonly timers: BrowserTimers = inject(BrowserTimers);

  /**
   * Property destroyRef
   *
   * @description
   * Lifetime of the section: the observer stops with it.
   *
   * @type {DestroyRef}
   * @readonly
   */
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  /**
   * Property marks
   *
   * @description
   * The mark of each step along the track, in the order of the steps.
   *
   * @type {Signal<readonly ElementRef<HTMLElement>[]>}
   * @readonly
   */
  private readonly marks: Signal<readonly ElementRef<HTMLElement>[]> =
    viewChildren<ElementRef<HTMLElement>>('mark');

  /**
   * Property steps
   *
   * @description
   * The steps, in order.
   *
   * @type {readonly TaskStep[]}
   * @readonly
   */
  protected readonly steps: readonly TaskStep[] = TASK_STEPS;

  /**
   * Property position
   *
   * @description
   * Position of the step that shows.
   *
   * @type {WritableSignal<number>}
   * @readonly
   */
  protected readonly position: WritableSignal<number> = signal(
    TASK_STEPS.findIndex((step: TaskStep) => step.key === 'review'),
  );

  /**
   * Property current
   *
   * @description
   * The step that shows.
   *
   * @type {Signal<TaskStep>}
   * @readonly
   */
  protected readonly current: Signal<TaskStep> = computed(() => this.steps[this.position()]);

  /**
   * Property step
   *
   * @description
   * Status that names the step that shows, read by the styles.
   *
   * @type {Signal<TaskStepKey>}
   * @readonly
   */
  protected readonly step: Signal<TaskStepKey> = computed(() => this.current().key);

  /**
   * Property announcement
   *
   * @description
   * Text of the live region: the description of the step the visitor just chose, or nothing.
   *
   * @type {WritableSignal<string>}
   * @readonly
   */
  protected readonly announcement: WritableSignal<string> = signal('');
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Follows the marks once the browser has rendered the section.
   *
   * @constructor
   */
  public constructor() {
    afterNextRender(() => {
      this.follow();
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method choose
   *
   * @description
   * Shows a step the visitor chose, or scrolls to its mark when the scroll decides what shows, and
   * announces what the panel shows at that step.
   *
   * @param {number} position - Position of the step.
   */
  protected choose(position: number): void {
    const mark: HTMLElement = this.marks()[position].nativeElement;
    if (mark.offsetHeight > 0) mark.scrollIntoView({ block: 'end' });
    else this.position.set(position);
    this.timers.clear();
    this.announcement.set(this.steps[position].description);
    this.timers.timeout(() => {
      this.announcement.set('');
    }, ANNOUNCEMENT_LIFETIME);
  }

  /**
   * Method follow
   *
   * @description
   * Follows the scroll: the step that shows is the last one whose mark was passed. Marks that are
   * not displayed are never passed, so the step the visitor chose stays.
   */
  private follow(): void {
    const view: (Window & typeof globalThis) | null = this.browser.window as
      (Window & typeof globalThis) | null;
    if (view === null || typeof view.IntersectionObserver !== 'function') return;
    const passed: Set<Element> = new Set<Element>();
    const observer: IntersectionObserver = new view.IntersectionObserver(
      (entries: IntersectionObserverEntry[]) => {
        for (const entry of entries) {
          if (entry.isIntersecting) passed.add(entry.target);
          else passed.delete(entry.target);
        }
        if (passed.size > 0) this.position.set(passed.size - 1);
      },
      { rootMargin: PASSED_AREA },
    );
    for (const mark of this.marks()) observer.observe(mark.nativeElement);
    this.destroyRef.onDestroy(() => {
      observer.disconnect();
    });
  }
  // #endregion
}
