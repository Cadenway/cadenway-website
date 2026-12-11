import type { Routes } from '@angular/router';

/**
 * Constant APP_ROUTES
 *
 * @description
 * Route table of the site; each page is prerendered. The not-found routes come last: they hold the
 * wildcard that catches every address the other features do not match.
 *
 * @type {Routes}
 */
export const APP_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadChildren: () => import('@features/home/home.routes').then((entry) => entry.HOME_ROUTES),
  },
  {
    path: '',
    loadChildren: () => import('@features/legal/legal.routes').then((entry) => entry.LEGAL_ROUTES),
  },
  {
    path: '',
    loadChildren: () =>
      import('@features/not-found/not-found.routes').then((entry) => entry.NOT_FOUND_ROUTES),
  },
];
