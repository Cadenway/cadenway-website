import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  type Signal,
  viewChild,
  type WritableSignal,
} from '@angular/core';
import { CwAvatar, CwAvatarGroup } from '@cadenway/ui/components/avatar';
import { CwButton } from '@cadenway/ui/components/button';
import { CwPriorityIcon } from '@cadenway/ui/components/priority-icon';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorChartBarHorizontalBold,
  phosphorChatsCircleBold,
  phosphorCheckSquareBold,
  phosphorFileTextBold,
  phosphorHouseBold,
  phosphorKanbanBold,
  phosphorListBulletsBold,
  phosphorMegaphoneBold,
  phosphorPulseBold,
  phosphorRocketBold,
  phosphorTrayBold,
} from '@ng-icons/phosphor-icons/bold';

import { BrowserEnvironment, BrowserTimers } from '@core/browser';
import {
  LIVE_CHANGES,
  LIVE_EARLIER_ACTIVITY,
  LIVE_GROUP_ORDER,
  LIVE_ONLINE,
  LIVE_PEOPLE,
  LIVE_SETTLED_STEP,
  LIVE_SHORTCUTS,
  LIVE_SPACES,
  LIVE_STATUS_LABELS,
  LIVE_STEP_MS,
  LIVE_STEPS,
  LIVE_TASKS,
  type LiveNavItem,
  type LivePerson,
  type LiveStatus,
  type LiveTask,
} from './live-window.constants';

/**
 * Interface LiveRow
 *
 * @description
 * A task of the list at the current step.
 */
interface LiveRow {
  // #region Properties
  /**
   * Property task
   *
   * @description
   * The task the row shows.
   *
   * @type {LiveTask}
   * @readonly
   */
  readonly task: LiveTask;

  /**
   * Property status
   *
   * @description
   * Status of the task at this step.
   *
   * @type {LiveStatus}
   * @readonly
   */
  readonly status: LiveStatus;

  /**
   * Property from
   *
   * @description
   * Status the icon morphs from, on the step a change is applied; null otherwise.
   *
   * @type {LiveStatus | null}
   * @readonly
   */
  readonly from: LiveStatus | null;

  /**
   * Property cursor
   *
   * @description
   * Teammate whose cursor sits on the row while they change it, or null.
   *
   * @type {LivePerson | null}
   * @readonly
   */
  readonly cursor: LivePerson | null;

  /**
   * Property people
   *
   * @description
   * Assignees of the task.
   *
   * @type {readonly LivePerson[]}
   * @readonly
   */
  readonly people: readonly LivePerson[];
  // #endregion
}

/**
 * Interface LiveGroup
 *
 * @description
 * A status group of the list at the current step.
 */
interface LiveGroup {
  // #region Properties
  /**
   * Property status
   *
   * @description
   * Status of the tasks of the group.
   *
   * @type {LiveStatus}
   * @readonly
   */
  readonly status: LiveStatus;

  /**
   * Property label
   *
   * @description
   * Translated status name.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property rows
   *
   * @description
   * Tasks of the group, in list order.
   *
   * @type {readonly LiveRow[]}
   * @readonly
   */
  readonly rows: readonly LiveRow[];
  // #endregion
}

/**
 * Interface LiveFeedEntry
 *
 * @description
 * An entry of the activity feed at the current step.
 */
interface LiveFeedEntry {
  // #region Properties
  /**
   * Property key
   *
   * @description
   * Stable identity of the entry across steps.
   *
   * @type {string}
   * @readonly
   */
  readonly key: string;

  /**
   * Property person
   *
   * @description
   * Teammate who acted.
   *
   * @type {LivePerson}
   * @readonly
   */
  readonly person: LivePerson;

  /**
   * Property text
   *
   * @description
   * Translated action, after the teammate's name.
   *
   * @type {string}
   * @readonly
   */
  readonly text: string;

  /**
   * Property time
   *
   * @description
   * Translated age of the entry.
   *
   * @type {string}
   * @readonly
   */
  readonly time: string;

