import { Component, inject, LOCALE_ID } from '@angular/core';

import { PLAN_CATALOG } from '../../../constants/plan-catalog/plan-catalog.constants';
import { formatCount } from '../../../utils/pricing-format/pricing-format.utils';
import { HomeSectionHeading } from '../../components/section-heading/section-heading.component';
import { HomePricingComparison } from './pricing-comparison/pricing-comparison.component';
import { HomePricingPlans } from './pricing-plans/pricing-plans.component';

/**
 * Component HomePricing
 *
 * @description
 * The pricing section of the home page (`#pricing`, labelled by its `h2`): the heading, the plans
 * with the billing switch and the seat calculator, then the comparison of Cadenway with Linear and
 * ClickUp (`#compare`). The heading is static. The plans hydrate on interaction, with the yearly
 * price and 12 members prerendered. The comparison hydrates on interaction too, for the button that
 * shows all its rows on a phone.
 */
@Component({
  selector: 'cw-home-pricing',
  imports: [HomePricingComparison, HomePricingPlans, HomeSectionHeading],
  templateUrl: './pricing.component.html',
})
export class HomePricing {
  // #region Properties
  /**
   * Property freeSeats
   *
   * @description
   * Members the free plan includes, formatted for the locale of the build.
   *
   * @type {string}
   * @readonly
   */
  protected readonly freeSeats: string = formatCount(
    PLAN_CATALOG.free.limits.seatLimit ?? 0,
    inject(LOCALE_ID),
  );
  // #endregion
}
