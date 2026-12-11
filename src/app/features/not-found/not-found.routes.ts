import type { Routes } from '@angular/router';

/**
 * Constant NOT_FOUND_ROUTES
 *
 * @description
 * Shows the not-found page, inside the public site shell, for every address no other feature
 * matches. The explicit `404` path is the one the build prerenders (`404/index.html` in each locale),
 * which the static server answers with the 404 status for an unknown address; the wildcard shows the
 * same page when the browser router follows an unknown link, so hydration finds the prerendered tree.
 * The application registers these routes last.
 *
 * @type {Routes}
 */
export const NOT_FOUND_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('@layouts/site-shell/site-shell.component').then((layout) => layout.SiteShell),
    children: [
      {
        path: '404',
        loadComponent: () =>
          import('./ui/pages/not-found-page/not-found-page.component').then(
            (page) => page.NotFoundPage,
          ),
      },
      {
        path: '**',
        loadComponent: () =>
          import('./ui/pages/not-found-page/not-found-page.component').then(
            (page) => page.NotFoundPage,
          ),
      },
    ],
  },
];
