import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';

import { SAMPLE_TODAY } from '../../../../constants/sample-workspace/sample-workspace.constants';
import { HomeViewsDashboard } from './views-dashboard.component';
import {
  DASHBOARD_CAPACITY,
  DASHBOARD_FIGURES,
  DASHBOARD_LATE_TASKS,
  DASHBOARD_STATUSES,
  DASHBOARD_WEEKS,
  DASHBOARD_WEEKS_MAX,
  DASHBOARD_WORKLOAD,
  type DashboardFigure,
  type DashboardLateTask,
  type DashboardLoad,
  type DashboardStatus,
  type DashboardWeek,
} from './views-dashboard.constants';

describe('HomeViewsDashboard', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('draws the figures, the chart, the late tasks, the workload and the statuses', async () => {
    const fixture: ComponentFixture<HomeViewsDashboard> =
      TestBed.createComponent(HomeViewsDashboard);
    await fixture.whenStable();
    const text: string = (fixture.nativeElement as HTMLElement).textContent.replace(/\s+/g, ' ');

    for (const expected of [
      'Team dashboard',
      'All spaces · data as of Sunday, November 8',
      'Open tasks 95 all spaces',
      'Completed 52 last 8 weeks',
      'Late 18 past due',
      'Blocked 6 to unblock',
      'W38',
      'W45',
      'The last, lighter bar is the current week.',
      '“Continue with Microsoft” button',
      'Nov 3',
      'Camille Martin',
      'Overloaded',
      '25 / 6',
      'Open tasks assigned, against a capacity of 6 per sprint.',
      'In testing',
    ]) {
      expect(text).toContain(expected);
    }
  });

  it('shows figures that agree with each other', () => {
    const [open, completed, , blocked]: number[] = DASHBOARD_FIGURES.map(
      (figure: DashboardFigure) => figure.value,
    );

    expect(
      DASHBOARD_STATUSES.reduce((sum: number, line: DashboardStatus) => sum + line.count, 0),
    ).toBe(open);
    expect(
      DASHBOARD_WEEKS.reduce((sum: number, week: DashboardWeek) => sum + week.completed, 0),
    ).toBe(completed);
    expect(
      DASHBOARD_STATUSES.find((line: DashboardStatus) => line.status === 'blocked')?.count,
    ).toBe(blocked);
    expect(
      DASHBOARD_WEEKS.every((week: DashboardWeek) => week.completed <= DASHBOARD_WEEKS_MAX),
    ).toBe(true);
    expect(DASHBOARD_WORKLOAD.every((load: DashboardLoad) => load.open > DASHBOARD_CAPACITY)).toBe(
      true,
    );
  });

  it('lists as late only tasks due before the sample day', () => {
    expect(
      DASHBOARD_LATE_TASKS.every(
        (task: DashboardLateTask) => task.due !== null && task.due < SAMPLE_TODAY,
      ),
    ).toBe(true);
  });
});
