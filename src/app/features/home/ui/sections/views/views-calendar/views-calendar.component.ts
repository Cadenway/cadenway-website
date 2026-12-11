import { Component } from '@angular/core';
import {
  type CwCalendarSpan,
  CwCalendarItemDef,
  CwCalendarView,
  type CwCalendarViewProvidedLabels,
  provideCwCalendarViewLabels,
} from '@cadenway/ui/components/calendar-view';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';

import {
  demoDay,
  HOME_VIEWS_CALENDAR_ENTRIES,
  HOME_VIEWS_TODAY_DAY,
  type HomeViewsCalendarEntry,
} from '../views.constants';

/**
 * Function calendarLabels
 *
 * @description
 * The texts of the demo calendar in the build's language. The calendar is read-only, so the texts
 * of creating and moving entries are never shown, but every text a visitor or a screen reader may
 * meet has a translation.
 *
 * @returns {CwCalendarViewProvidedLabels} The texts of the calendar.
 */
function calendarLabels(): CwCalendarViewProvidedLabels {
  const count: string = '{count}';
  const date: string = '{date}';
  const from: string = '{from}';
  const to: string = '{to}';
  const item: string = '{item}';
  return {
    ariaLabel: $localize`:@@home.views.calendar.label:Sprint 14 as a calendar`,
    today: $localize`:@@home.views.calendar.today:Today`,
    previousMonth: $localize`:@@home.views.calendar.previous-month:Previous month`,
    nextMonth: $localize`:@@home.views.calendar.next-month:Next month`,
    previousWeek: $localize`:@@home.views.calendar.previous-week:Previous week`,
    nextWeek: $localize`:@@home.views.calendar.next-week:Next week`,
    views: $localize`:@@home.views.calendar.views:View`,
    month: $localize`:@@home.views.calendar.month:Month`,
    week: $localize`:@@home.views.calendar.week:Week`,
    unscheduled: $localize`:@@home.views.calendar.unscheduled:No date`,
    allDay: $localize`:@@home.views.calendar.all-day:All day`,
    hour: $localize`:@@home.views.calendar.hour:Hour`,
    moreOne: $localize`:@@home.views.calendar.more-one:+${count}:count: other`,
    moreOther: $localize`:@@home.views.calendar.more-other:+${count}:count: others`,
    countOne: $localize`:@@home.views.calendar.count-one:${count}:count: task`,
    countOther: $localize`:@@home.views.calendar.count-other:${count}:count: tasks`,
    createOn: $localize`:@@home.views.calendar.create-on:Add a task on ${date}:date:`,
    addOn: $localize`:@@home.views.calendar.add-on:Add a task on ${date}:date:`,
    close: $localize`:@@home.views.calendar.close:Close`,
    weekGrid: $localize`:@@home.views.calendar.week-grid:Week of ${from}:from: to ${to}:to:`,
    range: $localize`:@@home.views.calendar.range:${item}:item:, from ${from}:from: to ${to}:to:`,
    grabbed: $localize`:@@home.views.calendar.grabbed:${item}:item: grabbed. Arrows to choose the day, Space to drop, Escape to cancel.`,
    moved: $localize`:@@home.views.calendar.moved:${item}:item: moved to ${date}:date:`,
    cancelled: $localize`:@@home.views.calendar.cancelled:Move cancelled.`,
    loading: $localize`:@@home.views.calendar.loading:Loading the calendar`,
    scheduled: $localize`:@@home.views.calendar.scheduled:${item}:item: rescheduled. Due: ${date}:date:.`,
    navigation: $localize`:@@home.views.calendar.navigation:Calendar navigation`,
  };
}

/**
 * Component HomeViewsCalendar
 *
 * @description
 * The calendar view of the views demo: November 2026 in a read-only `cw-calendar-view` month grid,
 * each task on its due date with its status icon, and the sprint demo. Today is fixed to the
 * demo's Tuesday, November 10, never the real date; the visitor can still browse months, as in the
 * product. Dates and day names follow the locale the section provides. The grid keeps a readable
 * width on a phone, where the panel scrolls sideways, so every entry shows its task name.
 *
 * The section loads this component only when the visitor opens the Calendar tab, so the calendar
 * brick stays out of the page's first chunks.
 */
@Component({
  selector: 'cw-home-views-calendar',
  imports: [CwCalendarItemDef, CwCalendarView, CwStatusIcon],
  providers: [provideCwCalendarViewLabels(calendarLabels)],
  host: { class: 'block h-full min-w-280' },
  templateUrl: './views-calendar.component.html',
})
export class HomeViewsCalendar {
  // #region Properties
  /**
   * Property entries
   *
   * @description
   * Entries of the calendar.
   *
   * @type {readonly HomeViewsCalendarEntry[]}
   * @readonly
   */
  protected readonly entries: readonly HomeViewsCalendarEntry[] = HOME_VIEWS_CALENDAR_ENTRIES;

  /**
   * Property today
   *
   * @description
   * The demo's today, which is also the day the calendar opens on.
   *
   * @type {Date}
   * @readonly
   */
  protected readonly today: Date = demoDay(HOME_VIEWS_TODAY_DAY);
  // #endregion

  // #region Methods
  /**
   * Method idOf
   *
   * @description
   * Identifies an entry.
   *
   * @param {HomeViewsCalendarEntry} entry - The entry.
   * @returns {string} Its stable key.
   */
  protected idOf(entry: HomeViewsCalendarEntry): string {
    return entry.id;
  }

  /**
   * Method labelOf
   *
   * @description
   * Names an entry.
   *
   * @param {HomeViewsCalendarEntry} entry - The entry.
   * @returns {string} Its text.
   */
  protected labelOf(entry: HomeViewsCalendarEntry): string {
    return entry.label;
  }

  /**
   * Method spanOf
   *
   * @description
   * Places an entry on its day, as an all-day item.
   *
   * @param {HomeViewsCalendarEntry} entry - The entry.
   * @returns {CwCalendarSpan} Its single day.
   */
  protected spanOf(entry: HomeViewsCalendarEntry): CwCalendarSpan {
    return { start: entry.date, end: entry.date, allDay: true };
  }
  // #endregion
}
