import { LOCALE_ID } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { HomeTaskPanel } from './task-panel.component';

/**
 * Function panelIn
 *
 * @description
 * Renders the task panel for a locale.
 *
 * @param {string} localeId - Locale id of the build.
 * @returns {Promise<HTMLElement>} The rendered panel.
 */
async function panelIn(localeId: string = 'en-US'): Promise<HTMLElement> {
  TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: localeId }] });
  const fixture: ComponentFixture<HomeTaskPanel> = TestBed.createComponent(HomeTaskPanel);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

/**
 * Function textAt
 *
 * @description
 * Reads what the panel shows at a step: its text without the parts the styles hide there, on one
 * line.
 *
 * @param {HTMLElement} panel - The rendered panel.
 * @param {string} step - The step.
 * @returns {string} The text of the step.
 */
function textAt(panel: HTMLElement, step: string): string {
  const copy: HTMLElement = panel.cloneNode(true) as HTMLElement;
  copy
    .querySelectorAll(`[data-on]:not([data-on~="${step}"]), [data-swap]:not([data-swap="${step}"])`)
    .forEach((element: Element) => {
      element.remove();
    });
  copy.querySelectorAll('span, div').forEach((element: Element) => {
    element.append(' ');
  });
  return copy.textContent.replace(/\s+/gu, ' ').trim();
}

describe('HomeTaskPanel', () => {
  it('shows the same task at every step, with its properties', async () => {
    const panel: HTMLElement = await panelIn();

    for (const step of ['todo', 'progress', 'review', 'done']) {
      const text: string = textAt(panel, step);
      expect(text).toContain('CAD-482');
      expect(text).toContain('Redesign the SSO sign-in screen');
      expect(text).toContain('Thu, Nov 12');
      expect(text).toContain('Priority High');
      expect(text).toContain('Auth Front');
    }
  });

  it('starts To do, with nothing linked and no message', async () => {
    const text: string = textAt(await panelIn(), 'todo');

    expect(text).toContain('Status To do');
    expect(text).toContain('No branch or pull request');
    expect(text).toContain('Since creation: 2 d 8 h');
    expect(text).toContain('To do 2 d 8 h 100%');
    expect(text).not.toContain('atelier-nord/cadenway-web');
    expect(text).not.toContain('moves to');
  });

  it('goes In progress with the branch', async () => {
    const text: string = textAt(await panelIn(), 'progress');

    expect(text).toContain('Status In progress');
    expect(text).toContain('cad-482-sso-sign-in-screen');
    expect(text).not.toContain('#214 ');
    expect(text).toContain('CAD-482 moves to “In progress” From GitHub: branch created.');
    expect(text).toContain('In progress 1 d 2 h 32%');
  });

  it('goes In review with the open pull request', async () => {
    const text: string = textAt(await panelIn(), 'review');

    expect(text).toContain('Status In review');
    expect(text).toContain('feat(auth): unified SSO sign-in screen #214');
    expect(text).toMatch(/Open\s+Running\s+1 approval of 2/u);
    expect(text).toContain('CAD-482 moves to “In review” From GitHub: PR #214 opened.');
    expect(text).toContain('Since creation: 4 d 2 h');
  });

  it('goes Done with the merge', async () => {
    const text: string = textAt(await panelIn(), 'done');

    expect(text).toContain('Status Done');
    expect(text).toMatch(/Merged\s+12\/12\s+2 approvals of 2/u);
    expect(text).toContain('CAD-482 moves to “Done” From GitHub: PR #214 merged.');
    expect(text).toContain('Since creation: 5 d 2 h');
    expect(text).toContain('In review 1 d 3 h 22%');
  });

  it('spreads the whole time bar between the statuses at every step', async () => {
    const parts: HTMLElement[] = Array.from(
      (await panelIn()).querySelectorAll<HTMLElement>('[data-status][style*="--at-"]'),
    );

    expect(parts.map((part: HTMLElement) => part.dataset['status'])).toEqual([
      'todo',
      'progress',
      'review',
    ]);
    for (const step of ['todo', 'progress', 'review', 'done']) {
      const total: number = parts.reduce(
        (sum: number, part: HTMLElement) =>
          sum + Number.parseFloat(part.style.getPropertyValue(`--at-${step}`)),
        0,
      );
      expect(total).toBeCloseTo(100, 0);
    }
  });

  it('writes the due date in the language of the page', async () => {
    const french: string = new Intl.DateTimeFormat('fr-FR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    }).format(new Date('2026-11-12T00:00:00Z'));

    expect(textAt(await panelIn('fr-FR'), 'todo')).toContain(french);
  });
});
