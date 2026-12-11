import { type ConsentCategory } from '../../models/consent-category/consent-category.interface';
import { type NecessaryStorageItem } from '../../models/necessary-storage-item/necessary-storage-item.interface';

/**
 * Type ConsentBannerDisplay
 *
 * @description
 * When the consent banner shows to a visitor who has not answered: `optional-categories` only
 * while at least one non-essential category is declared (no consent to ask otherwise, CNIL
 * guidance on exempt cookies); `always` also shows it, as an information banner without
 * Accept and Reject, while none is declared.
 *
 * @type {'optional-categories' | 'always'}
 */
export type ConsentBannerDisplay = 'optional-categories' | 'always';

/**
 * Constant CONSENT_BANNER_DISPLAY_POLICY
 *
 * @description
 * The site's display policy, the one switch to change: `optional-categories`, confirmed by the
 * owner, shows the banner only once a non-essential category is declared; set `always` to inform
 * every new visitor even while the site uses strictly necessary storage only. The footer's
 * Cookies link opens the preferences in both cases.
 *
 * @type {ConsentBannerDisplay}
 */
export const CONSENT_BANNER_DISPLAY_POLICY: ConsentBannerDisplay = 'optional-categories';

/**
 * Constant OPTIONAL_CONSENT_CATEGORIES
 *
 * @description
 * Every non-essential category of the site, the only place to declare one. Declaring a category
 * shows the banner to every visitor who has not answered it yet and adds its switch to the
 * preferences; its code then waits for `SiteConsent.granted(id)`. Empty: the site sets no
 * cookie or storage that needs consent.
 *
 * @type {readonly ConsentCategory[]}
 */
export const OPTIONAL_CONSENT_CATEGORIES: readonly ConsentCategory[] = [];

/**
 * Constant CONSENT_POLICY_VERSION
 *
 * @description
 * Version of the consent request. Raise it when a category is added or its purpose changes:
 * every visitor is asked again, a previous answer no longer covering what is asked.
 *
 * @type {number}
 */
export const CONSENT_POLICY_VERSION: number = 1;

/**
 * Constant CONSENT_VALIDITY_MONTHS
 *
 * @description
 * How long an answer, acceptance or refusal, holds before the visitor is asked again, in calendar
 * months (CNIL recommendation of 6 months for a refusal, applied to both so neither is favored).
 *
 * @type {number}
 */
export const CONSENT_VALIDITY_MONTHS: number = 6;

/**
 * Constant CONSENT_STORAGE_KEY
 *
 * @description
 * Local storage key of the consent record.
 *
 * @type {string}
 */
export const CONSENT_STORAGE_KEY: string = 'cadenway-consent';

/**
 * Constant CONSENT_LOCK_NAME
 *
 * @description
 * Name of the Web Locks API lock each tab holds while it reads, merges and writes the consent
 * record, so two tabs never interleave those steps.
 *
 * @type {string}
 */
export const CONSENT_LOCK_NAME: string = 'cw-consent';

/**
 * Constant NECESSARY_STORAGE_ITEMS
 *
 * @description
 * Every cookie and local storage entry the site sets, all strictly necessary and exempt from
 * consent, shown read-only in the cookie preferences. Keep it complete: a new item is added here
 * and in the privacy page's section 8.
 *
 * @type {readonly NecessaryStorageItem[]}
 */
export const NECESSARY_STORAGE_ITEMS: readonly NecessaryStorageItem[] = [
  {
    name: 'cw_locale',
    kind: 'cookie',
    purpose: $localize`:@@site.consent.item.locale:Remembers the language you last read the site in, so its address opens in that language.`,
    lifetime: $localize`:@@site.consent.lifetime.year:1 year`,
  },
  {
    name: 'cadenway-theme',
    kind: 'local-storage',
    purpose: $localize`:@@site.consent.item.theme:Remembers the light or dark theme you chose.`,
    lifetime: $localize`:@@site.consent.lifetime.cleared:Until you clear your browser data`,
  },
  {
    name: 'cadenway-accessibility',
    kind: 'local-storage',
    purpose: $localize`:@@site.consent.item.accessibility:Remembers the accessibility settings you chose.`,
    lifetime: $localize`:@@site.consent.lifetime.cleared:Until you clear your browser data`,
  },
  {
    name: 'cadenway-consent',
    kind: 'local-storage',
    purpose: $localize`:@@site.consent.item.consent:Remembers your cookie choices and when you made them, once you make them.`,
    lifetime: $localize`:@@site.consent.lifetime.months:6 months`,
  },
];
