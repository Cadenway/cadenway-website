/**
 * Interface HomeOnboardingStep
 *
 * @description
 * A step of the drawn onboarding journey.
 */
export interface HomeOnboardingStep {
  // #region Properties
  /**
   * Property icon
   *
   * @description
   * Phosphor bold icon of what the step opens, registered by the section.
   *
   * @type {string}
   * @readonly
   */
  readonly icon: string;

  /**
   * Property title
   *
   * @description
   * Translated name of the step.
   *
   * @type {string}
   * @readonly
   */
  readonly title: string;

  /**
   * Property detail
   *
   * @description
   * Translated kind or place of the step, shown under its name.
   *
   * @type {string}
   * @readonly
   */
  readonly detail: string;

  /**
   * Property done
   *
   * @description
   * Whether the new teammate of the second panel has completed the step.
   *
   * @type {boolean}
   * @readonly
   */
  readonly done: boolean;
  // #endregion
}

/**
 * Constant HOME_ONBOARDING_STEPS
 *
 * @description
 * The journey of the sample Product space, in order. Both panels read it, so the new teammate
 * follows the very steps the first panel lists; the first three are done.
 *
 * @type {readonly HomeOnboardingStep[]}
 */
export const HOME_ONBOARDING_STEPS: readonly HomeOnboardingStep[] = [
  {
    icon: 'phosphorFileTextBold',
    title: $localize`:@@home.onboarding.step.spec.title:Read the sprint spec`,
    detail: $localize`:@@home.onboarding.step.spec.detail:Document`,
    done: true,
  },
  {
    icon: 'phosphorGitBranchBold',
    title: $localize`:@@home.onboarding.step.setup.title:Set up the project`,
    detail: $localize`:@@home.onboarding.step.setup.detail:cadenway-web repository`,
    done: true,
  },
  {
    icon: 'phosphorCheckSquareBold',
    title: $localize`:@@home.onboarding.step.task.title:Take a first task`,
    detail: $localize`:@@home.onboarding.step.task.detail:Sprint 14 list`,
    done: true,
  },
  {
    icon: 'phosphorUsersBold',
    title: $localize`:@@home.onboarding.step.review.title:Present it in the sprint review`,
    detail: $localize`:@@home.onboarding.step.review.detail:With the whole team`,
    done: false,
  },
];
