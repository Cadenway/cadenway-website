import {
  Component,
  computed,
  effect,
  inject,
  type Signal,
  signal,
  untracked,
  type WritableSignal,
} from '@angular/core';
import { CwAlert, CwAlertDescription } from '@cadenway/ui/components/alert';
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
 * purpose and lifetime. In a browser that cannot store a grant safely (`SiteConsent.grantsStorable`
 * false, no Web Locks API), the switches stay off and disabled under a short note. While no
 * category is declared, it says so and only lists those items,
 * closed by Close. The dialog is named by its title; focus moves into it, stays inside, and returns
 * to the link or button that opened it.
 */
@Component({
  selector: 'cw-consent-preferences',
  imports: [
    CwAlert,
    CwAlertDescription,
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
   * Property edits
   *
   * @description
   * The switches the visitor toggled since the dialog opened, by category id; emptied each time it
   * opens. Save records only these (`SiteConsent.save`), on top of the latest stored answer.
   *
   * @type {WritableSignal<Readonly<Record<string, boolean>>>}
   * @readonly
   */
  protected readonly edits: WritableSignal<Readonly<Record<string, boolean>>> = signal({});

  /**
   * Property choices
   *
   * @description
   * The switches' state before it is saved, by category id: the visitor's toggles in this dialog,
   * and the recorded answer for every other category. The recorded part follows the consent live,
   * so an answer changed in another tab while the dialog is open shows at once and a save never
   * grants again a category withdrawn there unless the visitor turns it on here.
   *
   * @type {Signal<Readonly<Record<string, boolean>>>}
   * @readonly
   */
  protected readonly choices: Signal<Readonly<Record<string, boolean>>> = computed(() => ({
    ...this.recorded(),
    ...this.edits(),
  }));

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
   * Tells the consent that the dialog's code has loaded, then forgets the visitor's toggles each
   * time the dialog opens, so a change left unsaved is dropped.
   *
   * @constructor
   */
  public constructor() {
    this.consent.preferencesOpening.markCodeReady();
    effect(() => {
      if (!this.consent.preferencesOpen()) return;
      untracked(() => {
        this.edits.set({});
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
    this.edits.update((edits: Readonly<Record<string, boolean>>) => ({
      ...edits,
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
