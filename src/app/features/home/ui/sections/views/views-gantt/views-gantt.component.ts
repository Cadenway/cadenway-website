import { Component, DestroyRef, inject, signal, type WritableSignal } from '@angular/core';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';
import {
  CwTimeline,
  type CwTimelineItem,
  type CwTimelineLabels,
  CwTimelineNameDef,
  type CwTimelineRange,
  type CwTimelineScale,
  provideCwTimelineLabels,
} from '@cadenway/ui/components/timeline';

import { BrowserEnvironment } from '@core/browser';

import {
  demoDay,
  HOME_VIEWS_GANTT_FIRST_DAY,
  HOME_VIEWS_GANTT_ITEMS,
  HOME_VIEWS_GANTT_LAST_DAY,
  HOME_VIEWS_TODAY_DAY,
} from '../views.constants';

/**
 * Constant MILLISECONDS_PER_DAY
 *
 * @description
 * Length of a day, to count the days a bar covers.
 *
 * @type {number}
 */
const MILLISECONDS_PER_DAY: number = 86_400_000;

/**
 * Constant NAME_WIDTH
 *
 * @description
 * Width of the name column in pixels, where the task key and the title hold on one line.
 *
 * @type {number}
 */
const NAME_WIDTH: number = 240;

/**
 * Constant PHONE_NAME_WIDTH
 *
 * @description
 * Width of the name column on a phone, in pixels: the key is hidden and every demo title holds
 * in full on the two lines a 36 px timeline row fits, leaving the bars the rest of the window.
 *
 * @type {number}
 */
const PHONE_NAME_WIDTH: number = 168;

/**
 * Constant NARROW_QUERY
 *
 * @description
 * Media query of the phone layout of the demo window, where the name column narrows.
 *
 * @type {string}
 */
const NARROW_QUERY: string = '(max-width: 760px)';

/**
 * Function daysCovered
 *
 * @description
 * Counts the days from a first to a last day, both included; rounding absorbs a daylight saving
 * change between two local midnights.
 *
 * @param {Date} start - First day.
 * @param {Date} end - Last day.
 * @returns {number} The number of days, 1 for a single day.
 */
function daysCovered(start: Date, end: Date): number {
  return Math.round((end.getTime() - start.getTime()) / MILLISECONDS_PER_DAY) + 1;
}

/**
 * Function scheduleText
 *
 * @description
 * Writes the dates a bar covers in words, such as "from Wednesday, November 4 to Thursday,
 * November 12", or the day alone for a milestone. The timeline reads it in each bar's accessible
 * name, since the bars only place the dates.
 *
 * @param {Date} start - First day.
 * @param {Date} end - Last day.
 * @param {string} locale - Locale of the dates, the one the section provides.
 * @returns {string} The dates in words.
 */
function scheduleText(start: Date, end: Date, locale: string): string {
  const format: Intl.DateTimeFormat = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  const first: string = format.format(start);
  const last: string = format.format(end);
  return daysCovered(start, end) === 1
    ? last
    : $localize`:@@home.views.gantt.schedule:from ${first}:start: to ${last}:end:`;
}

/**
 * Function moveText
 *
 * @description
 * Writes the dates and the length of a bar while it moves. The demo is read-only, so the text is
 * never shown; it is translated for completeness.
 *
 * @param {Date} start - First day.
 * @param {Date} end - Last day.
 * @param {string} locale - Locale of the dates.
 * @returns {string} The dates and the number of days.
 */
function moveText(start: Date, end: Date, locale: string): string {
  const format: Intl.DateTimeFormat = new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
  });
  const first: string = format.format(start);
  const last: string = format.format(end);
  const days: number = daysCovered(start, end);
  return $localize`:@@home.views.gantt.move:${first}:start: → ${last}:end: · ${days}:days: d`;
}

/**
 * Function scaleName
 *
 * @description
 * Names a scale of the timeline.
 *
 * @param {CwTimelineScale} scale - The scale.
 * @returns {string} Its translated name.
 */
function scaleName(scale: CwTimelineScale): string {
  switch (scale) {
    case 'day':
      return $localize`:@@home.views.gantt.scale-day:Day`;
    case 'week':
      return $localize`:@@home.views.gantt.scale-week:Week`;
    case 'month':
      return $localize`:@@home.views.gantt.scale-month:Month`;
  }
}

/**
 * Function ganttLabels
 *
 * @description
 * The texts of the demo Gantt in the build's language. The timeline is read-only, so the texts of
 * moving bars are never shown, but every text a visitor or a screen reader may meet has a
 * translation.
 *
 * @returns {Required<CwTimelineLabels>} The texts of the timeline.
 */
