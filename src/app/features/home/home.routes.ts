import type { Routes } from '@angular/router';
import { provideCadenwayIcons } from '@cadenway/icons';

/**
 * Constant HOME_ROUTES
 *
 * @description
 * Loads the public home page independently of the legal feature. The route registers the icon
 * names of `@cadenway/icons` for `<ng-icon>` and the `@cadenway/ui` bricks: the registry stays in
 * this lazy chunk instead of the initial bundle.
 *
 * @type {Routes}
 */
export const HOME_ROUTES: Routes = [
  {
    path: '',
    providers: [provideCadenwayIcons()],
    loadComponent: () =>
      import('./ui/pages/home-page/home-page.component').then((page) => page.HomePage),
  },
];
