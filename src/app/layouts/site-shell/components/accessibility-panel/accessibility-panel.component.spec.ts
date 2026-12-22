import { LOCALE_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ACCESSIBILITY_STORAGE_KEY, SiteAccessibility } from '@core/accessibility';
import { AccessibilityPanel } from './accessibility-panel.component';

/**
 * Constant ROOT_ATTRIBUTES
 *
 * @description
 * Every attribute the settings may set on the root element, cleared after each test.
 *
 * @type {readonly string[]}
 */
const ROOT_ATTRIBUTES: readonly string[] = [
  'data-text-size',
  'data-contrast',
  'data-reduced-motion',
  'data-underline-links',
  'data-text-spacing',
  'data-readable-font',
  'data-focus',
];

/**
 * Function openPanel
 *
 * @description
 * Renders the panel open for a locale and waits for the dialog to show.
 *
 * @param {string} localeId - Locale id of the build.
 * @returns {Promise<ComponentFixture<AccessibilityPanel>>} The settled panel fixture.
 */
async function openPanel(
  localeId: string = 'en-US',
): Promise<ComponentFixture<AccessibilityPanel>> {
  TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: localeId }] });
  const fixture: ComponentFixture<AccessibilityPanel> = TestBed.createComponent(AccessibilityPanel);
  fixture.componentRef.setInput('open', true);
  await fixture.whenStable();
  return fixture;
}

/**
 * Function panel
 *
 * @description
 * The open dialog, rendered in the overlay container of the document.
 *
 * @returns {HTMLElement} The dialog element.
 */
function panel(): HTMLElement {
  const dialog: HTMLElement | null = document.querySelector<HTMLElement>('[role="dialog"]');
  if (dialog === null) throw new Error('The accessibility settings are not open.');
  return dialog;
}

/**
 * Function switchNamed
 *
 * @description
 * Finds a switch of the dialog by the start of its label.
 *
 * @param {string} name - The setting's name, as its label starts.
 * @returns {HTMLButtonElement} The switch.
 */
function switchNamed(name: string): HTMLButtonElement {
  const label: HTMLLabelElement | undefined = Array.from(
    panel().querySelectorAll<HTMLLabelElement>('label'),
  ).find((entry: HTMLLabelElement) => entry.textContent.trim().startsWith(name));
  const control: HTMLButtonElement | null = label
    ? document.querySelector<HTMLButtonElement>(`#${label.htmlFor}`)
    : null;
  if (control === null) throw new Error(`No switch named ${name}.`);
  return control;
}

