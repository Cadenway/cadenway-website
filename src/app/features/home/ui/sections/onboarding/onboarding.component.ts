import { Component } from '@angular/core';
import { CwAvatar } from '@cadenway/ui/components/avatar';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorCheckBold,
  phosphorCheckSquareBold,
  phosphorDotsSixVerticalBold,
  phosphorDotsThreeBold,
  phosphorFileTextBold,
  phosphorGitBranchBold,
  phosphorListChecksBold,
  phosphorPlusBold,
  phosphorUsersBold,
} from '@ng-icons/phosphor-icons/bold';

import { SAMPLE_PEOPLE } from '../../../constants/sample-workspace/sample-workspace.constants';
import { HomeSectionHeading } from '../../components/section-heading/section-heading.component';
import { InView } from '../../directives/in-view/in-view.directive';
import { HOME_ONBOARDING_STEPS, type HomeOnboardingStep } from './onboarding.constants';

/**
 * Component HomeOnboarding
 *
 * @description
 * The onboarding section of the home page (`#onboarding`, labelled by its `h2`): on one filled
 * tile, the journey a team builds for its project, then the same journey as a new teammate sees it,
 * three steps out of four checked.
 *
 * Both panels are pictures, `inert` and hidden from assistive technologies; a visually hidden
 * sentence says what each one shows. They keep their text size and fill the column they are given
 * instead of being scaled, so they stay readable on a phone; `data-drawing` keeps the visitor's
 * text settings out of their fixed rows. Nothing hydrates but `cwInView`, which plays the entry of
 * each panel once.
 */
@Component({
  selector: 'cw-home-onboarding',
  imports: [CwAvatar, HomeSectionHeading, InView, NgIcon],
  providers: [
    provideIcons({
      phosphorCheckBold,
      phosphorCheckSquareBold,
      phosphorDotsSixVerticalBold,
      phosphorDotsThreeBold,
      phosphorFileTextBold,
      phosphorGitBranchBold,
      phosphorListChecksBold,
      phosphorPlusBold,
      phosphorUsersBold,
    }),
  ],
  templateUrl: './onboarding.component.html',
})
export class HomeOnboarding {
  // #region Properties
  /**
   * Property steps
   *
   * @description
   * Steps of the journey, shared by both panels.
   *
   * @type {readonly HomeOnboardingStep[]}
   * @readonly
   */
  protected readonly steps: readonly HomeOnboardingStep[] = HOME_ONBOARDING_STEPS;

  /**
   * Property teammate
   *
   * @description
   * The new teammate of the second panel.
   *
   * @type {string}
   * @readonly
   */
  protected readonly teammate: string = SAMPLE_PEOPLE.lea;
  // #endregion
}
