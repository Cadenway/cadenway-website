import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  Injector,
  signal,
  type Signal,
  viewChild,
  type WritableSignal,
} from '@angular/core';
import { type Event as RouterEvent, NavigationEnd, Router, RouterLink } from '@angular/router';
import { CwButton } from '@cadenway/ui/components/button';
import { CwLogo } from '@cadenway/ui/components/logo';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorDownloadSimpleBold,
  phosphorListBold,
  phosphorXBold,
} from '@ng-icons/phosphor-icons/bold';
import { filter, type Subscription } from 'rxjs';

import { BrowserEnvironment } from '@core/browser';
import { WebappLinks } from '@core/webapp';
import {
  SITE_NAV_LINKS,
  type SiteNavLink,
} from '../../constants/site-sections/site-sections.constants';

/**
 * Component SiteHeader
 *
 * @description
 * Sticky header of every public page: the logo back to the home page, the anchor navigation to the
 * home sections (`SITE_NAV_LINKS`, hidden while empty), the Sign in link to the web application in
 * the language of the page, and the Download link to the desktop app section of the home page. The
 * accessibility settings and the theme toggle are in the footer (`SiteFooter`).
 *
 * After hydration, on the home page, the link whose sections include the one crossing the middle
 * of the viewport carries `aria-current="location"` (scroll-spy), observed again after each
 * navigation.
 *
 * Below 62.5rem the section links give way to a menu; Sign in leaves the row below 760 px and
 * Download below 24rem, and the menu holds both. At the larger text sizes of the accessibility
 * settings the menu and the Download link switch at wider viewports (`site-header-nav`,
 * `site-header-menu` and `site-header-cta` in `src/styles.css`).
 *
 * The menu is a native disclosure (`details` and `summary`), so it and its links work before
 * hydration and without JavaScript. Its panel opens under the row, over a scrim that darkens the
 * page. Once hydrated, the page does not scroll while the menu is open, and the menu closes, which
 * releases the scroll, when the visitor presses Escape or the scrim (the focus returns to the menu
 * button), follows a link, moves the focus out of it, or widens the window until the button is no
 * longer displayed.
 */
@Component({
  selector: 'cw-site-header',
  imports: [RouterLink, CwButton, CwLogo, NgIcon],
  providers: [provideIcons({ phosphorDownloadSimpleBold, phosphorListBold, phosphorXBold })],
  host: { class: 'sticky top-0 z-40 block', '(document:keydown.escape)': 'closeMenu(true)' },
  templateUrl: './site-header.component.html',
})
export class SiteHeader {
  // #region Properties
  /**
   * Property navLinks
   *
   * @description
   * Entries of the anchor navigation.
   *
   * @type {readonly SiteNavLink[]}
   * @readonly
   */
  protected readonly navLinks: readonly SiteNavLink[] = SITE_NAV_LINKS;

  /**
   * Property signInAddress
   *
   * @description
   * Sign-in screen of the web application, in the language of the page.
   *
   * @type {string}
   * @readonly
   */
  protected readonly signInAddress: string;

  /**
   * Property menuLabel
   *
   * @description
   * Accessible name of the menu summary. It stays the same whether the menu is open or closed: the
   * native disclosure announces its own expanded state, before hydration and without JavaScript too.
   *
   * @type {string}
   * @readonly
   */
  protected readonly menuLabel: string = $localize`:@@site.header.menu:Menu`;

  /**
   * Property menuOpen
   *
   * @description
   * Whether the narrow-screen menu is open.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  protected readonly menuOpen: WritableSignal<boolean> = signal(false);

  /**
   * Property activeSection
   *
   * @description
   * Id of the home section in the middle of the viewport, or null.
   *
   * @type {WritableSignal<string | null>}
   * @readonly
   */
  private readonly activeSection: WritableSignal<string | null> = signal<string | null>(null);

  /**
   * Property activeAnchor
   *
   * @description
   * Anchor of the navigation entry whose sections include the one in the middle of the viewport,
   * or null.
   *
   * @type {Signal<string | null>}
   * @readonly
   */
  protected readonly activeAnchor: Signal<string | null> = computed(() => {
    const section: string | null = this.activeSection();
    if (section === null) return null;
    return (
      this.navLinks.find((link: SiteNavLink): boolean => link.sections.includes(section))?.anchor ??
      null
    );
  });

