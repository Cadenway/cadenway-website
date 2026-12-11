import { Component, computed, signal, type Signal, type WritableSignal } from '@angular/core';
import { CwAvatar } from '@cadenway/ui/components/avatar';
import { CwPriorityIcon, type CwPriorityKey } from '@cadenway/ui/components/priority-icon';
import { CwStatusIcon, type CwStatusKey } from '@cadenway/ui/components/status-icon';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorChatCircleBold,
  phosphorClockCounterClockwiseBold,
  phosphorRocketBold,
} from '@ng-icons/phosphor-icons/bold';

import {
  STATUS_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
  type StatusCategory,
  type TaskPriority,
  type TaskStatus,
} from './statuses.constants';

/**
 * Component HomeStatuses
 *
 * @description
 * The statuses section of the home page (`#statuses`): the intro, then a task card (CAD-479) beside
 * the ten statuses sorted in their three categories (mockup `Vitrine.dc.html`, "Statuts").
 *
 * Each category is a `role="group"` named by its `h3`; each status is a button with
 * `aria-pressed`. Pressing a status makes it the task's status: the large status chip (an
 * `aria-live="polite"` region, so the new word is announced), its hint and the activity line follow,
 * and the status icon morphs from the previous status. The priority buttons (`aria-pressed`) set
 * the task's priority the same way; the icon of the newly chosen priority is mounted again with the
 * previous priority as `from`, so it plays its morph. Pressing the current status or priority
 * changes nothing. The task starts In progress and Urgent, as in the mockup.
 *
 * The intro is static and never hydrates; the card and the pickers are prerendered and hydrate on
 * the first interaction, which Angular replays once hydrated.
 */
@Component({
  selector: 'cw-home-statuses',
  imports: [CwAvatar, CwPriorityIcon, CwStatusIcon, NgIcon],
  providers: [
    provideIcons({ phosphorChatCircleBold, phosphorClockCounterClockwiseBold, phosphorRocketBold }),
  ],
  templateUrl: './statuses.component.html',
})
export class HomeStatuses {
  // #region Properties
  /**
   * Property categories
   *
   * @description
   * The three categories of statuses, in display order.
   *
   * @type {readonly StatusCategory[]}
   * @readonly
   */
  protected readonly categories: readonly StatusCategory[] = STATUS_CATEGORIES;

  /**
   * Property priorities
   *
   * @description
   * The four priorities, from the most to the least pressing.
   *
   * @type {readonly TaskPriority[]}
   * @readonly
   */
  protected readonly priorities: readonly TaskPriority[] = TASK_PRIORITIES;

  /**
   * Property status
   *
   * @description
   * Key of the task's current status.
   *
   * @type {WritableSignal<CwStatusKey>}
   * @readonly
   */
  protected readonly status: WritableSignal<CwStatusKey> = signal<CwStatusKey>('progress');

  /**
   * Property previousStatus
   *
   * @description
   * Key of the status the task had before the last change, the icon's `from`; equal to `status`
   * until the first change.
   *
   * @type {WritableSignal<CwStatusKey>}
   * @readonly
   */
  protected readonly previousStatus: WritableSignal<CwStatusKey> = signal<CwStatusKey>('progress');

  /**
   * Property current
   *
   * @description
   * Word and hint of the task's current status.
   *
   * @type {Signal<TaskStatus>}
   * @readonly
   */
  protected readonly current: Signal<TaskStatus> = computed(() => TASK_STATUSES[this.status()]);

  /**
   * Property priority
   *
   * @description
   * Key of the task's current priority.
   *
   * @type {WritableSignal<CwPriorityKey>}
   * @readonly
   */
  protected readonly priority: WritableSignal<CwPriorityKey> = signal<CwPriorityKey>('urgente');

  /**
   * Property previousPriority
   *
   * @description
   * Key of the priority the task had before the last change, the `from` of the chosen priority's
   * icon; equal to `priority` until the first change.
   *
   * @type {WritableSignal<CwPriorityKey>}
   * @readonly
   */
  protected readonly previousPriority: WritableSignal<CwPriorityKey> =
    signal<CwPriorityKey>('urgente');
  // #endregion

  // #region Methods
  /**
   * Method pickStatus
   *
   * @description
   * Makes `key` the task's status and remembers the previous one; the current status is ignored.
   *
   * @param {CwStatusKey} key - The pressed status.
   */
  protected pickStatus(key: CwStatusKey): void {
    if (key === this.status()) return;
    this.previousStatus.set(this.status());
    this.status.set(key);
  }

  /**
   * Method pickPriority
   *
   * @description
   * Makes `key` the task's priority and remembers the previous one; the current priority is
   * ignored.
   *
   * @param {CwPriorityKey} key - The pressed priority.
   */
  protected pickPriority(key: CwPriorityKey): void {
    if (key === this.priority()) return;
    this.previousPriority.set(this.priority());
    this.priority.set(key);
  }
  // #endregion
}
