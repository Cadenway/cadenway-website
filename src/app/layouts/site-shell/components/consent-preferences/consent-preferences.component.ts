import { Location, ViewportScroller } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  type Signal,
  signal,
  untracked,
  type WritableSignal,
} from '@angular/core';
import { Router } from '@angular/router';
import { CwAlert, CwAlertDescription } from '@cadenway/ui/components/alert';
import { CwBadge } from '@cadenway/ui/components/badge';
import { CwButton } from '@cadenway/ui/components/button';
import { CwCard } from '@cadenway/ui/components/card';
import {
  CwDialog,
  CwDialogClose,
  CwDialogDescription,
  CwDialogFooter,
  CwDialogHeader,
  CwDialogTitle,
} from '@cadenway/ui/components/dialog';
import { CwSwitch } from '@cadenway/ui/components/switch';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorCheckBold, phosphorShieldCheckBold } from '@ng-icons/phosphor-icons/bold';

import { type ConsentCategory, type NecessaryStorageKind, SiteConsent } from '@core/consent';

import { focusMainIfLost } from '../../utils/main-focus/main-focus.utils';

/**
 * Constant PRIVACY_COOKIES_FRAGMENT
 *
 * @description
 * Id of the cookies section of the privacy policy, the target of the dialog's privacy link.
 *
 * @type {string}
 */
const PRIVACY_COOKIES_FRAGMENT: string = 'privacy-cookies';

/**
 * Component ConsentPreferences
 *
 * @description
 * The cookie preferences, a modal dialog (`cw-dialog`) opened by the footer's Cookies link or the
 * banner's Customize, its code loaded the first time it opens. Its body sits on the canvas, as in
 * the mockup's cookie dialog (`Vitrine.dc.html`), with each section's rows in a bordered list
 * (`cw-card`). One switch per non-essential category, each starting at the visitor's valid answer
 * and otherwise off (nothing ticked in advance), with Reject all, Accept all and Save my choices,
 * Reject and Accept in the same variant; then the read-only list of the strictly necessary cookies
 * and storage entries, marked Always active, each with its kind, purpose and lifetime. In a browser
 * that cannot store a grant safely (`SiteConsent.grantsStorable` false, no Web Locks API), the
 * switches stay off and disabled under a short note. While no category is declared, it says so in
 * a card and only lists those items, with a link to the cookies section of the privacy policy
 * and Close. A plain click on that link closes the dialog first and goes there once the dialog has
 * released the page's scroll lock, so the section ends in view; a modified click stays native. The dialog is named by its title; focus moves into it, stays inside, and returns
 * to the link or button that opened it. When an answer removed that trigger (the banner's
 * Customize goes with the banner), the focus goes to the `main` landmark instead of the body.
 */
@Component({
  selector: 'cw-consent-preferences',
  imports: [
    CwAlert,
    CwAlertDescription,
    CwBadge,
    CwButton,
    CwCard,
    CwDialog,
    CwDialogClose,
    CwDialogDescription,
    CwDialogFooter,
    CwDialogHeader,
    CwDialogTitle,
    CwSwitch,
    NgIcon,
  ],
  providers: [provideIcons({ phosphorCheckBold, phosphorShieldCheckBold })],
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

  /**
   * Property host
   *
   * @description
   * The component's element, whose document holds the `main` landmark.
   *
   * @type {ElementRef<HTMLElement>}
   * @readonly
   */
  private readonly host: ElementRef<HTMLElement> = inject<ElementRef<HTMLElement>>(ElementRef);

  /**
   * Property privacyHref
   *
   * @description
   * Address of the cookies section of the privacy policy, below the locale's base href, for the
   * link's native behavior (new tab, copied address).
   *
   * @type {string}
   * @readonly
   */
  protected readonly privacyHref: string;

  /**
   * Property router
   *
   * @description
   * Router that opens the privacy policy once the dialog has closed.
   *
   * @type {Router}
   * @readonly
   */
  private readonly router: Router = inject(Router);

  /**
   * Property scroller
   *
   * @description
   * Scrolls the cookies section into view and gives it the focus after that navigation.
   *
   * @type {ViewportScroller}
   * @readonly
   */
  private readonly scroller: ViewportScroller = inject(ViewportScroller);

  /**
   * Property injector
   *
   * @description
   * Injector of the render hook that waits for the privacy policy to show.
   *
   * @type {Injector}
   * @readonly
   */
  private readonly injector: Injector = inject(Injector);

  /**
   * Property privacyPending
   *
   * @description
   * Whether a plain click on the privacy link waits for the dialog to close before navigating.
   *
   * @type {boolean}
   */
  private privacyPending: boolean = false;

  /**
   * Property answered
   *
   * @description
   * Whether the visitor saved an answer since the dialog opened.
   *
   * @type {boolean}
   */
  private answered: boolean = false;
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
    this.privacyHref = inject(Location).prepareExternalUrl(
      this.router.serializeUrl(
        this.router.createUrlTree(['/privacy'], { fragment: PRIVACY_COOKIES_FRAGMENT }),
      ),
    );
    this.consent.preferencesOpening.markCodeReady();
    effect(() => {
      if (!this.consent.preferencesOpen()) return;
      untracked(() => {
        this.edits.set({});
        this.answered = false;
      });
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method record
   *
   * @description
   * Notes that the visitor saved an answer (Reject all, Accept all or Save my choices).
   *
   * @param {Promise<void>} saving - The save under way.
   * @returns {Promise<void>} Settles with it.
   */
  protected record(saving: Promise<void>): Promise<void> {
    this.answered = true;
    return saving;
  }

  /**
   * Method afterClose
   *
   * @description
   * Once the dialog has closed and given the focus back, sends it to the `main` landmark when an
   * answer left it nowhere: the banner's Customize, which opened the dialog, went away with the
   * banner. A dialog closed without an answer, or opened by a trigger that is still there (the
   * footer's Cookies link), keeps the dialog's own focus return.
   */
  protected afterClose(): void {
    if (this.privacyPending) {
      this.privacyPending = false;
      void this.showPrivacyCookies();
      return;
    }
    if (this.answered) focusMainIfLost(this.host.nativeElement.ownerDocument);
  }

  /**
   * Method openPrivacy
   *
   * @description
   * Handles a click on the privacy link. A plain primary click closes the dialog and defers the
   * navigation to fterClose: navigating while the dialog still locks the page's scroll would let
   * the lock's release put the page back where it was, away from the cookies section. A click with
   * another button or a modifier key keeps the link's native behavior.
   *
   * @param {MouseEvent} event - The click on the link.
   */
  protected openPrivacy(event: MouseEvent): void {
    if (event.button !== 0 || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) {
      return;
    }
    event.preventDefault();
    this.privacyPending = true;
    this.consent.preferencesOpen.set(false);
  }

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
   * Method showPrivacyCookies
   *
   * @description
   * Opens the privacy policy at its cookies section, then, once the page has rendered, scrolls the
   * section into view and focuses it. The explicit scroll also covers a visitor already on that
   * address, where the router ignores the navigation.
   *
   * @returns {Promise<void>} Settles once the navigation has ended.
   */
  private async showPrivacyCookies(): Promise<void> {
    await this.router.navigate(['/privacy'], { fragment: PRIVACY_COOKIES_FRAGMENT });
    if (!this.router.url.startsWith('/privacy')) return;
    afterNextRender(
      () => {
        this.scroller.scrollToAnchor(PRIVACY_COOKIES_FRAGMENT);
      },
      { injector: this.injector },
    );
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
