import { Component } from '@angular/core';
import { CwSwitch } from '@cadenway/ui/components/switch';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorBellBold,
  phosphorFlagBold,
  phosphorUserPlusBold,
} from '@ng-icons/phosphor-icons/bold';

import { AUTOMATION_RULES, type AutomationRule } from './automation-rules.constants';

/**
 * Component HomeAutomationRules
 *
 * @description
 * Picture of the automations of a workspace, 460 px wide and 356 px wide on a phone. The rules
 * arrive one after the other once in view.
 */
@Component({
  selector: 'cw-home-automation-rules',
  imports: [CwSwitch, NgIcon],
  providers: [provideIcons({ phosphorBellBold, phosphorFlagBold, phosphorUserPlusBold })],
  host: {
    class:
      'flex w-115 flex-col gap-4 rounded-xl border border-border bg-popover p-5 text-popover-foreground max-[760px]:w-89',
  },
  templateUrl: './automation-rules.component.html',
})
export class HomeAutomationRules {
  // #region Properties
  /**
   * Property rules
   *
   * @description
   * Rules, in the order they were created.
   *
   * @type {readonly AutomationRule[]}
   * @readonly
   */
  protected readonly rules: readonly AutomationRule[] = AUTOMATION_RULES;
  // #endregion
}
