import { DeferBlockState, TestBed, type ComponentFixture } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HomeStatuses } from './statuses.component';

/**
 * Function renderStatuses
 *
 * @description
 * Creates the section and renders its deferred blocks, as the prerender does.
 *
 * @returns {Promise<ComponentFixture<HomeStatuses>>} The fixture of the rendered section.
 */
async function renderStatuses(): Promise<ComponentFixture<HomeStatuses>> {
  const fixture: ComponentFixture<HomeStatuses> = TestBed.createComponent(HomeStatuses);
  for (const block of await fixture.getDeferBlocks()) {
    await block.render(DeferBlockState.Complete);
  }
  await fixture.whenStable();
  return fixture;
}

/**
 * Function buttonNamed
 *
 * @description
 * Finds the button whose text is exactly `name` inside `root`.
 *
 * @param {HTMLElement} root - Element to search.
 * @param {string} name - Visible text of the button.
 * @returns {HTMLButtonElement} The button.
 * @throws {Error} When no button has that text.
 */
function buttonNamed(root: HTMLElement, name: string): HTMLButtonElement {
  const button: HTMLButtonElement | undefined = Array.from(
    root.querySelectorAll<HTMLButtonElement>('button'),
  ).find((candidate: HTMLButtonElement) => candidate.textContent.trim() === name);
  if (button === undefined) throw new Error(`No button named ${name}`);
  return button;
}

/**
 * Function pressedLabels
 *
 * @description
 * Lists the text of the pressed buttons inside `root`.
 *
 * @param {Element} root - Element to search.
 * @returns {string[]} The trimmed text of each pressed button.
 */
function pressedLabels(root: Element): string[] {
  return Array.from(root.querySelectorAll('button[aria-pressed="true"]')).map((button: Element) =>
    button.textContent.trim(),
  );
}

describe('HomeStatuses', () => {
  let fixture: ComponentFixture<HomeStatuses>;
  let host: HTMLElement;

  beforeEach(async () => {
    fixture = await renderStatuses();
    host = fixture.nativeElement as HTMLElement;
  });

  it('renders the section anchor, its heading and the task', () => {
    const section: HTMLElement | null = host.querySelector('section#statuses');
    const heading: HTMLElement | null = host.querySelector('h2');
    expect(section?.getAttribute('aria-labelledby')).toBe(heading?.id);
    expect(heading?.textContent.trim()).toBe('A status that says where the task really stands.');
    expect(host.querySelectorAll('h2')).toHaveLength(1);
    expect(host.textContent).toContain('CAD-479');
    expect(host.textContent).toContain('Rate-limit API tokens');
    expect(host.textContent).toContain('Hugo Dubois');
    expect(host.textContent).toContain('Pick a status: the task changes beside it.');
  });

  it('lists the ten statuses in three groups named by their headings', () => {
    const groups: HTMLElement[] = Array.from(host.querySelectorAll('[role="group"]'));
    expect(
      groups.map((group: HTMLElement) => {
        const heading: HTMLElement | null = host.querySelector(
          `#${group.getAttribute('aria-labelledby') ?? 'missing'}`,
        );
        return [
          heading?.textContent.trim(),
          Array.from(group.querySelectorAll('button')).map((button) => button.textContent.trim()),
        ];
      }),
    ).toEqual([
      ['Not started', ['Triage', 'Backlog', 'To do']],
      ['In progress', ['In progress', 'In review', 'In testing', 'Waiting', 'Blocked']],
      ['Closed', ['Done', 'Canceled']],
    ]);
  });

  it('starts in progress and urgent', () => {
    const live: HTMLElement | null = host.querySelector('[aria-live="polite"]');
    expect(live?.textContent.trim()).toBe('In progress');
    expect(host.textContent).toContain('Someone is working on it');
    expect(pressedLabels(host)).toEqual(['Urgent', 'In progress']);
    expect(host.querySelector('cw-status-icon')?.getAttribute('data-status')).toBe('progress');
  });

  it('moves the task to the pressed status', async () => {
    buttonNamed(host, 'Blocked').click();
    await fixture.whenStable();

    expect(host.querySelector('[aria-live="polite"]')?.textContent.trim()).toBe('Blocked');
    expect(host.textContent).toContain('Something keeps it from moving');
    expect(host.textContent).toContain('You moved the task to Blocked, just now');
    expect(pressedLabels(host)).toEqual(['Urgent', 'Blocked']);
    expect(buttonNamed(host, 'In progress').getAttribute('aria-pressed')).toBe('false');
  });

  it('keeps the status when the current one is pressed again', async () => {
    buttonNamed(host, 'In progress').click();
    await fixture.whenStable();

    expect(host.querySelector('[aria-live="polite"]')?.textContent.trim()).toBe('In progress');
    expect(pressedLabels(host)).toEqual(['Urgent', 'In progress']);
  });

  it('sets the pressed priority and morphs its icon from the previous one', async () => {
    buttonNamed(host, 'Low').click();
    await fixture.whenStable();

    expect(pressedLabels(host)).toEqual(['Low', 'In progress']);
    await vi.waitFor(() => {
      expect(
        buttonNamed(host, 'Low').querySelector('cw-priority-icon')?.getAttribute('data-priority'),
      ).toBe('basse');
    });
    expect(
      buttonNamed(host, 'Urgent').querySelector('cw-priority-icon')?.getAttribute('data-priority'),
    ).toBe('urgente');
  });
});
