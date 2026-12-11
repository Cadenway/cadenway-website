import { DecimalPipe, DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  inject,
  type Signal,
  signal,
  type WritableSignal,
} from '@angular/core';
import {
  CwAlert,
  CwAlertActions,
  CwAlertDescription,
  CwAlertTitle,
} from '@cadenway/ui/components/alert';
import { CwButton } from '@cadenway/ui/components/button';
import {
  CwField,
  CwFieldDescription,
  CwFieldError,
  CwFieldLabel,
} from '@cadenway/ui/components/field';
import { CwInput } from '@cadenway/ui/components/input';
import { CwSelect, CwSelectOption } from '@cadenway/ui/components/select';
import { CwTextarea } from '@cadenway/ui/components/textarea';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorPaperPlaneTiltBold } from '@ng-icons/phosphor-icons/bold';

import {
  CONTACT_SUBJECTS,
  type ContactSubjectOption,
} from '../../../constants/contact-subjects/contact-subjects.constants';
import {
  type ContactOutcome,
  type ContactSubject,
  ContactSubmissions,
} from '../../../data-access/contact-submissions/contact-submissions.service';

/**
 * Constant MESSAGE_MAX
 *
 * @description
 * Longest message the contact route takes (`maxLength` of `PublicContactSubmission.message`).
 *
 * @type {number}
 */
const MESSAGE_MAX: number = 2000;

/**
 * Constant MESSAGE_MIN
 *
 * @description
 * Shortest message, once trimmed, the contact route takes (`minLength`).
 *
 * @type {number}
 */
const MESSAGE_MIN: number = 20;

/**
 * Constant EMAIL_MAX
 *
 * @description
 * Longest address the contact route takes (`PublicSiteEmail`).
 *
 * @type {number}
 */
const EMAIL_MAX: number = 254;

/**
 * Constant EMAIL_PATTERN
 *
 * @description
 * The address check of the contact route: the default email pattern of Zod 4 (`z.email()`), which
 * `SubmitContactFormBody` of `@cadenway/contracts` applies. An address the route would refuse is
 * flagged on the field instead of failing as a sending error.
 *
 * @type {RegExp}
 */
