import { Component, computed, DOCUMENT, inject, type Signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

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
 * the current address, so a query string survives and the document does not reload.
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