function ganttLabels(): Required<CwTimelineLabels> {
  return {
    range: scheduleText,
    move: moveText,
    nameHeader: $localize`:@@home.views.gantt.task:Task`,
    undatedLabel: $localize`:@@home.views.gantt.undated:No date`,
    scheduleLabel: $localize`:@@home.views.gantt.schedule-button:Schedule`,
    week: (week: number): string => $localize`:@@home.views.gantt.week:Week ${week}:week:`,
    weekShort: (week: number): string => $localize`:@@home.views.gantt.week-short:W${week}:week:`,
    late: (count: number): string => $localize`:@@home.views.gantt.late:${count}:count: d late`,
    lateLong: (count: number): string =>
      count > 1
        ? $localize`:@@home.views.gantt.late-long:${count}:count: days late`
        : $localize`:@@home.views.gantt.late-long-one:${count}:count: day late`,
    conflict: (predecessor: string): string =>
      $localize`:@@home.views.gantt.conflict:starts before the end of ${predecessor}:task:`,
    conflictAnnounce: (successor: string, predecessor: string): string =>
      $localize`:@@home.views.gantt.conflict-announce:Conflict: ${successor}:successor: starts before the end of ${predecessor}:predecessor:`,
    milestone: (label: string, date: string): string =>
      $localize`:@@home.views.gantt.milestone:Milestone ${label}:name:, ${date}:date:`,
    moved: (name: string, range: string): string =>
      $localize`:@@home.views.gantt.moved:${name}:name:: ${range}:range:`,
    scale: (scale: CwTimelineScale): string => {
      const word: string = scaleName(scale).toLocaleLowerCase();
      return $localize`:@@home.views.gantt.scale-announce:Scale: ${word}:scale:`;
    },
    zoom: (percent: number): string =>
      $localize`:@@home.views.gantt.zoom-announce:Zoom: ${percent}:percent:%`,
    percent: (value: number): string => $localize`:@@home.views.gantt.percent:${value}:value:%`,
    durationHeader: $localize`:@@home.views.gantt.duration-header:Duration`,
    duration: (days: number): string => $localize`:@@home.views.gantt.duration:${days}:days: d`,
    milestoneDuration: $localize`:@@home.views.gantt.milestone-duration:Milestone`,
    undatedDuration: '—',
    reveal: (name: string, range: string): string =>
      $localize`:@@home.views.gantt.reveal:Show ${name}:name: (${range}:range:)`,
    fitted: (count: number): string =>
      count > 1
        ? $localize`:@@home.views.gantt.fitted:View fitted to the ${count}:count: dated tasks`
        : $localize`:@@home.views.gantt.fitted-one:View fitted to the dated task`,
    loading: $localize`:@@home.views.gantt.loading:Loading the Gantt chart`,
    empty: $localize`:@@home.views.gantt.empty:No task in this sprint.`,
  };
}

/**
 * Component HomeViewsGantt
 *
 * @description
 * The Gantt view of the views demo: the sprint's tasks as bars on a read-only `cw-timeline`, day
 * scale, from Monday November 2 to Sunday November 15, then the feature-freeze milestone. Today is
 * fixed to the demo's Tuesday, November 10. Each name cell shows the status icon, the task key and
 * the title; on a phone the column narrows, the key hides and the title wraps on two lines. The
 * timeline names every bar with its dates in words for assistive technology.
 *
 * The section loads this component only when the visitor opens the Gantt tab, so the timeline brick
 * stays out of the page's first chunks.
 */
@Component({
  selector: 'cw-home-views-gantt',
  imports: [CwStatusIcon, CwTimeline, CwTimelineNameDef],
  providers: [provideCwTimelineLabels(ganttLabels)],
  host: { class: 'block h-full' },
  templateUrl: './views-gantt.component.html',
})
export class HomeViewsGantt {
  // #region Properties
  /**
   * Property items
   *
   * @description
   * Bars and milestone of the timeline.
   *
   * @type {readonly CwTimelineItem[]}
   * @readonly
   */
  protected readonly items: readonly CwTimelineItem[] = HOME_VIEWS_GANTT_ITEMS;

  /**
   * Property range
   *
   * @description
   * The two weeks the timeline shows.
   *
   * @type {CwTimelineRange}
   * @readonly
   */
  protected readonly range: CwTimelineRange = {
    start: demoDay(HOME_VIEWS_GANTT_FIRST_DAY),
    end: demoDay(HOME_VIEWS_GANTT_LAST_DAY),
  };

  /**
   * Property today
   *
   * @description
   * The demo's today, marked on the timeline.
   *
   * @type {Date}
   * @readonly
   */
  protected readonly today: Date = demoDay(HOME_VIEWS_TODAY_DAY);

  /**
   * Property nameColumnWidth
   *
   * @description
   * Width of the name column in pixels: 240, or 168 on a phone, where titles wrap on two lines.
   * Follows the viewport across the 760 px breakpoint, as when a phone rotates, in the
   * browser only: the view is never prerendered.
   *
   * @type {WritableSignal<number>}
   * @readonly
   */
  protected readonly nameColumnWidth: WritableSignal<number> = signal(NAME_WIDTH);

  /**
   * Property ganttLabel
   *
   * @description
   * Accessible name of the timeline.
   *
   * @type {string}
   * @readonly
   */
  protected readonly ganttLabel: string = $localize`:@@home.views.gantt.label:Sprint 14 as a Gantt chart`;
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Sizes the name column for the viewport and resizes it whenever the viewport crosses the phone
   * breakpoint, until the view closes.
   *
   * @constructor
   */
  public constructor() {
    const query: MediaQueryList | null = inject(BrowserEnvironment).mediaQuery(NARROW_QUERY);
    if (query === null) return;
    this.nameColumnWidth.set(query.matches ? PHONE_NAME_WIDTH : NAME_WIDTH);
    const listener: (event: MediaQueryListEvent) => void = (event) => {
      this.nameColumnWidth.set(event.matches ? PHONE_NAME_WIDTH : NAME_WIDTH);
    };
    query.addEventListener('change', listener);
    inject(DestroyRef).onDestroy(() => {
      query.removeEventListener('change', listener);
    });
  }
  // #endregion
}
