import {
  type ComponentFixture,
  DeferBlockBehavior,
  type DeferBlockFixture,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';

import { HomePlatform } from './platform.component';

/**
 * Function renderPlatform
 *
 * @description
 * Renders the section with every `@defer` block complete, as the prerendered page shows it.
 *
 * @returns {Promise<HTMLElement>} The section's host element.
 */
async function renderPlatform(): Promise<HTMLElement> {
  TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual });
  const fixture: ComponentFixture<HomePlatform> = TestBed.createComponent(HomePlatform);
  const blocks: DeferBlockFixture[] = await fixture.getDeferBlocks();
  for (const block of blocks) await block.render(DeferBlockState.Complete);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

/**
 * Function snippet
 *
 * @description
 * Finds the decorative snippet of a row.
 *
 * @param {HTMLElement} host - The section's host element.
 * @param {string} name - Value of the snippet's `data-snippet` attribute.
 * @returns {HTMLElement} The snippet.
 */
function snippet(host: HTMLElement, name: string): HTMLElement {
  const element: HTMLElement | null = host.querySelector<HTMLElement>(`[data-snippet="${name}"]`);
  if (element === null) throw new Error(`The section has no ${name} snippet.`);
  return element;
}

describe('HomePlatform', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('is the platform section, labelled by its heading', async () => {
    const host: HTMLElement = await renderPlatform();
    const section: HTMLElement | null = host.querySelector('section#platform');
    const heading: HTMLElement | null = host.querySelector('h2');

    expect(heading?.textContent.trim()).toBe('The rest of the work, right beside the tasks.');
    expect(section?.getAttribute('aria-labelledby')).toBe(heading?.id);
    expect(host.querySelectorAll('h2')).toHaveLength(1);
  });

  it('lists six rows, each a heading and a text beside a snippet hidden from assistive technology', async () => {
    const host: HTMLElement = await renderPlatform();
    const rows: HTMLElement[] = Array.from(host.querySelectorAll<HTMLElement>('article'));

    expect(rows.map((row: HTMLElement) => row.querySelector('h3')?.textContent.trim())).toEqual([
      'Documents',
      'Goals',
      'Inbox',
      'Automations',
      'Dashboards and reports',
      'GitHub and GitLab',
    ]);
    for (const row of rows) {
      expect(row.querySelector('p')?.textContent.trim()).not.toBe('');
      expect(row.querySelector('[data-snippet]')?.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('promises one usage alert at 80% and only block types the document editor has', async () => {
    const host: HTMLElement = await renderPlatform();
    const documents: HTMLElement = snippet(host, 'documents');

    expect(documents.textContent).toContain('gets an alert at 80%.');
    expect(documents.textContent).not.toContain('90');
    expect(
      Array.from(documents.querySelectorAll('.bg-selected, .rounded-\\[7px\\]')).map(
        (item: Element) => item.textContent.trim(),
      ),
    ).toEqual(['Heading', 'Checklist', 'Code block']);
  });

  it('shows each goal with its health and its progress', async () => {
    const host: HTMLElement = await renderPlatform();
    const goals: HTMLElement = snippet(host, 'goals');
    const meters: Element[] = Array.from(goals.querySelectorAll('[role="meter"]'));

    expect(meters.map((meter: Element) => meter.getAttribute('aria-valuenow'))).toEqual([
      '72',
      '41',
      '100',
    ]);
    expect(goals.textContent).toContain('On track');
    expect(goals.textContent).toContain('At risk');
    expect(goals.textContent).toContain('Achieved');
    expect(
      Array.from(goals.querySelectorAll('[cwBadge]')).map((badge: Element) =>
        badge.getAttribute('data-tone'),
      ),
    ).toEqual(['success', 'warning', 'success']);
  });

  it('draws an automation rule with one trigger and one action', async () => {
    const host: HTMLElement = await renderPlatform();
    const rule: HTMLElement = snippet(host, 'automations');

    expect(
      Array.from(rule.querySelectorAll('.w-12')).map((key: Element) => key.textContent.trim()),
    ).toEqual(['When', 'Then']);
    expect(rule.textContent).toContain('status becomes In review');
    expect(rule.textContent).toContain('assign to Léa Petit');
    expect(rule.textContent).not.toContain('label');
  });

  it('charts the points delivered by five sprints with the chart brick, the latest in full color', async () => {
    const host: HTMLElement = await renderPlatform();
    const chart: HTMLElement = snippet(host, 'dashboards');
    const bars: SVGPathElement[] = Array.from(
      chart.querySelectorAll<SVGPathElement>('cw-chart svg path'),
    );

    expect(chart.hasAttribute('inert')).toBe(true);
    expect(chart.querySelector('cw-chart')?.getAttribute('data-type')).toBe('bar');
    expect(chart.textContent).toContain('S14');
    expect(chart.textContent).toContain('44 pts');
    expect(bars).toHaveLength(5);
    expect(bars.map((bar: SVGPathElement) => bar.classList.contains('fill-chart-1'))).toEqual([
      false,
      false,
      false,
      false,
      true,
    ]);
  });

  it('links the task to its branch, a merged pull request and an open merge request', async () => {
    const host: HTMLElement = await renderPlatform();
    const git: HTMLElement = snippet(host, 'git');

    expect(git.textContent).toContain('feat/cad-482-sso-screen');
    expect(git.textContent).toContain('#128 merged');
    expect(git.textContent).toContain('!42 open');
    expect(git.textContent).toContain('Merging #128 moved the task to Done.');
    expect(git.querySelector('ng-icon[name="svglGithubLight"]')).not.toBeNull();
    expect(git.querySelector('ng-icon[name="svglGitlab"]')).not.toBeNull();
  });
});
