import {
  afterNextRender,
  Component,
  ElementRef,
  inject,
  Injector,
  LOCALE_ID,
  viewChild,
  type Signal,
  type WritableSignal,
} from '@angular/core';
import { CwButton } from '@cadenway/ui/components/button';
import { CwLogo } from '@cadenway/ui/components/logo';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorCheckBold, phosphorMinusBold, phosphorXBold } from '@ng-icons/phosphor-icons/bold';

import { BrowserEnvironment } from '@core/browser';
import { UnfoldedParts } from '../../../../state/unfolded-parts/unfolded-parts.service';
import {
  formatCount,
  formatRatio,
  formatRetention,
  formatStorage,
} from '../../../../utils/pricing-format/pricing-format.utils';
import {
  COMPARED_PRODUCTS,
  COMPETITOR_COMPARISON,
  type ComparedColumn,
  type ComparedProduct,
  type ComparisonCell,
  type ComparisonMark,
  type ComparisonRow,
} from '../pricing.constants';

/**
 * Constant PHONE_ROWS
 *
 * @description
 * Rows a phone shows before the visitor asks for the others.
 *
 * @type {number}
 */
const PHONE_ROWS: number = 5;

/**
 * Interface ComparisonMarkView
 *
 * @description
 * How a mark is drawn, and the word that says it to a screen reader.
 */
export interface ComparisonMarkView {
  // #region Properties
  /**
   * Property icon
   *
   * @description
   * Name of the icon.
   *
   * @type {string}
   * @readonly
   */
  readonly icon: string;

  /**
   * Property tone
   *
   * @description
   * Color of the icon.
   *
   * @type {string}
   * @readonly
   */
  readonly tone: string;

  /**
   * Property label
   *
   * @description
   * Translated equivalent of the icon, read before the value.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;
  // #endregion
}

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
   * Property mark
   *
   * @description
   * The cell's mark.
   *
   * @type {ComparisonMarkView}
   * @readonly
   */
  readonly mark: ComparisonMarkView;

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
   * Property folded
   *
   * @description
   * Whether a phone hides the row until the visitor asks for it.
   *
   * @type {boolean}
   * @readonly
   */
  readonly folded: boolean;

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
 * Constant MARKS
 *
 * @description
 * The three marks of the comparison: a green check, a red cross and a grey dash.
 *
 * @type {Readonly<Record<ComparisonMark, ComparisonMarkView>>}
 */
const MARKS: Readonly<Record<ComparisonMark, ComparisonMarkView>> = {
  yes: {
    icon: 'phosphorCheckBold',
    tone: 'text-jade',
    label: $localize`:@@home.pricing.compare.mark.yes:Yes:`,
  },
  no: {
    icon: 'phosphorXBold',
    tone: 'text-grenat',
    label: $localize`:@@home.pricing.compare.mark.no:No:`,
  },
  partial: {
    icon: 'phosphorMinusBold',
    tone: 'text-muted-foreground opacity-70',
    label: $localize`:@@home.pricing.compare.mark.partial:Partly:`,
  },
};

/**
 * Component HomePricingComparison
 *
 * @description
 * The end of the pricing section: Cadenway compared with Linear and ClickUp (`#compare`, the target
 * of the footer's Linear, ClickUp and Comparison links and of the platform section's link). It
 * compares products, not plans, without row groups.
 *
 * One table serves every width. From 760 px it has a column of row headers and one column per
 * product; below, each row header takes the full width above its three cells, and the rows after
 * the fifth stay hidden until the visitor asks for them, unless the browser runs no script. With
 * enlarged text a phone stacks the three cells, each under the name of its product. The rows are
 * laid out as grids, which takes the table semantics away in some browsers, so every part
 * states its role. Each cell starts with a check, a cross or a dash, said in one word to screen
 * readers.
 *
 * Values come from `COMPETITOR_COMPARISON`, written in the locale of the build. The pages they were
 * read on and the date stay in the constants (`COMPARISON_SOURCES`, `COMPARISON_READ_ON`).
 */
@Component({
  selector: 'cw-home-pricing-comparison',
  imports: [CwButton, CwLogo, NgIcon],
  providers: [provideIcons({ phosphorCheckBold, phosphorMinusBold, phosphorXBold })],
  templateUrl: './pricing-comparison.component.html',
})
export class HomePricingComparison {
  // #region Properties
  /**
   * Property localeId
   *
   * @description
   * Locale id of the build, which formats the values.
   *
   * @type {string}
   * @readonly
   */
  private readonly localeId: string = inject(LOCALE_ID);

  /**
   * Property browser
   *
   * @description
   * Browser access, to keep the button in place when the rows fold.
   *
   * @type {BrowserEnvironment}
   * @readonly
   */
  private readonly browser: BrowserEnvironment = inject(BrowserEnvironment);

  /**
   * Property injector
   *
   * @description
   * Injector of the component, for the render callback of `toggle`.
   *
   * @type {Injector}
   * @readonly
   */
  private readonly injector: Injector = inject(Injector);

  /**
   * Property foldButton
   *
   * @description
   * The button that shows or folds the last rows on a phone.
   *
   * @type {Signal<ElementRef<HTMLElement>>}
   * @readonly
   */
  private readonly foldButton: Signal<ElementRef<HTMLElement>> = viewChild.required<
    string,
    ElementRef<HTMLElement>
  >('foldButton', { read: ElementRef });

  /**
   * Property products
   *
   * @description
   * The columns, Cadenway first.
   *
   * @type {readonly ComparedColumn[]}
   * @readonly
   */
  protected readonly products: readonly ComparedColumn[] = COMPARED_PRODUCTS;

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
    (row: ComparisonRow, index: number): ComparisonRowView => ({
      id: row.id,
      label: row.label,
      folded: index >= PHONE_ROWS,
      cells: this.products.map((column: ComparedColumn): ComparisonCellView => {
        const cell: ComparisonCell = row.cells[column.product];
        return { product: column.product, mark: MARKS[cell.mark], text: this.cellText(cell) };
      }),
    }),
  );

  /**
   * Property expanded
   *
   * @description
   * Whether a phone shows every row, kept while the visitor reads another page of the site.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  protected readonly expanded: WritableSignal<boolean> = inject(UnfoldedParts).comparison;
  // #endregion

  // #region Methods
  /**
   * Method toggle
   *
   * @description
   * Shows every row on a phone, or folds the last ones again. Folding removes rows above the
   * button, so the page scrolls by as much as the button moved, which keeps it under the finger.
   */
  protected toggle(): void {
    const button: HTMLElement = this.foldButton().nativeElement;
    const top: number = button.getBoundingClientRect().top;
    const folding: boolean = this.expanded();
    this.expanded.set(!folding);
    if (!folding) return;
    afterNextRender(
      {
        mixedReadWrite: (): void => {
          this.browser.window?.scrollBy({
            top: button.getBoundingClientRect().top - top,
            behavior: 'instant',
          });
        },
      },
      { injector: this.injector },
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
      case 'longer-retention': {
        const period: string = formatRetention(cell.days, this.localeId);
        return $localize`:@@home.pricing.compare.longer-retention:Every plan (${period}:PERIOD: on ${cell.plan}:PLAN:)`;
      }
    }
  }
  // #endregion
}
