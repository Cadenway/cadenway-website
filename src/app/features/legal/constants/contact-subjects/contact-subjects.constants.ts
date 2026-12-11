import type { PublicContactSubmissionSubject } from '@cadenway/api-client';

/**
 * Interface ContactSubjectOption
 *
 * @description
 * A topic of the contact form, as the contact route names it, with its label.
 */
export interface ContactSubjectOption {
  // #region Properties
  /**
   * Property value
   *
   * @description
   * The `subject` the contact route takes (`PublicContactSubmission`).
   *
   * @type {PublicContactSubmissionSubject}
   * @readonly
   */
  readonly value: PublicContactSubmissionSubject;

  /**
   * Property label
   *
   * @description
   * Name of the topic in the language of the build.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;
  // #endregion
}

/**
 * Constant CONTACT_SUBJECTS
 *
 * @description
 * The topics of the contact form, in the mockup's order (`SUBJECTS` of `Legal.dc.html`), one per
 * value of the contract's `subject` enum.
 *
 * @type {readonly ContactSubjectOption[]}
 */
export const CONTACT_SUBJECTS: readonly ContactSubjectOption[] = [
  { value: 'login', label: $localize`:@@legal.contact.subject.login:Sign-in or password` },
  { value: 'mfa', label: $localize`:@@legal.contact.subject.mfa:Two-step verification` },
  { value: 'org', label: $localize`:@@legal.contact.subject.org:Invitation or organization` },
  { value: 'data', label: $localize`:@@legal.contact.subject.data:Personal data` },
  { value: 'other', label: $localize`:@@legal.contact.subject.other:Other question` },
];
