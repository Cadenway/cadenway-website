import { Component, inject, LOCALE_ID } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorCheckBold } from '@ng-icons/phosphor-icons/bold';

import {
  PLAN_CATALOG,
  type PlanKey,
  type PlanLimits,
  type PlanOffer,
} from '../../../../constants/plan-catalog/plan-catalog.constants';
import {
  formatCount,
  formatRatio,
  formatRetention,
  formatStorage,
} from '../../../../utils/pricing-format/pricing-format.utils';
import {
  PLAN_COMPARISON,
  UPTIME_COMMITMENT_RATIO,
  type ComparisonCell,
  type ComparisonGroup,
  type ComparisonRow,
} from '../pricing.constants';

/**
 * Interface ComparisonCellView
 *
 * @description
 * A comparison cell ready to display: a check mark, a dash, or a written value.
 */
export interface ComparisonCellView {
  // #region Properties
  /**
   * Property plan
   *
   * @description
   * Plan of the cell's column.
   *
   * @type {PlanKey}
   * @readonly
   */
  readonly plan: PlanKey;

  /**
   * Property kind
   *
   * @description
   * How the cell reads: included, not included, or a written value.
   *
   * @type {'included' | 'excluded' | 'text'}
   * @readonly
   */
  readonly kind: 'included' | 'excluded' | 'text';

  /**
   * Property text
   *
   * @description
   * The written value, empty for the other kinds.
   *
   * @type {string}
   * @readonly
   */
  readonly text: string;
  // #endregion
}

/**
 * Interface ComparisonRowView
 *
 * @description
 * A comparison row ready to display.
 */
export interface ComparisonRowView {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable id of the row.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property label
   *
   * @description
   * Translated row header.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property cells
   *
   * @description
   * One cell per plan, from the smallest plan to the largest.
   *
   * @type {readonly ComparisonCellView[]}
   * @readonly
   */
  readonly cells: readonly ComparisonCellView[];
  // #endregion
}

/**
 * Interface ComparisonGroupView
 *
 * @description
 * A comparison row group ready to display.
 */
export interface ComparisonGroupView {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable id of the group.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property label
   *
   * @description
   * Translated group header.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property rows
   *
   * @description
   * Rows of the group.
   *
   * @type {readonly ComparisonRowView[]}
   * @readonly
   */
  readonly rows: readonly ComparisonRowView[];
  // #endregion
}

/**
 * Component HomePricingComparison
 *
 * @description
 * The static end of the pricing section: "Compare plans" (`#security`, the footer's Security link)
 * and the price note. The comparison is an ARIA table (`role="table"`) with a column header per
 * plan, row groups (Team, Security, API and support) and a row header per row; a check mark or a
 * dash is hidden from assistive technology and replaced by "Included" or "Not included". The
 * table keeps its width on narrow screens inside a horizontal scroll container that is a named,
 * keyboard-focusable region. Values come from `PLAN_COMPARISON` and `PLAN_CATALOG`, written in the
 * locale of the build. The component holds no behavior and is meant to hydrate never.
 */
@Component({
  selector: 'cw-home-pricing-comparison',
  imports: [NgIcon],
  providers: [provideIcons({ phosphorCheckBold })],
  templateUrl: './pricing-comparison.component.html',
})
export class HomePricingComparison {
  // #region Properties
  /**
   * Property localeId
   *
   * @description
   * Locale id of the build, which formats the limits.
   *
   * @type {string}
   * @readonly
   */
  private readonly localeId: string = inject(LOCALE_ID);

  /**
   * Property plans
   *
   * @description
   * The plans of the columns, from the smallest to the largest.
   *
   * @type {readonly PlanOffer[]}
   * @readonly
   */
  protected readonly plans: readonly PlanOffer[] = [
    PLAN_CATALOG.free,
    PLAN_CATALOG.team,
    PLAN_CATALOG.enterprise,
  ];

  /**
   * Property rowClass
   *
   * @description
   * Grid of a table row: a wider row header, then one column per plan.
   *
   * @type {string}
   * @readonly
   */
  protected readonly rowClass: string =
    'grid grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))] border-b border-line';

  /**
   * Property cellClass
   *
   * @description
   * Classes of a row header or a cell.
   *
   * @type {string}
   * @readonly
   */
  protected readonly cellClass: string =
    'flex min-h-12 items-center gap-2 py-2.5 pr-4 leading-[1.4]';

  /**
   * Property groups
   *
   * @description
   * The row groups of the table, written in the language of the build.
   *
   * @type {readonly ComparisonGroupView[]}
   * @readonly
   */
  protected readonly groups: readonly ComparisonGroupView[] = PLAN_COMPARISON.map(
    (group: ComparisonGroup): ComparisonGroupView => ({
      id: group.id,
      label: group.label,
      rows: group.rows.map((row: ComparisonRow): ComparisonRowView => ({
        id: row.id,
        label: row.label,
        cells: this.plans.map((offer: PlanOffer): ComparisonCellView =>
          this.cellOf(row, offer.plan, row.cells[offer.plan]),
        ),
      })),
    }),
  );
  // #endregion

  // #region Methods
  /**
   * Method cellOf
   *
   * @description
   * Writes a cell: a `limit` cell reads the plan's catalog value of the row's limit, and shows a
   * dash when the plan publishes none.
   *
   * @param {ComparisonRow} row - The row of the cell.
   * @param {PlanKey} plan - The plan of the cell's column.
   * @param {ComparisonCell} cell - The cell definition.
   * @returns {ComparisonCellView} The cell to display.
   */
  private cellOf(row: ComparisonRow, plan: PlanKey, cell: ComparisonCell): ComparisonCellView {
    switch (cell.kind) {
      case 'included':
      case 'excluded':
        return { plan, kind: cell.kind, text: '' };
      case 'text':
        return { plan, kind: 'text', text: cell.text };
      case 'uptime':
        return { plan, kind: 'text', text: formatRatio(UPTIME_COMMITMENT_RATIO, this.localeId) };
      case 'limit': {
        const text: string | null =
          row.limit === undefined ? null : this.limitText(row.limit, PLAN_CATALOG[plan].limits);
        return text === null ? { plan, kind: 'excluded', text: '' } : { plan, kind: 'text', text };
      }
    }
  }

  /**
   * Method limitText
   *
   * @description
   * Writes a catalog limit in its unit: members and API calls grouped by thousands, storage in GB
   * or TB, the audit log retention in days or years.
   *
   * @param {keyof PlanLimits} limit - The limit to write.
   * @param {PlanLimits} limits - The plan's limits.
   * @returns {string | null} The written limit, `null` when the plan publishes none.
   */
  private limitText(limit: keyof PlanLimits, limits: PlanLimits): string | null {
    const value: number | null = limits[limit];
    if (value === null) return null;
    switch (limit) {
      case 'storageByteLimit':
        return formatStorage(value, this.localeId);
      case 'auditLogRetentionDays':
        return formatRetention(value, this.localeId);
      case 'seatLimit':
      case 'apiCallsPerMonth':
        return formatCount(value, this.localeId);
    }
  }
  // #endregion
}