  /**
   * Property menuButton
   *
   * @description
   * The menu button, which takes the focus back when Escape closes the menu.
   *
   * @type {Signal<ElementRef<HTMLElement> | undefined>}
   * @readonly
   */
  private readonly menuButton: Signal<ElementRef<HTMLElement> | undefined> = viewChild<
    string,
    ElementRef<HTMLElement>
  >('menuButton', { read: ElementRef });

  /**
   * Property menu
   *
   * @description
   * The native disclosure holding the narrow-screen menu. Its `open` state is the source of truth:
   * it can open before hydration, so the header reads it once hydrated and only ever closes it.
   *
   * @type {Signal<ElementRef<HTMLDetailsElement> | undefined>}
   * @readonly
   */
  private readonly menu: Signal<ElementRef<HTMLDetailsElement> | undefined> = viewChild<
    string,
    ElementRef<HTMLDetailsElement>
  >('menu', { read: ElementRef });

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
   * Document whose root element is locked while the menu is open.
   *
   * @type {Document}
   * @readonly
   */
  private readonly document: Document = inject(DOCUMENT);

  /**
   * Property injector
   *
   * @description
   * Injector that schedules the scroll-spy after each navigation's render.
   *
   * @type {Injector}
   * @readonly
   */
  private readonly injector: Injector = inject(Injector);