const EMAIL_PATTERN: RegExp =
  /^(?:[A-Za-z0-9_'+-]+\.)*[A-Za-z0-9_'+-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/u;

/**
 * Interface SentMessage
 *
 * @description
 * What the confirmation repeats of a recorded message.
 */
interface SentMessage {
  // #region Properties
  /**
   * Property subject
   *
   * @description
   * Label of the topic.
   *
   * @type {string}
   * @readonly
   */
  readonly subject: string;

  /**
   * Property email
   *
   * @description
   * Address the answer goes to.
   *
   * @type {string}
   * @readonly
   */
  readonly email: string;
  // #endregion
}

/**
 * Component ContactForm
 *
 * @description
 * The contact form of the help page (`Legal.dc.html`): the visitor's address, a topic and a message
 * to Cadenway support, sent through the public contact route. The errors show only after a first
 * attempt to send, which also moves the focus to the first field to fix. While the message goes, the
 * button says so; once recorded, a confirmation repeats the topic and the address and offers to
 * write another message. A refusal for too many messages, or a failure, is said above the button and
 * keeps what was typed. `focusEmail()` brings the visitor to the form from elsewhere on the page.
 */
@Component({
  selector: 'cw-contact-form',
  imports: [
    CwAlert,
    DecimalPipe,
    CwAlertActions,
    CwAlertDescription,
    CwAlertTitle,
    CwButton,
    CwField,
    CwFieldDescription,
    CwFieldError,
    CwFieldLabel,
    CwInput,
    CwSelect,
    CwSelectOption,
    CwTextarea,
    NgIcon,
  ],
  providers: [provideIcons({ phosphorPaperPlaneTiltBold })],
  templateUrl: './contact-form.component.html',
})
export class ContactForm {
  // #region Properties
  /**
   * Property subjects
   *
   * @description
   * The topics of the subject list.
   *
   * @type {readonly ContactSubjectOption[]}
   * @readonly
   */
  protected readonly subjects: readonly ContactSubjectOption[] = CONTACT_SUBJECTS;

  /**
   * Property messageMax
   *
   * @description
   * Longest message, shown by the counter.
   *
   * @type {number}
   * @readonly
   */
  protected readonly messageMax: number = MESSAGE_MAX;

  /**
   * Property messageLength
   *
   * @description
   * Length of the message in Unicode code points, as the contact route counts it.
   *
   * @type {Signal<number>}
   * @readonly
   */
  protected readonly messageLength: Signal<number> = computed(
    () => Array.from(this.message()).length,
  );

  /**
   * Property email
   *
   * @description
   * The address typed.
   *
   * @type {WritableSignal<string>}
   * @readonly
   */
  protected readonly email: WritableSignal<string> = signal('');

  /**
   * Property subject
   *
   * @description
   * The topic chosen, or null.
   *
   * @type {WritableSignal<ContactSubject | null>}
   * @readonly
   */
  protected readonly subject: WritableSignal<ContactSubject | null> = signal(null);

  /**
   * Property message
   *
   * @description
   * The message typed.
   *
   * @type {WritableSignal<string>}
   * @readonly
   */
  protected readonly message: WritableSignal<string> = signal('');

  /**
   * Property tried
   *
   * @description
   * Whether the visitor tried to send, which shows the errors.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  protected readonly tried: WritableSignal<boolean> = signal(false);

  /**
   * Property sending
   *
   * @description
   * Whether a message is on its way.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  protected readonly sending: WritableSignal<boolean> = signal(false);

  /**
   * Property problem
   *
   * @description
   * Why the last message did not go, or null.
   *
   * @type {WritableSignal<Exclude<ContactOutcome, 'sent'> | null>}
   * @readonly
   */
  protected readonly problem: WritableSignal<Exclude<ContactOutcome, 'sent'> | null> = signal(null);

  /**
   * Property sent
   *
   * @description
   * The recorded message the confirmation repeats, or null while writing.
   *
   * @type {WritableSignal<SentMessage | null>}
   * @readonly
   */
  protected readonly sent: WritableSignal<SentMessage | null> = signal(null);

  /**
   * Property emailValid
   *
   * @description
   * Whether the address looks like one.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  protected readonly emailValid: Signal<boolean> = computed(() => {
    const email: string = this.email().trim();
    return email.length <= EMAIL_MAX && EMAIL_PATTERN.test(email);
  });

  /**
   * Property messageValid
   *
   * @description
   * Whether the message holds at least 20 characters once trimmed (code points, as the route counts).
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  protected readonly messageValid: Signal<boolean> = computed(
    () => Array.from(this.message().trim()).length >= MESSAGE_MIN,
  );

  /**
   * Property document
   *
   * @description
   * The page, to move the focus to a field.
   *
   * @type {Document}
   * @readonly
   */
  private readonly document: Document = inject(DOCUMENT);

  /**
   * Property submissions
   *
   * @description
   * Sends the messages through the contact route.
   *
   * @type {ContactSubmissions}
   * @readonly
   */
  private readonly submissions: ContactSubmissions = inject(ContactSubmissions);
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Takes over what the visitor typed in the prerendered fields before the form hydrated.
   *
   * @constructor
   */
  public constructor() {
    afterNextRender(() => {
      this.readFields();
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method focusEmail
   *
   * @description
   * Scrolls to the form and puts the focus in its first field, or on the confirmation's button
   * once a message is sent.
   */
  public focusEmail(): void {
    this.document.getElementById('contact')?.scrollIntoView({ block: 'start' });
    const target: HTMLElement | null = this.document.getElementById(
      this.sent() === null ? 'contact-email' : 'contact-again',
    );
    target?.focus({ preventScroll: true });
  }

  /**
   * Method typeEmail
   *
   * @description
   * Follows the address field.
   *
   * @param {Event} event - The input event of the field.
   */
  protected typeEmail(event: Event): void {
    this.email.set((event.target as HTMLInputElement).value);
  }

  /**
   * Method typeMessage
   *
   * @description
   * Follows the message field and stops it at 2,000 characters, counted in Unicode code points
   * like the contact route (a `maxlength` attribute would count UTF-16 units).
   *
   * @param {Event} event - The input event of the field.
   */
  protected typeMessage(event: Event): void {
    const field: HTMLTextAreaElement = event.target as HTMLTextAreaElement;
    const characters: string[] = Array.from(field.value);
    if (characters.length > MESSAGE_MAX) field.value = characters.slice(0, MESSAGE_MAX).join('');
    this.message.set(field.value);
  }

  /**
   * Method submit
   *
   * @description
   * Checks the fields, focuses the first to fix, or sends the message and shows what became of it.
   *
   * @param {Event} event - The submit event of the form.
   */
  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    if (this.sending()) return;
    this.readFields();
    this.tried.set(true);
    const subject: ContactSubject | null = this.subject();
    const invalid: string | null = !this.emailValid()
      ? 'contact-email'
      : subject === null
        ? 'contact-subject'
        : !this.messageValid()
          ? 'contact-message'
          : null;
    if (invalid !== null || subject === null) {
      this.document.getElementById(invalid ?? 'contact-subject')?.focus();
      return;
    }
    this.sending.set(true);
    this.problem.set(null);
    const email: string = this.email().trim();
    const outcome: ContactOutcome = await this.submissions.send({
      email,
      subject,
      message: this.message().trim(),
    });
    this.sending.set(false);
    if (outcome !== 'sent') {
      this.problem.set(outcome);
      return;
    }
    const label: string =
      CONTACT_SUBJECTS.find((option: ContactSubjectOption) => option.value === subject)?.label ??
      '';
    this.sent.set({ subject: label, email });
    this.focusLater('contact-again');
  }

  /**
   * Method writeAgain
   *
   * @description
   * Empties the form for another message and puts the focus in its first field.
   */
  protected writeAgain(): void {
    this.email.set('');
    this.subject.set(null);
    this.message.set('');
    this.tried.set(false);
    this.problem.set(null);
    this.sent.set(null);
    this.focusLater('contact-email');
  }

  /**
   * Method readFields
   *
   * @description
   * Copies the text fields' current values into the form state, so text typed before hydration,
   * or filled by the browser without an input event, is checked and sent like typed text.
   */
  private readFields(): void {
    const email: HTMLInputElement | null = this.document.querySelector('#contact-email');
    const message: HTMLTextAreaElement | null = this.document.querySelector('#contact-message');
    if (email !== null) this.email.set(email.value);
    if (message !== null) this.message.set(message.value);
  }

  /**
   * Method focusLater
   *
   * @description
   * Focuses an element once the view shows it.
   *
   * @param {string} id - The element id.
   */
  private focusLater(id: string): void {
    setTimeout(() => this.document.getElementById(id)?.focus(), 0);
  }
  // #endregion
}
