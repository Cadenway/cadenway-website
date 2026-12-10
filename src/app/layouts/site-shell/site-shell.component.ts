import { Component, computed, inject, type Signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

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
  // #endregion
}
