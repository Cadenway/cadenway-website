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
  NavigationStart,
  Router,
  RouterOutlet,
} from '@angular/router';
import { type Subscription } from 'rxjs';

import { BrowserEnvironment } from '@core/browser';
import { PageMetadata } from '@core/seo';
import { SiteFooter } from './components/site-footer/site-footer.component';
import { SiteHeader } from './components/site-header/site-header.component';

/**
 * Component SiteShell
 *
 * @description
 * Layout of every public page: a skip link, the site header, the routed page inside the only `main`
 * landmark, and the site footer, kept at the bottom of the viewport on a short page. The skip link points at `main` on the current page's own path,
 * since the French build's `<base href="/fr/">` would resolve a bare `#main` to the French home page;
 * `main` takes focus (`tabindex="-1"`) so keyboard and screen reader users land on the content.
 * Once hydrated, following the skip link focuses `main` in place and only replaces the fragment of
 * the current address, so a query string survives and the document does not reload. After a link
 * leads to another page of the shell (not a fragment of the same page, nor a history step), `main`
 * takes the focus, so the keyboard and screen readers continue in the new content rather than from
 * the link that stays in the header or footer.
 */
@Component({
  selector: 'cw-site-shell',
  imports: [RouterOutlet, SiteHeader, SiteFooter],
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
   * Property browser
   *
   * @description
   * Gate to the window, inactive during prerender.
   *
   * @type {BrowserEnvironment}
   * @readonly
   */
  private readonly browser: BrowserEnvironment = inject(BrowserEnvironment);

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
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Follows the router to move the focus to `main` after a link changes the page. The home page and
   * the legal pages each mount their own shell, so a shell created by a navigation (the router has
   * already completed one) treats its first page as a change too.
   *
   * @constructor
   */
  public constructor() {
    const router: Router = inject(Router);
    const injector: Injector = inject(Injector);
    let path: string | null = null;
    let arrivedByLink: boolean = router.navigated;
    let fromHistory: boolean = router.currentNavigation()?.trigger === 'popstate';
    const navigation: Subscription = router.events.subscribe((event: RouterEvent) => {
      if (event instanceof NavigationStart) {
        fromHistory = event.navigationTrigger === 'popstate';
        return;
      }
      if (!(event instanceof NavigationEnd)) return;
      const next: string = event.urlAfterRedirects.split(/[?#]/u)[0] ?? '';
      const changed: boolean = path === null ? arrivedByLink : next !== path;
      arrivedByLink = false;
      path = next;
      if (!changed || fromHistory || router.parseUrl(event.urlAfterRedirects).fragment !== null) {
        return;
      }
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

  // #region Methods
  /**
   * Method skipToMain
   *
   * @description
   * Moves the focus to `main` and sets the `#main` fragment on the current address, keeping its
   * path and query. Without a window (or a `main`), the link's own address applies.
   *
   * @param {MouseEvent} event - The activation of the skip link.
   */
  protected skipToMain(event: MouseEvent): void {
    const view: Window | null = this.browser.window;
    const main: HTMLElement | null = this.document.getElementById('main');
    if (view === null || main === null) return;
    event.preventDefault();
    view.history.replaceState(
      view.history.state,
      '',
      `${view.location.pathname}${view.location.search}#main`,
    );
    main.focus();
  }
  // #endregion
}
