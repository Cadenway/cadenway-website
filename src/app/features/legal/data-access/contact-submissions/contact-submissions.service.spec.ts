import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  type TestRequest,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  type ContactMessage,
  type ContactOutcome,
  ContactSubmissions,
  SEND_DEADLINE_MS,
} from './contact-submissions.service';

/**
 * Constant MESSAGE
 *
 * @description
 * A valid message to send.
 *
 * @type {ContactMessage}
 */
const MESSAGE: ContactMessage = {
  email: 'camille@example.com',
  subject: 'login',
  message: 'I can no longer sign in to my account.',
};

/**
 * Constant UUID_V4
 *
 * @description
 * Shape of the `Idempotency-Key` the contact route takes: a lowercase random UUID.
 *
 * @type {RegExp}
 */
const UUID_V4: RegExp = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;

describe('ContactSubmissions', () => {
  let service: ContactSubmissions;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ContactSubmissions);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    TestBed.resetTestingModule();
  });

  /**
   * Function answer
   *
   * @description
   * Sends a message and answers its request with a status.
   *
   * @param {ContactMessage} message - The message.
   * @param {number} status - The status of the answer.
   * @returns {Promise<{ outcome: ContactOutcome; key: string | null }>} The outcome and the key sent.
   */
  async function answer(
    message: ContactMessage,
    status: number,
  ): Promise<{ outcome: ContactOutcome; key: string | null }> {
    const sending: Promise<ContactOutcome> = service.send(message);
    const request: TestRequest = http.expectOne('/v1/contact-submissions');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(message);
    const key: string | null = request.request.headers.get('Idempotency-Key');
    if (status === 202) request.flush(null, { status, statusText: 'Accepted' });
    else if (status === 0) request.error(new ProgressEvent('error'));
    else request.flush({ code: 'x' }, { status, statusText: 'Error' });
    return { outcome: await sending, key };
  }

  it('posts the message with a random UUIDv4 key and reports it sent', async () => {
    const { outcome, key }: { outcome: ContactOutcome; key: string | null } = await answer(
      MESSAGE,
      202,
    );

    expect(outcome).toBe('sent');
    expect(key).toMatch(UUID_V4);
  });

  it('reports too many messages, and keeps the key for a retry of the same message', async () => {
    const first: { outcome: ContactOutcome; key: string | null } = await answer(MESSAGE, 429);
    const retry: { outcome: ContactOutcome; key: string | null } = await answer(MESSAGE, 202);

    expect(first.outcome).toBe('rate-limited');
    expect(retry.key).toBe(first.key);
  });

  it.each([400, 409, 503])('reports a %s answer as not sent', async (status) => {
    expect((await answer(MESSAGE, status)).outcome).toBe('failed');
  });

  it('reports a dropped connection as unconfirmed, the key kept for the retry', async () => {
    const first: { outcome: ContactOutcome; key: string | null } = await answer(MESSAGE, 0);
    const retry: { outcome: ContactOutcome; key: string | null } = await answer(MESSAGE, 202);

    expect(first.outcome).toBe('unconfirmed');
    expect(retry.key).toBe(first.key);
  });

  it('takes a new key for a changed message, after a success and after a reused key', async () => {
    const failed: { outcome: ContactOutcome; key: string | null } = await answer(MESSAGE, 503);
    const changed: { outcome: ContactOutcome; key: string | null } = await answer(
      { ...MESSAGE, subject: 'other' },
      202,
    );
    const next: { outcome: ContactOutcome; key: string | null } = await answer(
      { ...MESSAGE, subject: 'other' },
      422,
    );
    const afterReuse: { outcome: ContactOutcome; key: string | null } = await answer(
      { ...MESSAGE, subject: 'other' },
      202,
    );

    expect(changed.key).not.toBe(failed.key);
    expect(next.key).not.toBe(changed.key);
    expect(afterReuse.key).not.toBe(next.key);
  });

  it('keeps the key of a newer message when an older one succeeds meanwhile', async () => {
    const first: Promise<ContactOutcome> = service.send(MESSAGE);
    const older: TestRequest = http.expectOne('/v1/contact-submissions');
    const changed: ContactMessage = { ...MESSAGE, message: `${MESSAGE.message} More details.` };
    const second: Promise<ContactOutcome> = service.send(changed);
    const newer: TestRequest = http.expectOne('/v1/contact-submissions');

    older.flush(null, { status: 202, statusText: 'Accepted' });
    await first;
    newer.error(new ProgressEvent('error'));
    await second;

    const retry: Promise<ContactOutcome> = service.send(changed);
    const again: TestRequest = http.expectOne('/v1/contact-submissions');
    expect(again.request.headers.get('Idempotency-Key')).toBe(
      newer.request.headers.get('Idempotency-Key'),
    );
    again.flush(null, { status: 202, statusText: 'Accepted' });
    expect(await retry).toBe('sent');
  });

  it('gives up on an answer that never comes and keeps the key for the retry', async () => {
    vi.useFakeTimers();
    try {
      const outcome: Promise<ContactOutcome> = service.send(MESSAGE);
      const stalled: TestRequest = http.expectOne('/v1/contact-submissions');
      await vi.advanceTimersByTimeAsync(SEND_DEADLINE_MS);

      expect(await outcome).toBe('unconfirmed');
      expect(stalled.cancelled).toBe(true);
      const retry: Promise<ContactOutcome> = service.send(MESSAGE);
      const again: TestRequest = http.expectOne('/v1/contact-submissions');
      expect(again.request.headers.get('Idempotency-Key')).toBe(
        stalled.request.headers.get('Idempotency-Key'),
      );
      again.flush(null, { status: 202, statusText: 'Accepted' });
      expect(await retry).toBe('sent');
    } finally {
      vi.useRealTimers();
    }
  });
});
