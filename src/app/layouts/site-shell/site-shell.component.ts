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
 * A capture listener of `index.html` follows the skip link in place, before hydration too: it
 * focuses `main` and only replaces the fragment of the current address, so a query string survives
 * and the document does not reload; the link has no Angular handler, so event replay leaves it. After a link
 * leads to another page of the shell (not a fragment of the same page, nor a history step), `main`
 * takes the focus, so the keyboard and screen readers continue in the new content rather than from
 * the link that stays in the header or footer; a link to the page already shown does the same.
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
      if (event instanceof NavigationSkipped) {
        const trigger: string | undefined = router.currentNavigation()?.trigger;
        if (trigger !== 'popstate' && router.parseUrl(event.url).fragment === null) {
          this.document.getElementById('main')?.focus({ preventScroll: true });
        }
        return;
      }
      if (!(event instanceof NavigationEnd)) return;
      const next: string = event.urlAfterRedirects.split('#')[0] ?? '';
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
}
