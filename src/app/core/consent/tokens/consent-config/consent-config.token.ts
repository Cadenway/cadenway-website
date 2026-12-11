import { InjectionToken } from '@angular/core';

import {
  CONSENT_BANNER_DISPLAY_POLICY,
  type ConsentBannerDisplay,
  OPTIONAL_CONSENT_CATEGORIES,
} from '../../constants/consent-policy/consent-policy.constants';
import { type ConsentCategory } from '../../models/consent-category/consent-category.interface';

/**
 * Constant CONSENT_CATEGORIES
 *
 * @description
 * The non-essential categories `SiteConsent` asks about, `OPTIONAL_CONSENT_CATEGORIES` by default.
 * Tests provide their own to cover a site that declares one.
 *
 * @type {InjectionToken<readonly ConsentCategory[]>}
 */
export const CONSENT_CATEGORIES: InjectionToken<readonly ConsentCategory[]> = new InjectionToken<
  readonly ConsentCategory[]
>('CONSENT_CATEGORIES', { factory: () => OPTIONAL_CONSENT_CATEGORIES });

/**
 * Constant CONSENT_BANNER_DISPLAY
 *
 * @description
 * The display policy `SiteConsent` applies, `CONSENT_BANNER_DISPLAY_POLICY` by default. Tests
 * provide the other value to cover both policies.
 *
 * @type {InjectionToken<ConsentBannerDisplay>}
 */
export const CONSENT_BANNER_DISPLAY: InjectionToken<ConsentBannerDisplay> =
  new InjectionToken<ConsentBannerDisplay>('CONSENT_BANNER_DISPLAY', {
    factory: () => CONSENT_BANNER_DISPLAY_POLICY,
  });
