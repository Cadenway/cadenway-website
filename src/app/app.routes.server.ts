import { RenderMode, type ServerRoute } from '@angular/ssr';

/**
 * Constant serverRoutes
 *
 * @description
 * Rendering mode of each route: every route is prerendered at build time, because the site ships as
 * static files and must be readable by search engines without running scripts. The build skips the
 * application's wildcard route, which has no address of its own; the not-found page is prerendered
 * through its explicit `404` path.
 *
 * @type {ServerRoute[]}
 */
export const serverRoutes: ServerRoute[] = [{ path: '**', renderMode: RenderMode.Prerender }];
