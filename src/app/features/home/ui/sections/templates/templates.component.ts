import { Component, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorArrowRightBold } from '@ng-icons/phosphor-icons/bold';

import { WebappLinks } from '@core/webapp';
import { HomeCardGrid } from '../../components/card-grid/card-grid.component';
import { HomeDetailCard } from '../../components/detail-card/detail-card.component';
import { HomeDrawing } from '../../components/drawing/drawing.component';
import { HomeSectionHeading } from '../../components/section-heading/section-heading.component';
import { InView } from '../../directives/in-view/in-view.directive';
import { HomeTemplateBoard } from './template-board/template-board.component';
import { HomeTemplateSchedule } from './template-schedule/template-schedule.component';
import {
  HOME_TEMPLATE_HIRING,
  HOME_TEMPLATE_SPRINT,
  type HomeTemplateColumn,
} from './templates.constants';

/**
 * Component HomeTemplates
 *
 * @description
 * The templates section of the home page (`#templates`, labelled by its `h2`): three cards, one per
 * template, each with a picture of the space it creates, what it sets up and a link to the sign-up
 * screen of the web application. The middle card shows the launch plan in the Gantt view, the two
 * others a board.
 *
 * The pictures are decoration (`HomeDrawing`); the text of each card says what the template holds.
 * The links are plain links of the prerendered page, each named after its template. Nothing
 * hydrates but `cwInView`, which plays the entry of each picture once.
 */
@Component({
  selector: 'cw-home-templates',
  imports: [
    HomeCardGrid,
    HomeDetailCard,
    HomeDrawing,
    HomeSectionHeading,
    HomeTemplateBoard,
    HomeTemplateSchedule,
    InView,
    NgIcon,
  ],
  providers: [provideIcons({ phosphorArrowRightBold })],
  templateUrl: './templates.component.html',
})
export class HomeTemplates {
  // #region Properties
  /**
   * Property sprint
   *
   * @description
   * Board of the product sprint template.
   *
   * @type {readonly HomeTemplateColumn[]}
   * @readonly
   */
  protected readonly sprint: readonly HomeTemplateColumn[] = HOME_TEMPLATE_SPRINT;

  /**
   * Property hiring
   *
   * @description
   * Board of the hiring template.
   *
   * @type {readonly HomeTemplateColumn[]}
   * @readonly
   */
  protected readonly hiring: readonly HomeTemplateColumn[] = HOME_TEMPLATE_HIRING;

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
  // #endregion
}
