import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SiteTheme } from '@core/theme';
import { HelpFaq } from './help-faq.component';

describe('HelpFaq', () => {
  let fixture: ComponentFixture<HelpFaq>;
  let host: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(HelpFaq);
    host = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  /**
   * Function element
   *
   * @description
   * Finds an element of the component, failing the test when it is missing.
   *
   * @param {string} selector - CSS selector of the element.
   * @returns {HTMLElement} The element.
   */
  function element(selector: string): HTMLElement {
    const found: HTMLElement | null = host.querySelector<HTMLElement>(selector);
    if (found === null) throw new Error(`${selector} is missing`);
    return found;
  }

  /**
   * Function search
   *
   * @description
   * Types a query in the search field and waits for the list to follow.
   *
   * @param {string} query - What the visitor types.
   * @returns {Promise<void>} Resolves once the view is stable.
   */
  async function search(query: string): Promise<void> {
    const field: HTMLInputElement = element('#help-search') as HTMLInputElement;
    field.value = query;
    field.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  /**
   * Function questions
   *
   * @description
   * The questions the list shows, in order.
   *
   * @returns {string[]} Their texts.
   */
  function questions(): string[] {
    return Array.from(host.querySelectorAll('[cwAccordionTrigger]'), (trigger: Element) =>
      trigger.textContent.trim(),
    );
  }

  /**
   * Function count
   *
   * @description
   * The text of the count under the search field.
   *
   * @returns {string} The count.
   */
  function count(): string {
    return host.querySelector('#help-search-count')?.textContent.trim() ?? '';
  }

  it('lists the eight questions of the mockup and counts them', () => {
    expect(questions()).toHaveLength(8);
    expect(questions()[0]).toBe("How do I sign in with my company's SSO?");
    expect(count()).toBe('8 questions');
  });

  it('keeps the questions holding every word, case aside, and counts them against the total', async () => {
    await search('SESSION');
    expect(questions()).toEqual(['How do I see and close my open sessions?']);
    expect(count()).toBe('1 question of 8');

    await search('code minutes');
    expect(questions()).toEqual(['How do I get a sign-in code by email?']);
  });

  it('offers to clear a search without results, and Escape clears it too', async () => {
    await search('kubernetes');
    expect(questions()).toEqual([]);
    expect(count()).toBe('No results');
    expect(host.textContent).toContain('No question matches “kubernetes”');

    (element('cw-empty button') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(questions()).toHaveLength(8);
    expect(document.activeElement).toBe(host.querySelector('#help-search'));

    await search('theme');
    host
      .querySelector('#help-search')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(questions()).toHaveLength(8);
  });

  it('links the answers to the web application in the page language', async () => {
    await search('forgot');
    (element('[cwAccordionTrigger]') as HTMLButtonElement).click();
    await fixture.whenStable();

    const link: HTMLAnchorElement | null = host.querySelector('cw-accordion-content a');
    expect(link?.textContent.trim()).toBe('Reset my password');
    expect(link?.getAttribute('href')).toBe('http://app.cadenway.localhost/en/forgot');
  });

  it('switches the theme and asks for the contact form from their answers', async () => {
    const toggle: ReturnType<typeof vi.spyOn> = vi
      .spyOn(TestBed.inject(SiteTheme), 'toggle')
      .mockImplementation(() => undefined);
    const contact: ReturnType<typeof vi.fn<() => void>> = vi.fn<() => void>();
    fixture.componentInstance.contact.subscribe(contact);

    for (const [query, label] of [
      ['dark theme', 'Switch the theme'],
      ['support', 'Write to support'],
    ] as const) {
      await search(query);
      (element('[cwAccordionTrigger]') as HTMLButtonElement).click();
      await fixture.whenStable();
      const button: HTMLButtonElement | undefined = Array.from(
        host.querySelectorAll<HTMLButtonElement>('cw-accordion-content button'),
      ).find((candidate: HTMLButtonElement) => candidate.textContent.trim() === label);
      button?.click();
    }

    expect(toggle).toHaveBeenCalledExactlyOnceWith({ x: 0, y: 0 });
    expect(contact).toHaveBeenCalledTimes(1);
  });
});
