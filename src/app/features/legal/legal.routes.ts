import type { Routes } from '@angular/router';

/**
 * Constant LEGAL_ROUTES
 *
 * @description
 * Serves the public help page and the provisional privacy and terms pages independently of the
 * landing page. The paths are English because the web application links to `/privacy`, `/terms`
 * and `/help`. The pages render inside the public site shell.
 *
 * @type {Routes}
 */
export const LEGAL_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('@layouts/site-shell/site-shell.component').then((layout) => layout.SiteShell),
    children: [
      {
        path: 'help',
        loadComponent: () =>
          import('./ui/pages/help-page/help-page.component').then((page) => page.HelpPage),
      },
      {
        path: 'privacy',
        loadComponent: () =>
          import('./ui/pages/privacy-page/privacy-page.component').then((page) => page.PrivacyPage),
      },
      {
        path: 'terms',
        loadComponent: () =>
          import('./ui/pages/terms-page/terms-page.component').then((page) => page.TermsPage),
      },
    ],
  },
];
