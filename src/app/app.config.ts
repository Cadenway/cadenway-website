import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { type ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration, withI18nSupport } from '@angular/platform-browser';
import { provideRouter, withInMemoryScrolling } from '@angular/router';

import { siteApiInterceptor } from '@core/api';

import { APP_ROUTES } from './app.routes';

/**
 * Constant appConfig
 *
 * @description
 * Root providers shared by the browser and the prerendering build.
 *
 * @type {ApplicationConfig}
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // A section link (`/#features`) scrolls to its section, and a new page starts at the top while
    // back and forward restore the position the visitor left.
    provideRouter(
      APP_ROUTES,
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
    ),
    // The browser takes over the prerendered HTML instead of rendering it again, i18n blocks included.
    // Since Angular 22 this includes incremental hydration and event replay: a section keeps its
    // prerendered HTML until its `@defer` hydrate trigger fires (features/home/FEATURE.md,
    // "Sections"), and a click before hydration is replayed instead of lost.
    provideClientHydration(withI18nSupport()),
    // The generated client of the public form routes (`@cadenway/api-client`), sent to the API gateway
    // of the environment (`cw-api-origin` in `index.html`). Nothing is requested during prerender.
    provideHttpClient(withFetch(), withInterceptors([siteApiInterceptor])),
  ],
};