  /**
   * Property spy
   *
   * @description
   * Observer of the home sections, replaced after each navigation.
   *
   * @type {IntersectionObserver | null}
   */
  private spy: IntersectionObserver | null = null;
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Computes the Sign in address and wires the browser-only behaviors after the first render.
   *
   * @constructor
   */
  public constructor() {
    this.signInAddress = inject(WebappLinks).signInAddress();
    const destroyRef: DestroyRef = inject(DestroyRef);
    const router: Router = inject(Router);

    afterNextRender(() => {
      const view: Window | null = this.browser.window;
      if (!view) return;
      const wide: MediaQueryList | null = this.browser.mediaQuery('(min-width: 62.5rem)');
      const details: HTMLDetailsElement | undefined = this.menu()?.nativeElement;
      if (details?.open && wide?.matches) details.open = false;
      else if (details?.open) this.syncMenu(true);
      const onWide: () => void = (): void => {
        if (wide?.matches) this.closeMenu(false);
      };
      wide?.addEventListener('change', onWide);
      const hidden: ResizeObserver | null = this.followMenuButton(view);
      this.observeSections();
      let height: number = view.innerHeight;
      const onResize: () => void = (): void => {
        if (view.innerHeight === height) return;
        height = view.innerHeight;
        this.observeSections();
      };
      view.addEventListener('resize', onResize, { passive: true });
      const navigation: Subscription = router.events
        .pipe(
          filter((event: RouterEvent): event is NavigationEnd => event instanceof NavigationEnd),
        )
        .subscribe(() => {
          this.closeMenu(false);
          afterNextRender(
            () => {
              this.observeSections();
            },
            { injector: this.injector },
          );
        });
      destroyRef.onDestroy(() => {
        wide?.removeEventListener('change', onWide);
        hidden?.disconnect();
        view.removeEventListener('resize', onResize);
        navigation.unsubscribe();
        this.spy?.disconnect();
        this.lockScroll(false);
      });
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method followMenuButton
   *
   * @description
   * Closes the menu, which releases the scroll lock, when its button stops being displayed. The
   * styles hide it from 62.5rem, and from wider viewports at the larger text sizes
   * (`site-header-menu` in `src/styles.css`), so a resize or a text size change can hide an open
   * menu without crossing the `(min-width: 62.5rem)` query. A browser without `ResizeObserver` keeps
   * the query alone.
   *
   * @param {Window} view - The browser window.
   * @returns {ResizeObserver | null} The observer to disconnect, or null without one.
   */
  private followMenuButton(view: Window): ResizeObserver | null {
    const button: HTMLElement | undefined = this.menuButton()?.nativeElement;
    const Observer: typeof ResizeObserver | undefined = (
      view as Window & { ResizeObserver?: typeof ResizeObserver }
    ).ResizeObserver;
    if (!button || typeof Observer !== 'function') return null;
    const observer: ResizeObserver = new Observer(() => {
      if (this.menuOpen() && button.getClientRects().length === 0) this.closeMenu(false);
    });
    observer.observe(button);
    return observer;
  }

  /**
   * Method syncMenu
   *
   * @description
   * Follows the disclosure after the visitor opens or closes it: records the state and locks or
   * releases the page scroll.
   *
   * @param {boolean} open - Whether the disclosure is now open.
   */
  protected syncMenu(open: boolean): void {
    if (open === this.menuOpen()) return;
    this.menuOpen.set(open);
    this.lockScroll(open);
  }

  /**
   * Method closeMenu
   *
   * @description
   * Closes the narrow-screen menu when it is open and releases the page scroll. The disclosure's
   * own state counts, since its `toggle` event reaches the header a task after it opens.
   *
   * @param {boolean} restoreFocus - Whether to give the focus back to the menu button (Escape,
   * a press on the scrim).
   */
  protected closeMenu(restoreFocus: boolean): void {
    const details: HTMLDetailsElement | undefined = this.menu()?.nativeElement;
    if (!this.menuOpen() && !details?.open) return;
    if (details) details.open = false;
    this.menuOpen.set(false);
    this.lockScroll(false);
    if (restoreFocus) this.menuButton()?.nativeElement.focus();
  }

  /**
   * Method leaveMenu
   *
   * @description
   * Closes the menu when the keyboard focus moves to a control outside it, leaving the focus on
   * that control, so the open panel never hides the focused element.
   *
   * @param {FocusEvent} event - The focus leaving an element of the disclosure.
   */
  protected leaveMenu(event: FocusEvent): void {
    const next: EventTarget | null = event.relatedTarget;
    const details: HTMLDetailsElement | undefined = this.menu()?.nativeElement;
    if (!(next instanceof Node) || !details || details.contains(next)) return;
    this.closeMenu(false);
  }

  /**
   * Method lockScroll
   *
   * @description
   * Stops or restores the scrolling of the page behind the open menu.
   *
   * @param {boolean} locked - Whether the page must stay still.
   */
  private lockScroll(locked: boolean): void {
    if (!this.browser.isBrowser) return;
    this.document.documentElement.style.overflow = locked ? 'hidden' : '';
  }

  /**
   * Method observeSections
   *
   * @description
   * Observes the home sections of the navigation present on the page and records the one crossing
   * the middle of the viewport; when none does (the hero, the footer), no link is current. On a page
   * without them, no link is current either. The band is set in
   * pixels from the viewport height, since percentages of a vertical root margin resolve against
   * the width; a resize that changes the height observes again.
   */
  private observeSections(): void {
    this.spy?.disconnect();
    this.activeSection.set(null);
    if (!this.browser.isBrowser || typeof IntersectionObserver === 'undefined') return;
    const elements: HTMLElement[] = this.navLinks
      .flatMap((link: SiteNavLink) => link.sections)
      .map((id: string) => this.document.getElementById(id))
      .filter((element: HTMLElement | null): element is HTMLElement => element !== null);
    if (elements.length === 0) return;
    const height: number = this.browser.window?.innerHeight ?? 0;
    const top: number = Math.round(height * 0.45);
    const bottom: number = Math.round(height * 0.5);
    const crossing: Set<string> = new Set<string>();
    const spy: IntersectionObserver = new IntersectionObserver(
      (entries: IntersectionObserverEntry[]) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            crossing.add(entry.target.id);
            this.activeSection.set(entry.target.id);
          } else {
            crossing.delete(entry.target.id);
          }
        }
        const active: string | null = this.activeSection();
        if (active === null || !crossing.has(active)) {
          this.activeSection.set([...crossing].at(-1) ?? null);
        }
      },
      { rootMargin: `-${String(top)}px 0px -${String(bottom)}px 0px` },
    );
    for (const element of elements) spy.observe(element);
    this.spy = spy;
  }
  // #endregion
}