describe('AccessibilityPanel', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    for (const name of ROOT_ATTRIBUTES) document.documentElement.removeAttribute(name);
    TestBed.resetTestingModule();
  });

  it('opens a dialog named by its title with the text sizes and one switch per setting', async () => {
    await openPanel();

    const dialog: HTMLElement = panel();
    const title: HTMLElement | null = document.getElementById(
      dialog.getAttribute('aria-labelledby') ?? '',
    );
    expect(title?.textContent.trim()).toBe('Accessibility settings');
    expect(
      Array.from(dialog.querySelectorAll('[role="radio"]'), (radio: Element) =>
        radio.querySelector('span')?.textContent.trim(),
      ),
    ).toEqual(['100%', '115%', '130%']);
    expect(
      Array.from(
        dialog.querySelectorAll<HTMLElement>('[role="radio"] b'),
        (sample: HTMLElement) => [sample.textContent.trim(), sample.style.fontSize],
      ),
    ).toEqual([
      ['Aa', '12px'],
      ['Aa', '14px'],
      ['Aa', '16px'],
    ]);
    expect(
      Array.from(dialog.querySelectorAll('h3'), (heading: Element) => heading.textContent.trim()),
    ).toEqual(['Text size', 'Reading', 'Display', 'Motion']);
    expect(
      Array.from(dialog.querySelectorAll('[role="switch"]'), (control: Element) => {
        const label: HTMLLabelElement | null = dialog.querySelector(`label[for="${control.id}"]`);
        return label?.querySelector('span')?.textContent.trim();
      }),
    ).toEqual([
      'Readable font',
      'Increase text spacing',
      'Increase contrast',
      'Underline links',
      'Stronger focus indicator',
      'Reduce motion',
    ]);
  });

  it('closes with Done and keeps the settings', async () => {
    const fixture: ComponentFixture<AccessibilityPanel> = await openPanel();
    switchNamed('Underline links').click();
    await fixture.whenStable();

    Array.from(panel().querySelectorAll<HTMLButtonElement>('button'))
      .find((button: HTMLButtonElement) => button.textContent.trim() === 'Done')
      ?.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.open()).toBe(false);
    expect(document.documentElement.hasAttribute('data-underline-links')).toBe(true);
  });

  it('labels the text sizes in the number format of the page', async () => {
    await openPanel('fr');

    expect(
      Array.from(panel().querySelectorAll('[role="radio"]'), (radio: Element) =>
        radio.querySelector('span')?.textContent.trim(),
      ),
    ).toEqual(
      [100, 115, 130].map((size: number) =>
        new Intl.NumberFormat('fr', { style: 'percent' }).format(size / 100),
      ),
    );
  });

  it('applies and stores each setting at once, then resets them all', async () => {
    const fixture: ComponentFixture<AccessibilityPanel> = await openPanel();
    const reset: HTMLButtonElement | undefined = Array.from(
      panel().querySelectorAll<HTMLButtonElement>('button'),
    ).find((button: HTMLButtonElement) => button.textContent.trim() === 'Reset');
    expect(reset?.disabled).toBe(true);

    Array.from(panel().querySelectorAll<HTMLElement>('[role="radio"]'))
      .find((radio: HTMLElement) => radio.querySelector('span')?.textContent.trim() === '130%')
      ?.click();
    switchNamed('Increase contrast').click();
    switchNamed('Stronger focus indicator').click();
    await fixture.whenStable();

    const root: HTMLElement = document.documentElement;
    expect(root.getAttribute('data-text-size')).toBe('130');
    expect(root.getAttribute('data-contrast')).toBe('more');
    expect(root.getAttribute('data-focus')).toBe('strong');
    expect(switchNamed('Increase contrast').getAttribute('aria-checked')).toBe('true');
    expect(JSON.parse(localStorage.getItem(ACCESSIBILITY_STORAGE_KEY) ?? 'null')).toMatchObject({
      textSize: 130,
      contrast: true,
      strongFocus: true,
    });
    expect(reset?.disabled).toBe(false);

    reset?.click();
    await fixture.whenStable();
    expect(ROOT_ATTRIBUTES.filter((name: string) => root.hasAttribute(name))).toEqual([]);
    expect(localStorage.getItem(ACCESSIBILITY_STORAGE_KEY)).toBeNull();
    expect(switchNamed('Increase contrast').getAttribute('aria-checked')).toBe('false');
    expect(reset?.disabled).toBe(true);
  });

  it('says the site follows the device while it reduces motion, and follows its changes', async () => {
    const listeners: ((event: { matches: boolean }) => void)[] = [];
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('reduce'),
      addEventListener: (_type: string, listener: (event: { matches: boolean }) => void): void => {
        listeners.push(listener);
      },
      removeEventListener: (): void => undefined,
    }));
    const fixture: ComponentFixture<AccessibilityPanel> = await openPanel();
    TestBed.inject(SiteAccessibility).sync();
    await fixture.whenStable();

    const hint: () => string | undefined = () =>
      switchNamed('Reduce motion').closest('div')?.textContent;
    expect(hint()).toContain(
      'Your device already asks for reduced motion, and the site follows it.',
    );

    for (const listener of listeners) listener({ matches: false });
    await fixture.whenStable();
    expect(hint()).toContain('Stops animations, transitions and smooth scrolling.');
  });

  it('closes on its close button', async () => {
    const fixture: ComponentFixture<AccessibilityPanel> = await openPanel();

    panel().querySelector<HTMLButtonElement>('button[aria-label="Close"]')?.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.open()).toBe(false);
  });
});
