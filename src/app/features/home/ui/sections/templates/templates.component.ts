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
  HOME_TEMPLATE_AGENCY,
  HOME_TEMPLATE_DEVELOPMENT,
  type HomeTemplateColumn,
} from './templates.constants';

/**
 * Component HomeTemplates
 *
 * @description
 * The templates section of the home page (`#templates`, labelled by its `h2`): three cards, one per
 * template the web application offers when a workspace is created (Software development, Marketing,
 * Agency and clients), each with a picture of a space started from it, what it is for and a link to
 * the sign-up screen, which leads to the choice. The middle card shows a launch plan in the Gantt
 * view, the two others a board.
 *
 * The pictures are decoration (`HomeDrawing`); the text of each card is the one the
 * application shows for the template.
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
   * Property development
   *
   * @description
   * Board of the Software development template.
   *
   * @type {readonly HomeTemplateColumn[]}
   * @readonly
   */
  protected readonly development: readonly HomeTemplateColumn[] = HOME_TEMPLATE_DEVELOPMENT;

  /**
   * Property agency
   *
   * @description
   * Board of the Agency and clients template.
   *
   * @type {readonly HomeTemplateColumn[]}
   * @readonly
   */
  protected readonly agency: readonly HomeTemplateColumn[] = HOME_TEMPLATE_AGENCY;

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
