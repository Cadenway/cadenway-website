import { formatNumber } from '@angular/common';
import { Component, inject, LOCALE_ID } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CwButton } from '@cadenway/ui/components/button';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorArrowRightBold } from '@ng-icons/phosphor-icons/bold';

import { WebappLinks } from '@core/webapp';
import { PLAN_CATALOG } from '../../../constants/plan-catalog/plan-catalog.constants';
import { HomeAppWindow } from '../../components/app-window/app-window.component';
import { HomeDesktopCall } from '../../components/desktop-call/desktop-call.component';
import { HomeDrawing } from '../../components/drawing/drawing.component';
import { HomeSprintBoard } from '../../components/sprint-board/sprint-board.component';

/**
 * Component HomeHero
 *
 * @description
 * First section of the home page (`#top`, labelled by its `h1`): a link to the Import section, the
 * promise, the lede, the call to download the desktop application, the call to start in the
 * browser, the free plan's member limit from `PLAN_CATALOG`, then sprint 14 in the application's
 * Board view.
 *
 * The heading is the largest contentful paint and has no entrance animation. The board is drawn in
 * HTML with the application's bricks, so it follows the theme and the language of the page; it sits
 * in a `@defer (hydrate never)` block and costs no script. It lies back in perspective from 760 px
 * and straightens while the page scrolls (`site-tilt` in `styles.css`, off when motion is to be
 * reduced); a phone shows the board alone, flat and larger.
 */
@Component({
  selector: 'cw-home-hero',
  imports: [
    CwButton,
    HomeAppWindow,
    HomeDesktopCall,
    HomeDrawing,
    HomeSprintBoard,
    NgIcon,
    RouterLink,
  ],
  providers: [provideIcons({ phosphorArrowRightBold })],
  templateUrl: './hero.component.html',
})
export class HomeHero {
  // #region Properties
  /**
   * Property signUpAddress
   *
   * @description
   * Sign-up screen of the web application, in the language of the page.
   *
   * @type {string}
   * @readonly
   */
  protected readonly signUpAddress: string = inject(WebappLinks).signUpAddress();

  /**
   * Property freeSeats
   *
   * @description
   * Members the free plan includes, formatted for the locale of the build.
   *
   * @type {string}
   * @readonly
   */
  protected readonly freeSeats: string = formatNumber(
    PLAN_CATALOG.free.limits.seatLimit ?? 0,
    inject(LOCALE_ID),
    '1.0-0',
  );
  // #endregion
}
