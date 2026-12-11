import { HttpErrorResponse } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { type PublicContactSubmissionSubject, SiteService } from '@cadenway/api-client';
import { firstValueFrom, timeout, TimeoutError } from 'rxjs';

/**
 * Constant SEND_DEADLINE_MS
 *
 * @description
 * How long a message may wait for the gateway's answer, in milliseconds. Past it the form gets
 * its fields back as after a failure, and the key stays for a retry of the same message, which
 * the route then treats as the same submission.
 *
 * @type {number}
 */
export const SEND_DEADLINE_MS: number = 30_000;

/**
 * Type ContactSubject
 *
 * @description
 * Topic of a contact message, one of the public contact route's subjects.
 *
 * @type {PublicContactSubmissionSubject}
 */
export type ContactSubject = PublicContactSubmissionSubject;

/**
 * Interface ContactMessage
 *
 * @description
 * A message to Cadenway support, as the public contact route takes it (`PublicContactSubmission`
 * of `components/public-site.yaml` in cadenway-api-contracts).
 */
export interface ContactMessage {
  // #region Properties
  /**
   * Property email
   *
   * @description
   * Address the answer goes to, without surrounding whitespace.
   *
   * @type {string}
   * @readonly
   */
  readonly email: string;

  /**
   * Property subject
   *
   * @description
   * Topic chosen in the form.
   *
   * @type {PublicContactSubmissionSubject}
   * @readonly
   */
  readonly subject: PublicContactSubmissionSubject;

  /**
   * Property message
   *
   * @description
   * Plain text, 20 to 2,000 characters once trimmed.
   *
   * @type {string}
   * @readonly
   */
  readonly message: string;
  // #endregion
}

/**
 * Type ContactOutcome
 *
 * @description
 * What became of a message: recorded for delivery, refused for too many messages in a short time,
 * unknown (no answer: the connection dropped or the deadline passed, so the route may have recorded
 * it), or not sent (the service unavailable, a request the route refused).
 *
 * @type {'sent' | 'rate-limited' | 'unconfirmed' | 'failed'}
 */
export type ContactOutcome = 'sent' | 'rate-limited' | 'unconfirmed' | 'failed';

/**
 * Service ContactSubmissions
 *
 * @description
 * Sends the help page's messages through the public contact route (`POST /v1/contact-submissions`,
 * `submitContactForm` of `@cadenway/api-client`). Each message carries a random `Idempotency-Key`;
 * sending the same message again (a retry after a failure) reuses it, so the gateway records it once,
 * and any change of the message takes a new one.
 */
@Service()
export class ContactSubmissions {
  // #region Properties
  /**
   * Property site
   *
   * @description
   * The generated client of the public site routes.
   *
   * @type {SiteService}
   * @readonly
   */
  private readonly site: SiteService = inject(SiteService);

  /**
   * Property pending
   *
   * @description
   * The last message tried and its key, kept until it is recorded.
   *
   * @type {{ payload: string; key: string } | null}
   */
  private pending: { payload: string; key: string } | null = null;
  // #endregion

  // #region Methods
  /**
   * Method send
   *
   * @description
   * Sends a message and tells what became of it; never throws.
   *
   * @param {ContactMessage} message - The message, already validated by the form.
   * @returns {Promise<ContactOutcome>} The outcome.
   */
  public async send(message: ContactMessage): Promise<ContactOutcome> {
    const payload: string = JSON.stringify([message.email, message.subject, message.message]);
    if (this.pending?.payload !== payload) {
      this.pending = { payload, key: crypto.randomUUID() };
    }
    const attempt: { payload: string; key: string } = this.pending;
    try {
      await firstValueFrom(
        this.site
          .submitContactForm(
            { email: message.email, subject: message.subject, message: message.message },
            { headers: { 'Idempotency-Key': attempt.key } },
          )
          .pipe(timeout(SEND_DEADLINE_MS)),
        { defaultValue: undefined },
      );
      this.forget(attempt);
      return 'sent';
    } catch (error: unknown) {
      if (error instanceof HttpErrorResponse && error.status === 422) {
        // The key was used for another message: the next try takes a new one.
        this.forget(attempt);
      }
      if (error instanceof TimeoutError) return 'unconfirmed';
      if (!(error instanceof HttpErrorResponse)) return 'failed';
      if (error.status === 0) return 'unconfirmed';
      return error.status === 429 ? 'rate-limited' : 'failed';
    }
  }

  /**
   * Method forget
   *
   * @description
   * Drops the key of a finished attempt, unless a newer message took its place meanwhile: an
   * older answer never takes the key a pending retry still needs.
   *
   * @param {{ payload: string; key: string }} attempt - The finished attempt.
   */
  private forget(attempt: { payload: string; key: string }): void {
    if (this.pending === attempt) this.pending = null;
  }
  // #endregion
}
