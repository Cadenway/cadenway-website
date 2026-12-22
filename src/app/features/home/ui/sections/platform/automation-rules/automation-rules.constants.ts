/**
 * Interface AutomationRule
 *
 * @description
 * A rule of the drawn automations.
 */
export interface AutomationRule {
  // #region Properties
  /**
   * Property icon
   *
   * @description
   * Name of the registered icon for the action.
   *
   * @type {string}
   * @readonly
   */
  readonly icon: string;

  /**
   * Property trigger
   *
   * @description
   * What starts the rule.
   *
   * @type {string}
   * @readonly
   */
  readonly trigger: string;

  /**
   * Property action
   *
   * @description
   * What the rule does.
   *
   * @type {string}
   * @readonly
   */
  readonly action: string;

  /**
   * Property enabled
   *
   * @description
   * Whether the rule is on.
   *
   * @type {boolean}
   * @readonly
   */
  readonly enabled: boolean;
  // #endregion
}

/**
 * Constant AUTOMATION_RULES
 *
 * @description
 * Rules of the drawn automations: notify, change a priority, assign.
 *
 * @type {readonly AutomationRule[]}
 */
export const AUTOMATION_RULES: readonly AutomationRule[] = [
  {
    icon: 'phosphorBellBold',
    trigger: $localize`:@@home.platform.rules.done:When a task moves to Done`,
    action: $localize`:@@home.platform.rules.notify:then notify Hugo Dubois`,
    enabled: true,
  },
  {
    icon: 'phosphorFlagBold',
    trigger: $localize`:@@home.platform.rules.blocked:When a task moves to Blocked`,
    action: $localize`:@@home.platform.rules.priority:then set the priority to Urgent`,
    enabled: true,
  },
  {
    icon: 'phosphorUserPlusBold',
    trigger: $localize`:@@home.platform.rules.created:When a task is created`,
    action: $localize`:@@home.platform.rules.assign:then assign it to Camille Martin`,
    enabled: false,
  },
];
