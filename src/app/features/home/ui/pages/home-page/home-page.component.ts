import { Component, inject } from '@angular/core';

import { PageMetadata } from '@core/seo';
import { HomeClosing } from '../../sections/closing/closing.component';
import { HomeDownload } from '../../sections/download/download.component';
import { HomeFaq } from '../../sections/faq/faq.component';
import { HomeHero } from '../../sections/hero/hero.component';
import { HomeKeyboard } from '../../sections/keyboard/keyboard.component';
import { HomeStatuses } from '../../sections/statuses/statuses.component';
import { HomeViews } from '../../sections/views/views.component';
import { HomeImport } from '../../sections/import/import.component';
import { HomePlatform } from '../../sections/platform/platform.component';
import { HomePricing } from '../../sections/pricing/pricing.component';

/**
 * Component HomePage
 *
 * @description
 * The public landing page, inside the site shell that carries the navigation: its sections in page
 * order, starting with the hero.
 */
@Component({
  selector: 'cw-home-page',
  imports: [
    HomeHero,
    HomeViews,
    HomeStatuses,
    HomeKeyboard,
    HomePlatform,
    HomeDownload,
    HomeImport,
    HomePricing,
    HomeFaq,
    HomeClosing,
  ],
  templateUrl: './home-page.component.html',
})
export class HomePage {
  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Sets the home metadata for prerender and browser navigation.
   *
   * @constructor
   */
  public constructor() {
    inject(PageMetadata).apply(
      $localize`:@@home.meta-title:Cadenway, project management for teams`,
      $localize`:@@home.meta-description:Cadenway brings together your team’s tasks, sprints, specs and goals. When someone changes a status, everyone sees it at once, and almost everything can be done from the keyboard.`,
      '/',
    );
  }
  // #endregion
}
