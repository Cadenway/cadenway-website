import { Component } from '@angular/core';
import { CwAvatar } from '@cadenway/ui/components/avatar';

import {
  WORKLOAD_CAPACITY,
  WORKLOAD_PEOPLE,
  type WorkloadPerson,
} from './sprint-workload.constants';

/**
 * Component HomeSprintWorkload
 *
 * @description
 * Picture of the workload of a sprint, 300 px wide: the tasks of each person against the capacity.
 * The bars fill once in view.
 */
@Component({
  selector: 'cw-home-sprint-workload',
  imports: [CwAvatar],
  host: {
    class: 'flex w-75 flex-col gap-4 rounded-xl border border-border bg-card p-4 text-foreground',
  },
  templateUrl: './sprint-workload.component.html',
})
export class HomeSprintWorkload {
  // #region Properties
  /**
   * Property capacity
   *
   * @description
   * Number of tasks one person can take.
   *
   * @type {number}
   * @readonly
   */
  protected readonly capacity: number = WORKLOAD_CAPACITY;

  /**
   * Property people
   *
   * @description
   * People, the busiest first.
   *
   * @type {readonly WorkloadPerson[]}
   * @readonly
   */
  protected readonly people: readonly WorkloadPerson[] = WORKLOAD_PEOPLE;
  // #endregion
}
