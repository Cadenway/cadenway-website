import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  type ContactMessage,
  type ContactOutcome,
  ContactSubmissions,
} from '../../../data-access/contact-submissions/contact-submissions.service';
import { ContactForm } from './contact-form.component';

describe('ContactForm', () => {
  let fixture: ComponentFixture<ContactForm>;
  let host: HTMLElement;
  let send: ReturnType<typeof vi.fn<(message: ContactMessage) => Promise<ContactOutcome>>>;

  beforeEach(async () => {
    send = vi.fn<(message: ContactMessage) => Promise<ContactOutcome>>();
    TestBed.configureTestingModule({
      providers: [{ provide: ContactSubmissions, useValue: { send } }],
    });
    fixture = TestBed.createComponent(ContactForm);
    host = fixture.nativeElement as HTMLElement;
    document.body.appendChild(host);
    await fixture.whenStable();
  });

  afterEach(() => {
    host.remove();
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
   * Function type
   *
   * @description
   * Types a value in a text field of the form.
   *
   * @param {string} id - The field id.
   * @param {string} value - What the visitor types.
   */
  function type(id: string, value: string): void {
    const field: HTMLInputElement | HTMLTextAreaElement = element(`#${id}`) as
      HTMLInputElement | HTMLTextAreaElement;
    field.value = value;
    field.dispatchEvent(new Event('input'));
  }

  /**
   * Function choose
   *
   * @description
   * Picks a topic in the subject list.
   *
   * @param {string} label - The topic's label.
   * @returns {Promise<void>} Resolves once the choice shows.
   */
  async function choose(label: string): Promise<void> {
    element('cw-select button, cw-select [role="combobox"]').click();
    await fixture.whenStable();
    const option: HTMLElement | undefined = Array.from(
      document.querySelectorAll<HTMLElement>('[role="option"]'),
    ).find((candidate: HTMLElement) => candidate.textContent.trim() === label);
    option?.click();
    await fixture.whenStable();
  }

  /**
   * Function submit
   *
   * @description
   * Sends the form and waits for what follows.
   *
   * @returns {Promise<void>} Resolves once the view is stable.
   */
  async function submit(): Promise<void> {
    (element('button[type="submit"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await fixture.whenStable();
  }

  /**
   * Function errors
   *
   * @description
   * The errors the form shows.
   *
   * @returns {string[]} Their texts.
   */
  function errors(): string[] {
    return Array.from(host.querySelectorAll('cw-field-error'), (error: Element) =>
      error.textContent.trim(),
    );
  }

  it('shows no error before a first attempt, then every one and focuses the first field', async () => {
    expect(errors()).toEqual([]);
    expect(host.textContent).toContain('The answer will arrive at this address.');

    await submit();

    expect(errors()).toEqual([
      'Enter a valid address, for example camille.martin@example.com.',
      'Choose a subject.',
      'Describe your request in 20 characters at least.',
    ]);
    expect(document.activeElement?.id).toBe('contact-email');
    expect(send).not.toHaveBeenCalled();
  });

  it('counts the message against 2,000 characters and asks for 20 once trimmed', async () => {
    type('contact-email', 'camille@example.com');
    await choose('Personal data');
    type('contact-message', '   too short message   ');
    await submit();

    expect(errors()).toEqual(['Describe your request in 20 characters at least.']);
    expect(document.activeElement?.id).toBe('contact-message');
    expect(host.textContent).toContain('23 / 2,000');
  });

  it('sends the trimmed message, then confirms the subject and the address', async () => {
    send.mockResolvedValue('sent');
    type('contact-email', '  camille@example.com ');
    await choose('Two-step verification');
    type('contact-message', '  I lost my phone and my backup codes.  ');
    await submit();

    expect(send).toHaveBeenCalledWith({
      email: 'camille@example.com',
      subject: 'mfa',
      message: 'I lost my phone and my backup codes.',
    });
    expect(host.querySelector('[role="status"]')?.textContent).toContain('Message sent');
    expect(host.textContent).toContain(
      'Subject: Two-step verification. The Cadenway support team will answer you at camille@example.com.',
    );

    (element('#contact-again') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect((element('#contact-email') as HTMLInputElement).value).toBe('');
  });

  it.each([
    ['rate-limited', 'Too many messages in a short time'],
    ['unconfirmed', 'The message may not have been sent'],
    ['failed', 'The message was not sent'],
  ] as const)('keeps the message and says why when the answer is %s', async (outcome, title) => {
    send.mockResolvedValue(outcome);
    type('contact-email', 'camille@example.com');
    await choose('Other question');
    type('contact-message', 'A question that is long enough.');
    await submit();

    expect(host.querySelector('[role="alert"]')?.textContent).toContain(title);
    expect((element('#contact-message') as HTMLTextAreaElement).value).toBe(
      'A question that is long enough.',
    );
  });

  it('refuses an address the contact route would refuse', async () => {
    type('contact-email', 'camille..martin@example.com');
    await submit();

    expect(errors()[0]).toBe('Enter a valid address, for example camille.martin@example.com.');
  });

  it('counts and stops the message in Unicode code points', async () => {
    type('contact-message', `${'a'.repeat(1999)}\u{1F600}extra`);
    await fixture.whenStable();

    expect((element('#contact-message') as HTMLTextAreaElement).value).toBe(
      `${'a'.repeat(1999)}\u{1F600}`,
    );
    expect(host.textContent).toContain('2,000 / 2,000');
  });

  it('locks the fields while the message is on its way', async () => {
    let answer: (outcome: ContactOutcome) => void = () => undefined;
    send.mockReturnValue(
      new Promise<ContactOutcome>((resolve) => {
        answer = resolve;
      }),
    );
    type('contact-email', 'camille@example.com');
    await choose('Other question');
    type('contact-message', 'A question that is long enough.');
    await submit();

    expect((element('#contact-email') as HTMLInputElement).readOnly).toBe(true);
    expect((element('#contact-message') as HTMLTextAreaElement).readOnly).toBe(true);
    answer('failed');
    await submit();
    expect((element('#contact-email') as HTMLInputElement).readOnly).toBe(false);
  });
});
