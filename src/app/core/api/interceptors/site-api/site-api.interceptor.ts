import type { HttpEvent, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { DOCUMENT, inject } from '@angular/core';
import type { Observable } from 'rxjs';

/**
 * Constant API_ORIGIN_DEFAULT
 *
 * @description
 * Origin of the API gateway on a local stack. The build carries this value in `index.html`
 * (`cw-api-origin`); the static server replaces it in every HTML page with the gateway of the
 * environment it runs in (`API_ORIGIN`), so it is also the string the server looks for.
 *
 * @type {string}
 */
export const API_ORIGIN_DEFAULT: string = 'http://api.cadenway.localhost';

/**
 * Function siteApiInterceptor
 *
 * @description
 * Sends the relative requests of `@cadenway/api-client` (`/v1/…`) to the API gateway named by the
 * page's `cw-api-origin` meta tag, without credentials: the site only calls the public form routes,
 * which take no session. Any other request goes out unchanged.
 *
 * @param {HttpRequest<unknown>} request - The request of the generated client.
 * @param {HttpHandlerFn} next - The next handler of the transport.
 * @returns {Observable<HttpEvent<unknown>>} The gateway's response.
 */
export function siteApiInterceptor(
  request: HttpRequest<unknown>,
  next: HttpHandlerFn,
): Observable<HttpEvent<unknown>> {
  if (!request.url.startsWith('/v1/')) {
    return next(request);
  }
  const gateway: URL = new URL(apiOrigin(inject(DOCUMENT)));
  return next(request.clone({ url: new URL(request.url, gateway).href, withCredentials: false }));
}

/**
 * Function apiOrigin
 *
 * @description
 * Reads the gateway origin from the page and keeps it only when it is an HTTP origin without
 * credentials or path; anything else falls back to the local stack.
 *
 * @param {Document} page - The document that carries the meta tag.
 * @returns {string} The gateway origin, such as `https://api.cadenway.com`.
 */
function apiOrigin(page: Document): string {
  const content: string = (
    page.querySelector('meta[name="cw-api-origin"]')?.getAttribute('content') ?? ''
  ).trim();
  try {
    const url: URL = new URL(content);
    return ['http:', 'https:'].includes(url.protocol) && url.username === '' && url.password === ''
      ? url.origin
      : API_ORIGIN_DEFAULT;
  } catch {
    return API_ORIGIN_DEFAULT;
  }
}
