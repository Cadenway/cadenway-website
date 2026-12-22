import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorArrowRightBold } from '@ng-icons/phosphor-icons/bold';

import { HomeCardGrid } from '../../components/card-grid/card-grid.component';
import { HomeDetailCard } from '../../components/detail-card/detail-card.component';
import { HomeDrawing } from '../../components/drawing/drawing.component';
import { HomeSectionHeading } from '../../components/section-heading/section-heading.component';
import { InView } from '../../directives/in-view/in-view.directive';
import { HomeAutomationRules } from './automation-rules/automation-rules.component';
import { HomeColumnLimit } from './column-limit/column-limit.component';
import { HomeDependencyGantt } from './dependency-gantt/dependency-gantt.component';
import { HomeDocumentEditor } from './document-editor/document-editor.component';
import { HomeGoalProgress } from './goal-progress/goal-progress.component';
import { HomeMentionInbox } from './mention-inbox/mention-inbox.component';
import { HomeSprintWorkload } from './sprint-workload/sprint-workload.component';

/**
 * Component HomePlatform
 *
 * @description
 * The Platform section: seven details of the product, each a card with a picture of the application
 * above its title and one sentence, then a link to the comparison with other tools. The cards make
 * rows of two, three and two from 1040 px, two columns below, and a row to swipe on a phone. They
 * are static HTML; only the start of each picture's animation needs the browser.
 */
@Component({
  selector: 'cw-home-platform',
  imports: [
    HomeAutomationRules,
    HomeCardGrid,
    HomeColumnLimit,
    HomeDependencyGantt,
    HomeDetailCard,
    HomeDocumentEditor,
    HomeDrawing,
    HomeGoalProgress,
    HomeMentionInbox,
    HomeSectionHeading,
    HomeSprintWorkload,
    InView,
    NgIcon,
    RouterLink,
  ],
  providers: [provideIcons({ phosphorArrowRightBold })],
  templateUrl: './platform.component.html',
})
export class HomePlatform {}