  /**
   * Property fresh
   *
   * @description
   * Whether the entry appears on this step, which slides it in.
   *
   * @type {boolean}
   * @readonly
   */
  readonly fresh: boolean;
  // #endregion
}

/**
 * Component HomeLiveWindow
 *
 * @description
 * The app window of the hero (`figure`): a sidebar, a toolbar with the breadcrumb, view tabs, the
 * teammates online and a pause button, the sprint 14 list grouped by status and the activity feed.
 * Three status changes made by teammates replay in a loop of `LIVE_STEPS` steps, one step every
 * `LIVE_STEP_MS`: on an odd step the teammate's cursor sits on the row being changed, on the next
 * step the change is applied (the row moves to its new group and its icon morphs) and enters the
 * feed as "just now", then ages by the step duration.
 *
 * Everything but the pause button is decorative (`aria-hidden`); a visually hidden `figcaption`
 * describes the demo. The prerendered HTML and the first browser render show step 0. After
 * hydration, in the browser, the loop runs only while the figure is in the viewport and the pause
 * button is not pressed, and skips its ticks while the document is hidden. When the visitor asks to
 * reduce motion (at load or later), the timer stops and the window shows the settled step
 * `LIVE_SETTLED_STEP` (every change applied, no cursor, no icon morph, entries "3 min ago"), and
 * the pause button is hidden; the loop resumes from there if the preference is withdrawn. The pause
 * button carries `aria-pressed` and names the action it performs.
 */
@Component({
  selector: 'cw-home-live-window',
  imports: [CwAvatar, CwAvatarGroup, CwButton, CwPriorityIcon, CwStatusIcon, NgIcon],
  providers: [
    BrowserTimers,
    provideIcons({
      phosphorChartBarHorizontalBold,
      phosphorChatsCircleBold,
      phosphorCheckSquareBold,
      phosphorFileTextBold,
      phosphorHouseBold,
      phosphorKanbanBold,
      phosphorListBulletsBold,
      phosphorMegaphoneBold,
      phosphorPulseBold,
      phosphorRocketBold,
      phosphorTrayBold,
    }),
  ],
  templateUrl: './live-window.component.html',
})
export class HomeLiveWindow {
  // #region Properties
  /**
   * Property environment
   *
   * @description
   * Gate to the browser globals: the motion preference, the viewport observer and the document's
   * visibility.
   *
   * @type {BrowserEnvironment}
   * @readonly
   */
  private readonly environment: BrowserEnvironment = inject(BrowserEnvironment);

  /**
   * Property timers
   *
   * @description
   * The loop's interval, cleared with this component.
   *
   * @type {BrowserTimers}
   * @readonly
   */
  private readonly timers: BrowserTimers = inject(BrowserTimers);

  /**
   * Property destroyRef
   *
   * @description
   * Lifetime of the window, which disconnects its observer and media listener.
   *
   * @type {DestroyRef}
   * @readonly
   */
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  /**
   * Property figure
   *
   * @description
   * The window element, observed to run the loop only while it is in the viewport.
   *
   * @type {Signal<ElementRef<HTMLElement>>}
   * @readonly
   */
  private readonly figure: Signal<ElementRef<HTMLElement>> =
    viewChild.required<ElementRef<HTMLElement>>('figure');

  /**
   * Property step
   *
   * @description
   * Current step of the loop, from 0 to `LIVE_STEPS - 1`.
   *
   * @type {WritableSignal<number>}
   * @readonly
   */
  protected readonly step: WritableSignal<number> = signal<number>(0);

  /**
   * Property paused
   *
   * @description
   * Whether the visitor paused the loop with the pause button.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  protected readonly paused: WritableSignal<boolean> = signal<boolean>(false);

  /**
   * Property settled
   *
   * @description
   * Whether the window shows its settled step because the visitor asked to reduce motion.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  protected readonly settled: WritableSignal<boolean> = signal<boolean>(false);

  /**
   * Property inView
   *
   * @description
   * Whether the figure intersects the viewport, as last reported by its observer.
   *
   * @type {boolean}
   */
  private inView: boolean = false;

