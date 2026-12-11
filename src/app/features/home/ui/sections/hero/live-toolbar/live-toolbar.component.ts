import { Component, computed, model, type ModelSignal, type Signal } from '@angular/core';
import { CwAvatar, CwAvatarGroup } from '@cadenway/ui/components/avatar';
import { CwButton } from '@cadenway/ui/components/button';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorChartBarHorizontalBold,
  phosphorKanbanBold,
  phosphorListBulletsBold,
} from '@ng-icons/phosphor-icons/bold';

import { LIVE_ONLINE, LIVE_PEOPLE, type LivePerson } from '../live-window/live-window.constants';

/**
 * Component HomeLiveToolbar
 *
 * @description
 * Toolbar of the hero's app window: the breadcrumb, the view tabs and the teammates online, all
 * decorative (`aria-hidden`), and the pause button of the live demo. The button carries
 * `aria-pressed`, names the action a press performs ("Pause", then "Resume the animation") and
 * toggles the two-way `paused` model. It shows only while motion is allowed: when motion is to be
 * reduced the demo shows its settled state and nothing may play it, so the `motion-reduce:`
 * variant (the device preference) and the `in-data-reduced-motion:` variant (the site's Reduce
 * motion setting, on the root element) remove it, from the first paint and as either changes.
 *
 * The toolbar is not deferred: it hydrates with the hero, so a press on the button is applied (or
 * replayed by Angular's early event contract) even while the deferred list is still loading, and
 * the list reads the state once it hydrates.
 */
@Component({
  selector: 'cw-home-live-toolbar',
  imports: [CwAvatar, CwAvatarGroup, CwButton, NgIcon],
  providers: [
    provideIcons({ phosphorChartBarHorizontalBold, phosphorKanbanBold, phosphorListBulletsBold }),
  ],
  host: {
    class:
      'flex min-h-12 items-center gap-3.5 border-b border-line py-1.5 pr-2.5 pl-3.5 min-[760px]:pr-3.5 min-[760px]:pl-4.5',
  },
  templateUrl: './live-toolbar.component.html',
})
export class HomeLiveToolbar {
  // #region Properties
  /**
   * Property paused
   *
   * @description
   * Whether the visitor paused the demo; the pause button toggles it.
   *
   * @type {ModelSignal<boolean>}
   * @readonly
   */
  public readonly paused: ModelSignal<boolean> = model<boolean>(false);

  /**
   * Property online
   *
   * @description
   * Teammates shown online.
   *
   * @type {readonly LivePerson[]}
   * @readonly
   */
  protected readonly online: readonly LivePerson[] = LIVE_ONLINE.map((id) => LIVE_PEOPLE[id]);

  /**
   * Property onlineLabels
   *
   * @description
   * Translated presence word of the online avatars' tooltip.
   *
   * @type {{ readonly online: string }}
   * @readonly
   */
  protected readonly onlineLabels: { readonly online: string } = {
    online: $localize`:@@home.hero.online:online`,
  };

  /**
   * Property pauseLabel
   *
   * @description
   * Name of the pause button: the action a press performs.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly pauseLabel: Signal<string> = computed(() =>
    this.paused()
      ? $localize`:@@home.hero.resume:Resume the animation`
      : $localize`:@@home.hero.pause:Pause`,
  );
  // #endregion

  // #region Methods
  /**
   * Method togglePause
   *
   * @description
   * Pauses the demo, or resumes it.
   */
  protected togglePause(): void {
    this.paused.update((paused) => !paused);
  }
  // #endregion
}
