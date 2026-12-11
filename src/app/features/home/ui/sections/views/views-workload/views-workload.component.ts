import { Component, inject, LOCALE_ID } from '@angular/core';
import {
  type CwHeatGridCellLabelContext,
  type CwHeatGridColumn,
  type CwHeatGridLabels,
  type CwHeatGridRow,
  CwHeatGrid,
  CwHeatGridChipDef,
  provideCwHeatGridLabels,
} from '@cadenway/ui/components/heat-grid';

import {
  demoDay,
  HOME_VIEWS_DAY_CAPACITY,
  HOME_VIEWS_TODAY_DAY,
  HOME_VIEWS_WORKLOAD_DAYS,
  HOME_VIEWS_WORKLOAD_ROWS,
  homeViewsHours,
  type HomeViewsWorkloadItem,
} from '../views.constants';

/**
 * Function workloadLabels
 *
 * @description
 * The texts of the demo workload in the build's language: headers, the level of each total and
 * the sentence each day cell starts with for assistive technology, such as "Hugo Dubois, Wednesday,
 * November 11: 10 h of 8 h, overloaded, 1 task".
 *
 * @returns {CwHeatGridLabels} The texts of the grid.
 */
function workloadLabels(): CwHeatGridLabels {
  const weekCapacity: string = homeViewsHours(
    HOME_VIEWS_DAY_CAPACITY * HOME_VIEWS_WORKLOAD_DAYS.length,
  );
  const tasksOf: (count: number) => string = (count: number): string =>
    count === 1
      ? $localize`:@@home.views.workload.tasks-one:${count}:count: task`
      : $localize`:@@home.views.workload.tasks-many:${count}:count: tasks`;
  const loadOf: (value: string, capacity: string | null) => string = (
    value: string,
    capacity: string | null,
  ): string =>
    capacity === null
      ? value
      : $localize`:@@home.views.workload.of-capacity:${value}:value: of ${capacity}:capacity:`;
  return {
    rowHeader: $localize`:@@home.views.workload.person:Person`,
    totalHeader: $localize`:@@home.views.workload.total:Total · ${weekCapacity}:capacity:`,
    available: $localize`:@@home.views.workload.available:Available`,
    high: $localize`:@@home.views.workload.high:High load`,
    over: $localize`:@@home.views.workload.overloaded:Overloaded`,
    placeholderNote: $localize`:@@home.views.workload.to-assign:To assign`,
    emptyCell: $localize`:@@home.views.workload.no-task-day:No task that day.`,
    emptyText: $localize`:@@home.views.workload.empty:Nobody is planned this week.`,
    loading: $localize`:@@home.views.workload.loading:Loading the workload`,
    more: (hidden: number): string => $localize`:@@home.views.workload.more:+${hidden}:count:`,
    moreLabel: (count: number): string =>
      $localize`:@@home.views.workload.more-label:Show the ${count}:count: tasks`,
    cell: (context: CwHeatGridCellLabelContext): string => {
      const { row, column }: CwHeatGridCellLabelContext = context;
      const load: string = loadOf(context.value, context.capacity);
      const level: string =
        context.level === 'over'
          ? $localize`:@@home.views.workload.cell-over:, overloaded`
          : context.level === 'high'
            ? $localize`:@@home.views.workload.cell-high:, high load`
            : '';
      if (context.count === 0) {
        return $localize`:@@home.views.workload.cell-empty:${row}:row:, ${column}:day:: no task`;
      }
      const tasks: string = tasksOf(context.count);
      return $localize`:@@home.views.workload.cell:${row}:row:, ${column}:day:: ${load}:load:${level}:level:, ${tasks}:tasks:`;
    },
    popoverTitle: (row: string, column: string): string => `${row} · ${column}`,
    popoverSum: loadOf,
    meter: (row: string, total: string, capacity: string): string =>
      $localize`:@@home.views.workload.meter:Workload of ${row}:row:: ${total}:total: of ${capacity}:capacity:`,
    moveStart: $localize`:@@home.views.workload.move-start:Moving: choose a cell with the arrow keys, Enter to drop, Escape to cancel.`,
    moveDone: (row: string, column: string): string =>
      $localize`:@@home.views.workload.move-done:Dropped in ${row}:row: · ${column}:day:.`,
    moveCancel: $localize`:@@home.views.workload.move-cancel:Move cancelled.`,
  };
}

/**
 * Function workloadColumnsIn
 *
 * @description
 * Builds the day columns of the workload in the page's locale: the short weekday over the day of
 * the month, the full date for assistive technology and the popover, today marked.
 *
 * @param {string} locale - The locale of the page.
 * @returns {readonly CwHeatGridColumn[]} The columns, Monday to Friday.
 */
function workloadColumnsIn(locale: string): readonly CwHeatGridColumn[] {
  const full: Intl.DateTimeFormat = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  const weekday: Intl.DateTimeFormat = new Intl.DateTimeFormat(locale, { weekday: 'short' });
  return HOME_VIEWS_WORKLOAD_DAYS.map((day: number): CwHeatGridColumn => {
    const date: Date = demoDay(day);
    return {
      key: String(day),
      label: full.format(date),
      caption: weekday.format(date),
      short: String(day),
      current: day === HOME_VIEWS_TODAY_DAY,
    };
  });
}

/**
 * Component HomeViewsWorkload
 *
 * @description
 * The workload view of the views demo: the team's planned hours for the week of November 9 in a
 * `cw-heat-grid`, one row per person, one column per weekday, a total against the week's
 * capacity. A day past 8 hours shows as overloaded. Each day lists the tasks behind its hours:
 * their keys in the cell, their titles and hours in the cell's popover. The grid brings its own
 * keyboard model, its popovers and its texts, translated here; dates follow the page's locale.
 *
 * The section loads this component only when the visitor opens the Workload tab, so the grid brick
 * stays out of the page's first chunks.
 */
@Component({
  selector: 'cw-home-views-workload',
  imports: [CwHeatGrid, CwHeatGridChipDef],
  providers: [provideCwHeatGridLabels(workloadLabels)],
  host: { class: 'block h-full' },
  templateUrl: './views-workload.component.html',
})
export class HomeViewsWorkload {
  // #region Properties
  /**
   * Property rows
   *
   * @description
   * One row per person.
   *
   * @type {readonly CwHeatGridRow<HomeViewsWorkloadItem>[]}
   * @readonly
   */
  protected readonly rows: readonly CwHeatGridRow<HomeViewsWorkloadItem>[] =
    HOME_VIEWS_WORKLOAD_ROWS;

  /**
   * Property columns
   *
   * @description
   * The days of the week, in the page's locale.
   *
   * @type {readonly CwHeatGridColumn[]}
   * @readonly
   */
  protected readonly columns: readonly CwHeatGridColumn[] = workloadColumnsIn(inject(LOCALE_ID));

  /**
   * Property capacity
   *
   * @description
   * Hours a person can take a day.
   *
   * @type {number}
   * @readonly
   */
  protected readonly capacity: number = HOME_VIEWS_DAY_CAPACITY;

  /**
   * Property hours
   *
   * @description
   * Writes a number of hours, for the cells, the totals and the capacities.
   *
   * @type {(value: number) => string}
   * @readonly
   */
  protected readonly hours: (value: number) => string = homeViewsHours;

  /**
   * Property workloadLabel
   *
   * @description
   * Accessible name of the grid.
   *
   * @type {string}
   * @readonly
   */
  protected readonly workloadLabel: string = $localize`:@@home.views.workload.label:Team workload, week of November 9`;
  // #endregion
}
