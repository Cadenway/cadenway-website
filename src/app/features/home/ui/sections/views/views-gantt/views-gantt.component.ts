import { Component, inject, LOCALE_ID } from '@angular/core';
import { CwAvatar } from '@cadenway/ui/components/avatar';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorArrowsOutLineHorizontalBold,
  phosphorCaretDownBold,
  phosphorCaretLeftBold,
  phosphorCaretRightBold,
  phosphorFlowArrowBold,
  phosphorMagnifyingGlassMinusBold,
  phosphorMagnifyingGlassPlusBold,
} from '@ng-icons/phosphor-icons/bold';
import { phosphorCaretRightFill } from '@ng-icons/phosphor-icons/fill';

import { SAMPLE_STATUS_LABELS } from '../../../../constants/sample-workspace/sample-workspace.constants';
import { HomeAppWindow } from '../../../components/app-window/app-window.component';
import { HomeSpaceHeader } from '../../../components/space-header/space-header.component';
import {
  GANTT_DAY_WIDTH,
  GANTT_DAYS,
  GANTT_LINKS,
  GANTT_MILESTONES,
  GANTT_NARROW_SCROLL,
  GANTT_PERIOD,
  GANTT_ROWS,
  GANTT_TODAY,
  type GanttDay,
  type GanttLink,
  type GanttMonth,
  type GanttRow,
} from './views-gantt.constants';

/**
 * Component HomeViewsGantt
 *
 * @description
 * Sprint 14 in the Gantt view, drawn at the application's real size: its window, 1440 by 820 px,
 * the names of the tasks beside a scale of one column per day, their bars, the milestones, the
 * current day and the dependencies. It goes inside a `cw-home-drawing` and holds no behavior.
 *
 * The bars and the lines grow each time the drawing goes from hidden to shown, so when its view is
 * chosen: an animation starts when its element is displayed, and no script is needed.
 *
 * Below 760 px, where the caller shows a part of the window only, the column of names is narrower,
 * without the codes and the durations, and the time scale is scrolled to the start of November, so
 * this part holds the names, the current day and the first bars.
 */
@Component({
  selector: 'cw-home-views-gantt',
  imports: [CwAvatar, CwStatusIcon, HomeAppWindow, HomeSpaceHeader, NgIcon],
  providers: [
    provideIcons({
      phosphorArrowsOutLineHorizontalBold,
      phosphorCaretDownBold,
      phosphorCaretLeftBold,
      phosphorCaretRightBold,
      phosphorCaretRightFill,
      phosphorFlowArrowBold,
      phosphorMagnifyingGlassMinusBold,
      phosphorMagnifyingGlassPlusBold,
    }),
  ],
  host: {
    class: 'block size-full [--gantt-names:288px] max-[760px]:[--gantt-names:176px]',
    '[style.--gantt-scroll.px]': 'narrowScroll',
  },
  templateUrl: './views-gantt.component.html',
})
export class HomeViewsGantt {
  // #region Properties
  /**
   * Property localeId
   *
   * @description
   * Locale id of the build, which writes the dates.
   *
   * @type {string}
   * @readonly
   */
  private readonly localeId: string = inject(LOCALE_ID);

  /**
   * Property period
   *
   * @description
   * Period on screen, such as `Oct 26 – Nov 29, 2026`. `Intl` puts thin spaces around the
   * dash, the application plain ones.
   *
   * @type {string}
   * @readonly
   */
  protected readonly period: string = this.dateFormat({
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
    .formatRange(Date.parse(GANTT_PERIOD.start), Date.parse(GANTT_PERIOD.end))
    .replaceAll('\u2009', ' ');

  /**
   * Property months
   *
   * @description
   * Months in view.
   *
   * @type {readonly GanttMonth[]}
   * @readonly
   */
  protected readonly months: readonly GanttMonth[] = this.monthsInView();

  /**
   * Property days
   *
   * @description
   * Days in view.
   *
   * @type {readonly GanttDay[]}
   * @readonly
   */
  protected readonly days: readonly GanttDay[] = GANTT_DAYS;

  /**
   * Property weekdays
   *
   * @description
   * Initial of each day in view.
   *
   * @type {readonly string[]}
   * @readonly
   */
  protected readonly weekdays: readonly string[] = GANTT_DAYS.map((day: GanttDay) =>
    this.dateFormat({ weekday: 'narrow' }).format(Date.parse(day.date)),
  );

  /**
   * Property milestones
   *
   * @description
   * Lines of the milestones.
   *
   * @type {readonly number[]}
   * @readonly
   */
  protected readonly milestones: readonly number[] = GANTT_MILESTONES;

  /**
   * Property today
   *
   * @description
   * Line of the current day.
   *
   * @type {number}
   * @readonly
   */
  protected readonly today: number = GANTT_TODAY;

  /**
   * Property rows
   *
   * @description
   * Tasks in view.
   *
   * @type {readonly GanttRow[]}
   * @readonly
   */
  protected readonly rows: readonly GanttRow[] = GANTT_ROWS;

  /**
   * Property links
   *
   * @description
   * Dependencies in view.
   *
   * @type {readonly GanttLink[]}
   * @readonly
   */
  protected readonly links: readonly GanttLink[] = GANTT_LINKS;

  /**
   * Property narrowScroll
   *
   * @description
   * How far the scale is scrolled below 760 px.
   *
   * @type {number}
   * @readonly
   */
  protected readonly narrowScroll: number = -GANTT_NARROW_SCROLL;

  /**
   * Property triageLabel
   *
   * @description
   * Name of the closed group.
   *
   * @type {string}
   * @readonly
   */
  protected readonly triageLabel: string = SAMPLE_STATUS_LABELS.triage;

  /**
   * Property progressLabel
   *
   * @description
   * Name of the open group.
   *
   * @type {string}
   * @readonly
   */
  protected readonly progressLabel: string = SAMPLE_STATUS_LABELS.progress;
  // #endregion

  // #region Methods
  /**
   * Method dateFormat
   *
   * @description
   * Formatter of plain dates in the page's language, in UTC so no time zone moves a day.
   *
   * @param {Intl.DateTimeFormatOptions} options - What to write of the date.
   * @returns {Intl.DateTimeFormat} The formatter.
   */
  private dateFormat(options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
    return new Intl.DateTimeFormat(this.localeId, { ...options, timeZone: 'UTC' });
  }

  /**
   * Method monthsInView
   *
   * @description
   * Groups the days in view by month.
   *
   * @returns {readonly GanttMonth[]} The months, in order.
   */
  private monthsInView(): readonly GanttMonth[] {
    const format: Intl.DateTimeFormat = this.dateFormat({ month: 'long', year: 'numeric' });
    const widths: Map<string, number> = new Map<string, number>();
    for (const day of GANTT_DAYS) {
      const label: string = format.format(Date.parse(day.date));
      widths.set(label, (widths.get(label) ?? 0) + GANTT_DAY_WIDTH);
    }
    return Array.from(widths, ([label, width]: [string, number]) => ({ label, width }));
  }
  // #endregion
}
