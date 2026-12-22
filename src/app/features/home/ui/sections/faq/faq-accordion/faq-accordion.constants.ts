/**
 * Type HomeFaqEntryId
 *
 * @description
 * Stable id of a question of the home FAQ, which names its disclosure (`home-faq-<id>`), its
 * heading (`home-faq-question-<id>`), its answer (`home-faq-answer-<id>`) and its messages
 * (`@@home.faq.<id>.question` and `.answer`).
 *
 * @type {'free-plan' | 'seats' | 'import' | 'limits' | 'desktop' | 'billing-interval' | 'export' | 'switching' | 'hosting' | 'cancel'}
 */
export type HomeFaqEntryId =
  | 'free-plan'
  | 'seats'
  | 'import'
  | 'limits'
  | 'desktop'
  | 'billing-interval'
  | 'export'
  | 'switching'
  | 'hosting'
  | 'cancel';

/**
 * Constant HOME_FAQ_ENTRIES
 *
 * @description
 * The questions of the home FAQ in the mockup's order (`FAQ` of `Vitrine.dc.html`); the first one
 * is open when the page loads.
 *
 * @type {readonly HomeFaqEntryId[]}
 */
export const HOME_FAQ_ENTRIES: readonly HomeFaqEntryId[] = [
  'free-plan',
  'seats',
  'import',
  'limits',
  'desktop',
  'billing-interval',
  'export',
  'switching',
  'hosting',
  'cancel',
];
