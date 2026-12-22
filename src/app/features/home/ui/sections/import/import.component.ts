import { Component } from '@angular/core';
import { CwStatusIcon, type CwStatusKey } from '@cadenway/ui/components/status-icon';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorFileCsvBold,
  phosphorFlagBold,
  phosphorUsersBold,
} from '@ng-icons/phosphor-icons/bold';

import { SAMPLE_STATUS_LABELS } from '../../../constants/sample-workspace/sample-workspace.constants';
import { HomeSectionHeading } from '../../components/section-heading/section-heading.component';
import { InView } from '../../directives/in-view/in-view.directive';
import {
  HOME_IMPORT_LINKS,
  HOME_IMPORT_SOURCE_STATUSES,
  HOME_IMPORT_TARGET_STATUSES,
  type HomeImportSourceStatus,
  type HomeImportTargetStatus,
} from './import.constants';

/**
 * Component HomeImport
 *
 * @description
 * The import section of the home page (`#import`, labelled by its `h2`): one picture, the statuses
 * of a Jira export joined to the Cadenway statuses they become, then the three steps of a move in
 * equal columns.
 *
 * The picture is `inert` and hidden from assistive technologies; a visually hidden sentence says
 * the same mapping. It fills the width it is given at its own text size rather than being scaled,
 * so it stays readable on a phone, and `data-drawing` keeps the visitor's text settings out of its
 * fixed rows. The first time it comes into view the lines draw themselves from left to right, then
 * the Cadenway statuses appear; `cwInView` starts it and nothing else hydrates.
 */
@Component({
  selector: 'cw-home-import',
  imports: [CwStatusIcon, HomeSectionHeading, InView, NgIcon],
  providers: [provideIcons({ phosphorFileCsvBold, phosphorFlagBold, phosphorUsersBold })],
  templateUrl: './import.component.html',
})
export class HomeImport {
  // #region Properties
  /**
   * Property sources
   *
   * @description
   * Statuses of the export, in the left column.
   *
   * @type {readonly HomeImportSourceStatus[]}
   * @readonly
   */
  protected readonly sources: readonly HomeImportSourceStatus[] = HOME_IMPORT_SOURCE_STATUSES;

  /**
   * Property targets
   *
   * @description
   * Cadenway statuses, in the right column.
   *
   * @type {readonly HomeImportTargetStatus[]}
   * @readonly
   */
  protected readonly targets: readonly HomeImportTargetStatus[] = HOME_IMPORT_TARGET_STATUSES;

  /**
   * Property links
   *
   * @description
   * Paths of the lines between the two columns.
   *
   * @type {readonly string[]}
   * @readonly
   */
  protected readonly links: readonly string[] = HOME_IMPORT_LINKS;

  /**
   * Property labels
   *
   * @description
   * Names of the Cadenway statuses.
   *
   * @type {Readonly<Record<CwStatusKey, string>>}
   * @readonly
   */
  protected readonly labels: Readonly<Record<CwStatusKey, string>> = SAMPLE_STATUS_LABELS;
  // #endregion
}
