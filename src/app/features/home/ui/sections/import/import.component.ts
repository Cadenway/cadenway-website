import { Component, computed, signal, type Signal, type WritableSignal } from '@angular/core';
import { CwAvatar } from '@cadenway/ui/components/avatar';
import { CwBadge } from '@cadenway/ui/components/badge';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';
import {
  CwToggleGroup,
  CwToggleGroupItem,
  type CwToggleGroupValue,
} from '@cadenway/ui/components/toggle-group';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorArrowRightBold,
  phosphorBugBold,
  phosphorCheckBold,
  phosphorFileCsvBold,
  phosphorKanbanBold,
} from '@ng-icons/phosphor-icons/bold';

import {
  HOME_IMPORT_DEFAULT_SOURCE,
  HOME_IMPORT_SOURCES,
  type HomeImportSource,
  type HomeImportSourceKey,
} from './import.constants';

/**
 * Component HomeImport
 *
 * @description
 * The import section of the home page (`#import`, labelled by its `h2`): the intro, the Trello,
 * Jira and CSV buttons and the mapping preview of the chosen source (file, "Analysis ready",
 * source values mapped to Cadenway statuses or members, a note on what the format carries and a
 * drawn import button, which is not a control).
 *
 * The intro is static (`@defer (hydrate never)`). The buttons and the preview sit in a
 * `@defer (hydrate on interaction)` block whose prerendered HTML shows Jira; the first click
 * hydrates them and event replay applies it. The buttons form a `role="group"` and carry
 * `aria-pressed`, one pressed at a time; the preview is an `aria-live="polite"` region, so the
 * switch is announced. No timer runs.
 */
@Component({
  selector: 'cw-home-import',
  imports: [CwAvatar, CwBadge, CwStatusIcon, CwToggleGroup, CwToggleGroupItem, NgIcon],
  providers: [
    provideIcons({
      phosphorArrowRightBold,
      phosphorBugBold,
      phosphorCheckBold,
      phosphorFileCsvBold,
      phosphorKanbanBold,
    }),
  ],
  templateUrl: './import.component.html',
})
export class HomeImport {
  // #region Properties
  /**
   * Property sources
   *
   * @description
   * Source tools, in button order.
   *
   * @type {readonly HomeImportSource[]}
   * @readonly
   */
  protected readonly sources: readonly HomeImportSource[] = HOME_IMPORT_SOURCES;

  /**
   * Property sourcesLabel
   *
   * @description
   * Accessible name of the source group.
   *
   * @type {string}
   * @readonly
   */
  protected readonly sourcesLabel: string = $localize`:@@home.import.sources-label:Source tool`;

  /**
   * Property selected
   *
   * @description
   * Source whose analysis the preview shows; Jira until the visitor picks another.
   *
   * @type {WritableSignal<HomeImportSourceKey>}
   * @readonly
   */
  protected readonly selected: WritableSignal<HomeImportSourceKey> = signal(
    HOME_IMPORT_DEFAULT_SOURCE,
  );

  /**
   * Property source
   *
   * @description
   * The selected source and its analysis.
   *
   * @type {Signal<HomeImportSource>}
   * @readonly
   */
  protected readonly source: Signal<HomeImportSource> = computed(
    (): HomeImportSource =>
      this.sources.find((source: HomeImportSource): boolean => source.key === this.selected()) ??
      this.sources[0],
  );
  // #endregion

  // #region Methods
  /**
   * Method select
   *
   * @description
   * Shows the analysis of the source the toggle group chose; any other value is ignored.
   *
   * @param {CwToggleGroupValue} value - Value emitted by the source group.
   */
  protected select(value: CwToggleGroupValue): void {
    const source: HomeImportSource | undefined = this.sources.find(
      (candidate: HomeImportSource): boolean => candidate.key === value,
    );
    if (source !== undefined) {
      this.selected.set(source.key);
    }
  }
  // #endregion
}