  /**
   * Property running
   *
   * @description
   * Whether the loop's interval is scheduled.
   *
   * @type {boolean}
   */
  private running: boolean = false;

  /**
   * Property shortcuts
   *
   * @description
   * Personal entries of the sidebar.
   *
   * @type {readonly LiveNavItem[]}
   * @readonly
   */
  protected readonly shortcuts: readonly LiveNavItem[] = LIVE_SHORTCUTS;

  /**
   * Property spaces
   *
   * @description
   * Spaces and lists of the sidebar.
   *
   * @type {readonly LiveNavItem[]}
   * @readonly
   */
  protected readonly spaces: readonly LiveNavItem[] = LIVE_SPACES;

  /**
   * Property online
   *
   * @description
   * Teammates shown online in the toolbar.
   *
   * @type {readonly LivePerson[]}
   * @readonly
   */
  protected readonly online: readonly LivePerson[] = LIVE_ONLINE.map((id) => LIVE_PEOPLE[id]);

  /**
   * Property onlineLabels
   *
   * @description
   * Translated presence word of the online avatars' tooltip.
   *
   * @type {{ readonly online: string }}
   * @readonly
   */
  protected readonly onlineLabels: { readonly online: string } = {
    online: $localize`:@@home.hero.online:online`,
  };

  /**
   * Property pauseLabel
   *
   * @description
   * Name of the pause button: the action a press performs.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly pauseLabel: Signal<string> = computed(() =>
    this.paused()
      ? $localize`:@@home.hero.resume:Resume the animation`
      : $localize`:@@home.hero.pause:Pause`,
  );

  /**
   * Property groups
   *
   * @description
   * The list at the current step, grouped by status, without empty groups. A change is pending on
   * step `2i + 1` (the teammate's cursor on the row) and applied from step `2i + 2` (the cursor
   * stays and the icon morphs from the previous status on that step only).
   *
   * @type {Signal<readonly LiveGroup[]>}
   * @readonly
   */
  protected readonly groups: Signal<readonly LiveGroup[]> = computed(() => {
    const step: number = this.step();
    const settled: boolean = this.settled();
    const rows: LiveRow[] = LIVE_TASKS.map((task) => {
      let status: LiveStatus = task.status;
      let from: LiveStatus | null = null;
      let cursor: LivePerson | null = null;
      for (const [index, change] of LIVE_CHANGES.entries()) {
        if (change.taskId !== task.id) continue;
        if (step >= 2 * index + 2) status = change.to;
        if (step === 2 * index + 2 && !settled) from = change.from;
        if (step === 2 * index + 1 || step === 2 * index + 2) cursor = LIVE_PEOPLE[change.who];
      }
      return {
        task,
        status,
        from,
        cursor,
        people: task.assignees.map((id) => LIVE_PEOPLE[id]),
      };
    });
    return LIVE_GROUP_ORDER.map((status) => ({
      status,
      label: LIVE_STATUS_LABELS[status],
      rows: rows.filter((row) => row.status === status),
    })).filter((group) => group.rows.length > 0);
  });

