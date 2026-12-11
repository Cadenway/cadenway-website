import { Component, effect, inject, signal, untracked, type WritableSignal } from '@angular/core';
import { CwButton } from '@cadenway/ui/components/button';
import {
  CwDialog,
  CwDialogClose,
  CwDialogDescription,
  CwDialogFooter,
  CwDialogHeader,
  CwDialogTitle,
} from '@cadenway/ui/components/dialog';
import { CwSwitch } from '@cadenway/ui/components/switch';

import { type ConsentCategory, type NecessaryStorageKind, SiteConsent } from '@core/consent';

/**
 * Component ConsentPreferences
 *
 * @description
 * The cookie preferences, a modal dialog (`cw-dialog`) opened by the footer's Cookies link or the
 * banner's Customize, its code loaded the first time it opens. One switch per non-essential
 * category, each starting at the visitor's valid answer and otherwise off (nothing ticked in
 * advance), with Reject all, Accept all and Save my choices, Reject and Accept in the same variant;
 * then the read-only list of the strictly necessary cookies and storage entries, each with its
 * purpose and lifetime. While no category is declared, it says so and only lists those items,
 * closed by Close. The dialog is named by its title; focus moves into it, stays inside, and returns
 * to the link or button that opened it.
 */
@Component({
  selector: 'cw-consent-preferences',
  imports: [
    CwButton,
    CwDialog,
    CwDialogClose,
    CwDialogDescription,
    CwDialogFooter,
    CwDialogHeader,
    CwDialogTitle,
    CwSwitch,
  ],
  templateUrl: './consent-preferences.component.html',
})
export class ConsentPreferences {
  // #region Properties
  /**
   * Property consent
   *
   * @description
   * The consent the dialog shows and records; its `preferencesOpen` drives the dialog.
   *
   * @type {SiteConsent}
   * @readonly
   */
  protected readonly consent: SiteConsent = inject(SiteConsent);

  /**
   * Property choices
   *
   * @description
   * The switches' state before it is saved, by category id; reset to the recorded answer each time
   * the dialog opens.
   *
   * @type {WritableSignal<Readonly<Record<string, boolean>>>}
   * @readonly
   */
  protected readonly choices: WritableSignal<Readonly<Record<string, boolean>>> = signal(
    this.recorded(),
  );

  /**
   * Property kinds
   *
   * @description
   * Name of each kind of storage, translated.
   *
   * @type {Readonly<Record<NecessaryStorageKind, string>>}
   * @readonly
   */
  protected readonly kinds: Readonly<Record<NecessaryStorageKind, string>> = {
    cookie: $localize`:@@site.consent.kind.cookie:Cookie`,
    'local-storage': $localize`:@@site.consent.kind.local-storage:Local storage`,
  };

  /**
   * Property closeLabel
   *
   * @description
   * Accessible name of the dialog's close button.
   *
   * @type {string}
   * @readonly
   */
  protected readonly closeLabel: string = $localize`:@@site.consent.close-label:Close`;
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Tells the consent that the dialog's code has loaded, then starts the switches again from the
   * recorded answer each time the dialog opens, so a change left unsaved is dropped.
   *
   * @constructor
   */
  public constructor() {
    this.consent.markPreferencesLoaded();
    effect(() => {
      if (!this.consent.preferencesOpen()) return;
      untracked(() => {
        this.choices.set(this.recorded());
      });
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method choose
   *
   * @description
   * Records a switch the visitor toggled, until it is saved.
   *
   * @param {string} category - Id of the category.
   * @param {boolean} on - Whether it is now accepted.
   */
  protected choose(category: string, on: boolean): void {
    this.choices.update((choices: Readonly<Record<string, boolean>>) => ({
      ...choices,
      [category]: on,
    }));
  }

  /**
   * Method recorded
   *
   * @description
   * The switches' state matching the visitor's valid answer, every category off without one.
   *
   * @returns {Readonly<Record<string, boolean>>} Whether each category is accepted.
   */
  private recorded(): Readonly<Record<string, boolean>> {
    return Object.fromEntries(
      this.consent.categories.map((category: ConsentCategory) => [
        category.id,
        this.consent.choice(category.id),
      ]),
    );
  }
  // #endregion
}
