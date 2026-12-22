import {
  Component,
  computed,
  inject,
  input,
  type InputSignal,
  LOCALE_ID,
  type Signal,
} from '@angular/core';
import { CwAvatar } from '@cadenway/ui/components/avatar';
import { CwBadge } from '@cadenway/ui/components/badge';
import { CwPriorityIcon } from '@cadenway/ui/components/priority-icon';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorCalendarBlankBold,
  phosphorGitBranchBold,
  phosphorGitPullRequestBold,
  phosphorListChecksBold,
  phosphorTreeStructureBold,
} from '@ng-icons/phosphor-icons/bold';

import {
  SAMPLE_PRIORITY_LABELS,
  SAMPLE_TODAY,
  type SampleTask,
} from '../../../constants/sample-workspace/sample-workspace.constants';
import { sampleDate } from '../../../utils/sample-date/sample-date.utils';

/**
 * Component HomeTaskCard
 *
 * @description
 * A task card as the application's board draws it: key and priority, title, tags, then the due
 * date, the subtasks, the checklist, the linked branch or pull request and the assignees. Used by
 * the drawn screens; it holds no behavior.
 */
@Component({
  selector: 'cw-home-task-card',
  imports: [CwAvatar, CwBadge, CwPriorityIcon, NgIcon],
  providers: [
    provideIcons({
      phosphorCalendarBlankBold,
      phosphorGitBranchBold,
      phosphorGitPullRequestBold,
      phosphorListChecksBold,
      phosphorTreeStructureBold,
    }),
  ],
  host: {
    class:
      'flex w-full flex-col gap-2 rounded-xl border border-border bg-card p-3 text-left text-foreground',
  },
  templateUrl: './task-card.component.html',
})
export class HomeTaskCard {
  // #region Properties
  /**
   * Property task
   *
   * @description
   * Task to draw.
   *
   * @type {InputSignal<SampleTask>}
   * @readonly
   */
  public readonly task: InputSignal<SampleTask> = input.required<SampleTask>();

  /**
   * Property localeId
   *
   * @description
   * Locale id of the build, which formats the due date.
   *
   * @type {string}
   * @readonly
   */
  private readonly localeId: string = inject(LOCALE_ID);

  /**
   * Property priorityLabel
   *
   * @description
   * Name of the task's priority.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly priorityLabel: Signal<string> = computed(
    () => SAMPLE_PRIORITY_LABELS[this.task().priority],
  );

  /**
   * Property dueLabel
   *
   * @description
   * Due date as the board writes it: the day, `Today` on the day itself, a dash without a date.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly dueLabel: Signal<string> = computed(() => {
    const due: string | null = this.task().due;
    if (due === null) return '—';
    return due === SAMPLE_TODAY
      ? $localize`:@@home.sample.today:Today`
      : sampleDate(due, this.localeId);
  });

  /**
   * Property dueState
   *
   * @description
   * Whether the due date is past, today or neither, which sets its color.
   *
   * @type {Signal<'late' | 'today' | null>}
   * @readonly
   */
  protected readonly dueState: Signal<'late' | 'today' | null> = computed(() => {
    const due: string | null = this.task().due;
    if (due === null || due > SAMPLE_TODAY) return null;
    return due === SAMPLE_TODAY ? 'today' : 'late';
  });

  /**
   * Property detailed
   *
   * @description
   * Whether the task has a row of details: a task without a date or people shows none.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  protected readonly detailed: Signal<boolean> = computed(() => {
    const task: SampleTask = this.task();
    return task.due !== null || task.people.length > 0;
  });
  // #endregion
}
