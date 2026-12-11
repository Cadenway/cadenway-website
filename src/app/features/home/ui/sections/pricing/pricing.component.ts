import { Component } from '@angular/core';

import { HomePricingComparison } from './pricing-comparison/pricing-comparison.component';
import { HomePricingPlans } from './pricing-plans/pricing-plans.component';

/**
 * Component HomePricing
 *
 * @description
 * The pricing section of the home page (`#pricing`, labelled by its `h2`): the plans with the
 * billing switch and the seat calculator, then the comparison of Cadenway with Linear and ClickUp
 * (`#compare`) and the price note. The plans hydrate on interaction, with the yearly prices and 12
 * members prerendered; the comparison holds no behavior and hydrates on viewport, so the table
 * brick can measure whether its scroll region overflows.
 */
@Component({
  selector: 'cw-home-pricing',
  imports: [HomePricingComparison, HomePricingPlans],
  templateUrl: './pricing.component.html',
})
export class HomePricing {}
