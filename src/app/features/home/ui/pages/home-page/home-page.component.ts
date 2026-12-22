import { Component, inject } from '@angular/core';

import { PageMetadata } from '@core/seo';
import { ArrivalScroll } from '../../directives/arrival-scroll/arrival-scroll.directive';
import { HomeClosing } from '../../sections/closing/closing.component';
import { HomeDownload } from '../../sections/download/download.component';
import { HomeFaq } from '../../sections/faq/faq.component';
import { HomeHero } from '../../sections/hero/hero.component';
import { HomeImport } from '../../sections/import/import.component';
import { HomeNews } from '../../sections/news/news.component';
import { HomeOnboarding } from '../../sections/onboarding/onboarding.component';
import { HomePlatform } from '../../sections/platform/platform.component';
import { HomePricing } from '../../sections/pricing/pricing.component';
import { HomeTask } from '../../sections/task/task.component';
import { HomeTemplates } from '../../sections/templates/templates.component';
import { HomeTrust } from '../../sections/trust/trust.component';
import { HomeViews } from '../../sections/views/views.component';

/**
 * Component HomePage
 *
 * @description
 * The public landing page, inside the site shell that carries the navigation: its sections in page
 * order, starting with the hero. `ArrivalScroll` keeps a visitor coming from another page on the
 * section they asked for while the drawings render.
 */
@Component({
  selector: 'cw-home-page',
  imports: [
    HomeHero,
    HomeViews,
    HomeTask,
    HomePlatform,
    HomeOnboarding,
    HomeDownload,
    HomeImport,
    HomeTemplates,
    HomeTrust,
    HomePricing,
    HomeFaq,
    HomeNews,
    HomeClosing,
  ],
  hostDirectives: [ArrivalScroll],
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
      $localize`:@@home.meta-description:Cadenway brings your team’s tasks, sprints, docs and goals together. When a status changes, the whole team sees it at once. For macOS, Windows, Linux and the web.`,
      '/',
    );
  }
  // #endregion
}
