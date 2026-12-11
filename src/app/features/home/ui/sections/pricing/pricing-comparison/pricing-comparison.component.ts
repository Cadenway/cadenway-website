import { Component, inject, LOCALE_ID } from '@angular/core';
import {
  CwTable,
  CwTableBody,
  CwTableCell,
  CwTableContainer,
  CwTableHead,
  CwTableHeader,
  CwTableRow,
} from '@cadenway/ui/components/table';

import {
  formatAmount,
  formatCount,
  formatRatio,
  formatRetention,
  formatStorage,
} from '../../../../utils/pricing-format/pricing-format.utils';
import {
  COMPARED_PRODUCTS,
  COMPARISON_READ_ON,
  COMPARISON_SOURCES,
  COMPETITOR_COMPARISON,
  type ComparedProduct,
  type ComparisonCell,
  type ComparisonRow,
  type ComparisonSource,
} from '../pricing.constants';

/**
 * Interface ComparisonCellView
 *
 * @description
 * A comparison cell ready to display.
 */
export interface ComparisonCellView {
  // #region Properties
  /**
   * Property product
   *
   * @description
   * Product of the cell's column.
   *
   * @type {ComparedProduct}
   * @readonly
   */
  readonly product: ComparedProduct;

  /**
   * Property text
   *
   * @description
   * The written value, in the language of the build.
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
   * One cell per product, in column order.
   *
   * @type {readonly ComparisonCellView[]}
   * @readonly
   */
  readonly cells: readonly ComparisonCellView[];
  // #endregion
}

/**
 * Component HomePricingComparison
 *
 * @description
 * The end of the pricing section: Cadenway compared with Linear and ClickUp (`#compare`, the target
 * of the footer's Security link and of the final call's Compare with Linear and ClickUp link), then the price note.
 * Unlike the mockup's plan comparison, it compares products, not plans, and has no row groups. The
 * comparison is a table of the design system's table brick with a column header per product, named
 * in plain text, and a row header per row; it is described by a footnote that dates the reading of
 * the vendors' public pages and links to them. The table keeps its width on narrow screens inside a
 * horizontal scroll container that is a named, keyboard-focusable region. Values come from
 * `COMPETITOR_COMPARISON`, written in the locale of the build: amounts in each vendor's currency,
 * numbers, storage, retentions and percentages in the locale's format. The component holds no
 * behavior of its own; it hydrates on viewport so the table brick can measure its overflow.
 */
@Component({
  selector: 'cw-home-pricing-comparison',
  imports: [
    CwTable,
    CwTableBody,
    CwTableCell,
    CwTableContainer,
    CwTableHead,
    CwTableHeader,
    CwTableRow,
  ],
  templateUrl: './pricing-comparison.component.html',
})
export class HomePricingComparison {
  // #region Properties
  /**
   * Property localeId
   *
   * @description
   * Locale id of the build, which formats the values and the reading date.
   *
   * @type {string}
   * @readonly
   */
  private readonly localeId: string = inject(LOCALE_ID);

  /**
   * Property products
   *
   * @description
   * The products of the columns, Cadenway first.
   *
   * @type {readonly { readonly product: ComparedProduct; readonly name: string }[]}
   * @readonly
   */
  protected readonly products: readonly {
    readonly product: ComparedProduct;
    readonly name: string;
  }[] = COMPARED_PRODUCTS;

  /**
   * Property rows
   *
   * @description
   * The rows of the table, written in the language of the build.
   *
   * @type {readonly ComparisonRowView[]}
   * @readonly
   */
  protected readonly rows: readonly ComparisonRowView[] = COMPETITOR_COMPARISON.map(
    (row: ComparisonRow): ComparisonRowView => ({
      id: row.id,
      label: row.label,
      cells: this.products.map(
        (column: { readonly product: ComparedProduct }): ComparisonCellView => ({
          product: column.product,
          text: this.cellText(row.cells[column.product]),
        }),
      ),
    }),
  );

  /**
   * Property footnote
   *
   * @description
   * The note under the table: where and when the competitor values were read, their currency, and
   * the trademark notice.
   *
   * @type {string}
   * @readonly
   */
  protected readonly footnote: string = $localize`:@@home.pricing.compare.footnote:Public prices and plan pages of each vendor, read on ${this.readOn()}:DATE:. Linear and ClickUp prices are in US dollars as published; Cadenway prices exclude VAT. Linear and ClickUp are trademarks of their respective owners.`;

  /**
   * Property sources
   *
   * @description
   * The vendors' pages the values were read on, linked after the footnote.
   *
   * @type {readonly ComparisonSource[]}
   * @readonly
   */
  protected readonly sources: readonly ComparisonSource[] = COMPARISON_SOURCES;
  // #endregion

  // #region Methods
  /**
   * Method readOn
   *
   * @description
   * Writes the reading date in the long format of the build's locale ("December 11, 2026",
   * "11 décembre 2026"), in UTC so the day never shifts. It uses `Intl` rather than Angular's
   * `formatDate`, which would add Angular's date formatter to the initial bundle.
   *
   * @returns {string} The formatted date.
   */
  private readOn(): string {
    return new Intl.DateTimeFormat(this.localeId, { dateStyle: 'long', timeZone: 'UTC' }).format(
      new Date(`${COMPARISON_READ_ON}T00:00:00Z`),
    );
  }

  /**
   * Method cellText
   *
   * @description
   * Writes a cell in the language of the build.
   *
   * @param {ComparisonCell} cell - The cell definition.
   * @returns {string} The written value.
   */
  private cellText(cell: ComparisonCell): string {
    switch (cell.kind) {
      case 'text':
        return cell.text;
      case 'plan':
        return cell.plan;
      case 'price': {
        const price: string = formatAmount(cell.minorUnits, cell.currency, this.localeId);
        return $localize`:@@home.pricing.compare.plan-price:${cell.plan}:PLAN:: ${price}:PRICE:`;
      }
      case 'up-to': {
        const count: string = formatCount(cell.count, this.localeId);
        return $localize`:@@home.pricing.compare.up-to:Up to ${count}:COUNT:`;
      }
      case 'storage':
        return formatStorage(cell.bytes, this.localeId);
      case 'ratio-on-plan': {
        const ratio: string = formatRatio(cell.ratio, this.localeId);
        return $localize`:@@home.pricing.compare.ratio-on-plan:${ratio}:RATIO: on ${cell.plan}:PLAN:`;
      }
      case 'plan-retention': {
        const period: string = formatRetention(cell.days, this.localeId);
        return $localize`:@@home.pricing.compare.plan-retention:${cell.plan}:PLAN:, ${period}:PERIOD:`;
      }
      case 'retention-tiers': {
        const period: string = formatRetention(cell.days, this.localeId);
        const longer: string = formatRetention(cell.longerDays, this.localeId);
        return $localize`:@@home.pricing.compare.retention-tiers:Every plan, ${period}:PERIOD:; ${longer}:LONGER_PERIOD: on ${cell.longerPlan}:PLAN:`;
      }
      case 'plan-unpublished-rate':
        return $localize`:@@home.pricing.compare.unpublished-rate:${cell.plan}:PLAN: (rate not published)`;
    }
  }
  // #endregion
}
