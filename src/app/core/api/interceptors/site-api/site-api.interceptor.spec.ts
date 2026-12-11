import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  type TestRequest,
} from '@angular/common/http/testing';
import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';

import { siteApiInterceptor } from './site-api.interceptor';

/**
 * Function clientFor
 *
 * @description
 * Configures an HTTP client behind the interceptor, on a page that declares a gateway origin.
 *
 * @param {string | null} origin - Content of the `cw-api-origin` tag, or null for no tag.
 * @returns {HttpClient} The client.
 */
function clientFor(origin: string | null): HttpClient {
  const page: Document = document.implementation.createHTMLDocument('');
  if (origin !== null) {
    const tag: HTMLMetaElement = page.createElement('meta');
    tag.name = 'cw-api-origin';
    tag.content = origin;
    page.head.appendChild(tag);
  }
  TestBed.configureTestingModule({
    providers: [
      { provide: DOCUMENT, useValue: page },
      provideHttpClient(withInterceptors([siteApiInterceptor])),
      provideHttpClientTesting(),
    ],
  });
  return TestBed.inject(HttpClient);
}

describe('siteApiInterceptor', () => {
  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
    TestBed.resetTestingModule();
  });

  it.each([
    ['https://api.cadenway.com', 'https://api.cadenway.com/v1/contact-submissions'],
    [
      'https://api.staging.cadenway.com/',
      'https://api.staging.cadenway.com/v1/contact-submissions',
    ],
    [null, 'http://api.cadenway.localhost/v1/contact-submissions'],
    ['', 'http://api.cadenway.localhost/v1/contact-submissions'],
    ['javascript:alert(1)', 'http://api.cadenway.localhost/v1/contact-submissions'],
    [
      'https://user:secret@api.cadenway.com',
      'http://api.cadenway.localhost/v1/contact-submissions',
    ],
  ])('sends /v1/ requests to the gateway named %s, without credentials', (origin, expected) => {
    clientFor(origin).post('/v1/contact-submissions', {}).subscribe();

    const request: TestRequest = TestBed.inject(HttpTestingController).expectOne(expected);
    expect(request.request.withCredentials).toBe(false);
    request.flush(null, { status: 202, statusText: 'Accepted' });
  });

  it('leaves other requests alone', () => {
    clientFor('https://api.cadenway.com').get('/media/logo.svg').subscribe();

    TestBed.inject(HttpTestingController).expectOne('/media/logo.svg').flush('');
  });
});
