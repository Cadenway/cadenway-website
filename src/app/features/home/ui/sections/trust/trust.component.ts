import { formatPercent } from '@angular/common';
import { Component, inject, LOCALE_ID } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorFileCsvBold,
  phosphorFingerprintBold,
  phosphorHardDrivesBold,
  phosphorShieldCheckBold,
} from '@ng-icons/phosphor-icons/bold';

import { PLAN_CATALOG } from '../../../constants/plan-catalog/plan-catalog.constants';
import { firstPlanWith } from '../../../utils/pricing/pricing.utils';
import { HomeSectionHeading } from '../../components/section-heading/section-heading.component';
import { UPTIME_COMMITMENT_RATIO } from '../pricing/pricing.constants';

/**
 * Component HomeTrust
 *
 * @description
 * The section on data and security (`#security`, labelled by its `h2`): where the data is hosted,
 * how it is exported, and the access controls with the plan each one starts at. The host is the one
 * cadenway-ops deploys to; no country or region is stated, because no contract publishes one.
 *
 * The plan names come from `PLAN_CATALOG`, at the first plan that carries the feature, and the
 * uptime from the pricing section, so the three sections cannot disagree. The section holds no
 * behavior and never hydrates (`@defer (hydrate never)`).
 */
@Component({
  selector: 'cw-home-trust',
  imports: [HomeSectionHeading, NgIcon],
  providers: [
    provideIcons({
      phosphorFileCsvBold,
      phosphorFingerprintBold,
      phosphorHardDrivesBold,
      phosphorShieldCheckBold,
    }),
  ],
  templateUrl: './trust.component.html',
})
export class HomeTrust {
  // #region Properties
  /**
   * Property twoStepPlan
   *
   * @description
   * Name of the first plan whose owners can require two-step verification.
   *
   * @type {string}
   * @readonly
   */
  protected readonly twoStepPlan: string =
    PLAN_CATALOG[firstPlanWith('enforceable-two-step-verification') ?? 'enterprise'].name;

  /**
   * Property samlPlan
   *
   * @description
   * Name of the first plan with SAML single sign-on; it also carries the longer audit log and the
   * uptime commitment.
   *
   * @type {string}
   * @readonly
   */
  protected readonly samlPlan: string =
    PLAN_CATALOG[firstPlanWith('saml-sso') ?? 'enterprise'].name;

  /**
   * Property uptime
   *
   * @description
   * Uptime commitment, formatted for the locale of the build.
   *
   * @type {string}
   * @readonly
   */
  protected readonly uptime: string = formatPercent(
    UPTIME_COMMITMENT_RATIO,
    inject(LOCALE_ID),
    '1.0-1',
  );
  // #endregion
}
