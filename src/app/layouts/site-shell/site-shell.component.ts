import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  inject,
  Injector,
  type Signal,
} from '@angular/core';
import {
  type Event as RouterEvent,
  NavigationEnd,
  NavigationSkipped,
  NavigationStart,
  Router,
  RouterOutlet,
} from '@angular/router';
import { type Subscription } from 'rxjs';

import { SiteConsent } from '@core/consent';
import { PageMetadata } from '@core/seo';
import { ConsentBanner } from './components/consent-banner/consent-banner.component';
import { ConsentPreferences } from './components/consent-preferences/consent-preferences.component';
import { PanelLoadError } from './components/panel-load-error/panel-load-error.component';
import { PanelCodeFailed } from './directives/panel-code-failed/panel-code-failed.directive';
import { SiteFooter } from './components/site-footer/site-footer.component';
import { SiteHeader } from './components/site-header/site-header.component';

/**
 * Component SiteShell
 *
 * @description
 * Layout of every public page: a skip link, the site header, the routed page inside the only `main`
 * landmark, and the site footer, kept at the bottom of the viewport on a short page. The skip link points at `main` on the current page's own path,
 * since a locale build's `<base href="/en/">` or `<base href="/fr/">` would resolve a bare `#main` to that locale's home page;
 * `main` takes focus (`tabindex="-1"`) so keyboard and screen reader users land on the content.
 * A capture listener of `index.html` follows the skip link in place, before hydration too: it
 * focuses `main` and only replaces the fragment of the current address, so a query string survives
 * and the document does not reload; the link has no Angular handler, so event replay leaves it. After a link
 * to an address without a fragment (another page, or the page shown), `main` takes the focus, so
 * the keyboard and screen readers continue in the content the router scrolled to rather than from
 * the link that stays in the header or footer. History steps and links to a fragment keep theirs.
 *
 * The shell also hosts the cookie consent: once hydrated it reads the stored answer
 * (`SiteConsent.sync()`), then shows `ConsentBanner` while `bannerVisible()` and
 * `ConsentPreferences` once the visitor opens them. Both sit in `@defer` blocks triggered by those
 * signals, so their code loads only when shown: never while no non-essential category is declared
 * and the preferences stay closed. Neither renders in the prerendered page. The banner stays while
 * the preferences are open, behind their modal dialog, which gives the focus back to its button
 * on closing. When the preferences' code fails to load, or their brick stylesheet fails or does
 * not load in time (`SiteConsent.preferencesOpening.failed()`), `PanelLoadError` says so, with a reload
 * button and a link to the cookies section of the privacy policy, which the footer's Cookies link
 * then follows too.
 */
@Component({
  selector: 'cw-site-shell',
  imports: [
    RouterOutlet,
    SiteHeader,
    SiteFooter,
    ConsentBanner,
    ConsentPreferences,
    PanelLoadError,
    PanelCodeFailed,
  ],
  host: { class: 'flex min-h-dvh flex-col' },
  templateUrl: './site-shell.component.html',
})
export class SiteShell {
  // #region Properties
  /**
   * Property metadata
   *
   * @description
   * Knows the locale of this build and the page currently shown.
   *
   * @type {PageMetadata}
   * @readonly
   */
  private readonly metadata: PageMetadata = inject(PageMetadata);

  /**
   * Property skipHref
   *
   * @description
   * Address of the `main` landmark on the page currently shown, in this build's locale.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly skipHref: Signal<string> = computed(
    () => `${this.metadata.pathIn(this.metadata.locale, this.metadata.path())}#main`,
  );

  /**
   * Property document
   *
   * @description
   * Document holding the `main` landmark.
   *
   * @type {Document}
   * @readonly
   */
  private readonly document: Document = inject(DOCUMENT);

  /**
   * Property consent
   *
   * @description
   * The visitor's cookie consent, which decides whether the banner and the preferences show.
   *
   * @type {SiteConsent}
   * @readonly
   */
  protected readonly consent: SiteConsent = inject(SiteConsent);

  /**
   * Property cookiesHref
   *
   * @description
   * Address of the privacy policy's cookies section in this build's locale, offered when the
   * preferences cannot load.
   *
   * @type {string}
   * @readonly
   */
  protected readonly cookiesHref: string = `${this.metadata.pathIn(this.metadata.locale, '/privacy')}#privacy-cookies`;

  /**
   * Property preferencesLoadError
   *
   * @description
   * What the alert says when the preferences' code fails to load.
   *
   * @type {string}
   * @readonly
   */
  protected readonly preferencesLoadError: string = $localize`:@@site.consent.load-error:The cookie preferences could not load. Reload the page, or read the cookies section of the privacy policy.`;

  /**
   * Property cookiesLinkLabel
   *
   * @description
   * Name of the link to the privacy policy's cookies section.
   *
   * @type {string}
   * @readonly
   */
  protected readonly cookiesLinkLabel: string = $localize`:@@site.consent.load-error.policy:Read the privacy policy`;
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Reads the cookie consent once rendered in the browser, and follows the router to move the
   * focus to `main` after a link to an address without a fragment.
   * Only the first page load is left alone: the home page and the legal pages each mount their own
   * shell, so a shell created by a later navigation still moves the focus.
   *
   * @constructor
   */
  public constructor() {
    const router: Router = inject(Router);
    const injector: Injector = inject(Injector);
    afterNextRender(() => {
      this.consent.sync();
    });
    let initial: boolean = !router.navigated;
    let fromHistory: boolean = router.currentNavigation()?.trigger === 'popstate';
    const navigation: Subscription = router.events.subscribe((event: RouterEvent) => {
      if (event instanceof NavigationStart) {
        fromHistory = event.navigationTrigger === 'popstate';
        return;
      }
      if (event instanceof NavigationSkipped) {
        const trigger: string | undefined = router.currentNavigation()?.trigger;
        if (trigger !== 'popstate' && router.parseUrl(event.url).fragment === null) {
          this.document.getElementById('main')?.focus({ preventScroll: true });
        }
        return;
      }
      if (!(event instanceof NavigationEnd)) return;
      const first: boolean = initial;
      initial = false;
      if (first || fromHistory || router.parseUrl(event.urlAfterRedirects).fragment !== null)
        return;
      afterNextRender(
        () => {
          this.document.getElementById('main')?.focus({ preventScroll: true });
        },
        { injector },
      );
    });
    inject(DestroyRef).onDestroy(() => {
      navigation.unsubscribe();
    });
  }
  // #endregion
}
