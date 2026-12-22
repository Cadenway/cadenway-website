import { Component } from '@angular/core';
import { CwLogo } from '@cadenway/ui/components/logo';

import {
  SAMPLE_PEOPLE,
  SAMPLE_TASKS,
  type SampleTask,
} from '../../../constants/sample-workspace/sample-workspace.constants';
import { HomeCardGrid } from '../../components/card-grid/card-grid.component';
import { HomeSectionHeading } from '../../components/section-heading/section-heading.component';
import { InView } from '../../directives/in-view/in-view.directive';
import { HomeDesktopFeature } from './desktop-feature/desktop-feature.component';
import { HomeDownloadLinks } from './download-links/download-links.component';

/**
 * Component HomeDownload
 *
 * @description
 * The Download section of the home page (`#download`, labelled by its `h2`): the application icon,
 * the heading and its line, then what the desktop application adds to the browser (system
 * notifications, the unread badge of the icon, the global shortcut), each with a small drawing, all
 * static (`@defer (hydrate never)`). The drawings appear once, when a visitor reaches them.
 *
 * The macOS, Windows and Linux downloads and the version line (`HomeDownloadLinks`) follow. They
 * are prerendered with links to the latest release on GitHub and hydrated once in view, when they
 * read the update feed of the environment. When the router renders the page in the browser instead
 * (back from Help, say), the block has nothing to hydrate: its `on viewport` trigger, the section
 * itself, creates them once the section is in view, never on idle, so the feed is read only for a
 * visitor who reaches the section either way. The indexable text never depends on the feed: only
 * the button addresses and the version line change.
 */
@Component({
  selector: 'cw-home-download',
  imports: [
    CwLogo,
    HomeCardGrid,
    HomeDesktopFeature,
    HomeDownloadLinks,
    HomeSectionHeading,
    InView,
  ],
  templateUrl: './download.component.html',
})
export class HomeDownload {
  // #region Properties
  /**
   * Property sender
   *
   * @description
   * Person named in the drawn notification.
   *
   * @type {string}
   * @readonly
   */
  protected readonly sender: string = SAMPLE_PEOPLE.ines;

  /**
   * Property task
   *
   * @description
   * Task named in the drawn notification.
   *
   * @type {SampleTask}
   * @readonly
   */
  protected readonly task: SampleTask = SAMPLE_TASKS[482];
  // #endregion
}