  /**
   * Property feed
   *
   * @description
   * The activity feed at the current step: the applied changes, newest first, aged by the step
   * duration (or "3 min ago" when settled), above the earlier entries.
   *
   * @type {Signal<readonly LiveFeedEntry[]>}
   * @readonly
   */
  protected readonly feed: Signal<readonly LiveFeedEntry[]> = computed(() => {
    const step: number = this.step();
    const settled: boolean = this.settled();
    const seconds: number = Math.round(LIVE_STEP_MS / 1000);
    const changes: LiveFeedEntry[] = LIVE_CHANGES.flatMap((change, index) => {
      if (step < 2 * index + 2) return [];
      const age: number = (step - (2 * index + 2)) * seconds;
      const status: string = LIVE_STATUS_LABELS[change.to];
      let time: string = $localize`:@@home.hero.feed.seconds-ago:${age}:SECONDS: s ago`;
      if (settled) time = $localize`:@@home.hero.feed.three-minutes-ago:3 min ago`;
      else if (age === 0) time = $localize`:@@home.hero.feed.just-now:just now`;
      return [
        {
          key: `change-${change.taskId}`,
          person: LIVE_PEOPLE[change.who],
          text: $localize`:@@home.hero.feed.moved:moved ${change.taskId}:TASK_ID: to ${status}:STATUS:`,
          time,
          fresh: age === 0 && !settled,
        },
      ];
    }).reverse();
    const earlier: LiveFeedEntry[] = LIVE_EARLIER_ACTIVITY.map((entry, index) => ({
      key: `earlier-${String(index)}`,
      person: LIVE_PEOPLE[entry.who],
      text: entry.text,
      time: entry.time,
      fresh: false,
    }));
    return [...changes, ...earlier];
  });
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * After the first browser render, follows the motion preference and the figure's visibility in
   * the viewport, which decide whether the loop runs. Prerender schedules nothing.
   *
   * @constructor
   */
  public constructor() {
    afterNextRender(() => {
      this.followMotionPreference();
      this.followViewport();
      this.sync();
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method togglePause
   *
   * @description
   * Pauses the loop, or resumes it from the step it stopped on.
   */
  protected togglePause(): void {
    this.paused.update((paused) => !paused);
    this.sync();
  }

  /**
   * Method followMotionPreference
   *
   * @description
   * Settles the window when the visitor asks to reduce motion, now or later, and lets the loop
   * resume when the preference is withdrawn.
   */
  private followMotionPreference(): void {
    const query: MediaQueryList | null = this.environment.mediaQuery(
      '(prefers-reduced-motion: reduce)',
    );
    if (query === null) return;
    if (query.matches) this.applyMotionPreference(true);
    const listener: (event: MediaQueryListEvent) => void = (event) => {
      this.applyMotionPreference(event.matches);
    };
    query.addEventListener('change', listener);
    this.destroyRef.onDestroy(() => {
      query.removeEventListener('change', listener);
    });
  }

  /**
   * Method applyMotionPreference
   *
   * @description
   * Settles the window on `LIVE_SETTLED_STEP` and stops the loop when motion is reduced, or lets
   * the loop run again from the step it shows.
   *
   * @param {boolean} reduce - Whether the visitor asks to reduce motion.
   */
  private applyMotionPreference(reduce: boolean): void {
    this.settled.set(reduce);
    if (reduce) this.step.set(LIVE_SETTLED_STEP);
    this.sync();
  }

  /**
   * Method followViewport
   *
   * @description
   * Observes the figure so the loop runs only while it intersects the viewport. A browser without
   * `IntersectionObserver` counts it as always in view.
   */
  private followViewport(): void {
    const view: (Window & typeof globalThis) | null = this.environment.window as
      (Window & typeof globalThis) | null;
    if (view === null || typeof view.IntersectionObserver !== 'function') {
      this.inView = true;
      return;
    }
    const observer: IntersectionObserver = new view.IntersectionObserver((entries) => {
      const latest: IntersectionObserverEntry | undefined = entries.at(-1);
      if (latest === undefined) return;
      this.inView = latest.isIntersecting;
      this.sync();
    });
    observer.observe(this.figure().nativeElement);
    this.destroyRef.onDestroy(() => {
      observer.disconnect();
    });
  }

  /**
   * Method sync
   *
   * @description
   * Starts the loop's interval when the figure is in view, not paused and not settled, and stops
   * it otherwise.
   */
  private sync(): void {
    const run: boolean = this.inView && !this.paused() && !this.settled();
    if (run === this.running) return;
    this.running = run;
    this.timers.clear();
    if (run) {
      this.timers.interval(() => {
        this.tick();
      }, LIVE_STEP_MS);
    }
  }

  /**
   * Method tick
   *
   * @description
   * Advances the loop by one step, unless the document is hidden.
   */
  private tick(): void {
    if (this.environment.window?.document.hidden === true) return;
    this.step.update((step) => (step + 1) % LIVE_STEPS);
  }
  // #endregion
}
