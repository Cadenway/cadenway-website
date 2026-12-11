import {
  computed,
  DestroyRef,
  DOCUMENT,
  inject,
  Service,
  signal,
  type Signal,
  type WritableSignal,
} from '@angular/core';

import { BrowserEnvironment, PanelOpening } from '@core/browser';
import {
  ACCESSIBILITY_ATTRIBUTES,
  ACCESSIBILITY_ENLARGED_TEXT_ATTRIBUTE,
  ACCESSIBILITY_LOCK_NAME,
  ACCESSIBILITY_STORAGE_KEY,
  ACCESSIBILITY_TEXT_SIZE_ATTRIBUTE,
  ACCESSIBILITY_TEXT_SIZES,
  DEFAULT_ACCESSIBILITY_SETTINGS,
} from '../../constants/accessibility-settings/accessibility-settings.constants';
import {
  type AccessibilitySettings,
  type AccessibilitySwitch,
  type AccessibilityTextSize,
} from '../../models/accessibility-settings/accessibility-settings.interface';

/**
 * Function customized
 *
 * @description
 * Whether settings differ from the design defaults, which is when they are stored.
 *
 * @param {AccessibilitySettings} settings - The settings.
 * @returns {boolean} Whether any setting differs from its default.
 */
function customized(settings: AccessibilitySettings): boolean {
  return (Object.keys(DEFAULT_ACCESSIBILITY_SETTINGS) as (keyof AccessibilitySettings)[]).some(
    (key: keyof AccessibilitySettings) => settings[key] !== DEFAULT_ACCESSIBILITY_SETTINGS[key],
  );
}

/**
 * Service SiteAccessibility
 *
 * @description
 * The accessibility settings of the public site (text size, contrast, motion, link underlines, text
 * spacing, readable font, focus indicator). The inline script of `index.html` applies the stored
 * settings to the root element before the first paint, so no page flashes the design defaults;
 * `src/styles.css` adapts the page from those attributes. Like `SiteTheme`, this service never
 * decides during render: `settings` holds the defaults on the prerender and the first browser
 * render, and `sync()`, called from `afterNextRender`, reads the stored settings and follows the
 * ones changed in another tab. A change and `reset()` apply to the page at once and are stored
 * under a Web Locks lock shared by the tabs (`update`); a browser that refuses storage keeps the
 * settings for the page. A stored value that is not a known setting is
 * ignored, so a damaged entry falls back to the defaults.
 */
@Service()
export class SiteAccessibility {
  // #region Properties
  /**
   * Property document
   *
   * @description
   * Document whose root element carries the setting attributes.
   *
   * @type {Document}
   * @readonly
   */
  private readonly document: Document = inject(DOCUMENT);

  /**
   * Property browser
   *
   * @description
   * Gate to the local storage, inactive during prerender.
   *
   * @type {BrowserEnvironment}
   * @readonly
   */
  private readonly browser: BrowserEnvironment = inject(BrowserEnvironment);

  /**
   * Property current
   *
   * @description
   * Writable state behind `settings`.
   *
   * @type {WritableSignal<AccessibilitySettings>}
   * @readonly
   */
  private readonly current: WritableSignal<AccessibilitySettings> = signal(
    DEFAULT_ACCESSIBILITY_SETTINGS,
  );

  /**
   * Property settings
   *
   * @description
   * The settings applied, once `sync()` ran in the browser; the defaults before.
   *
   * @type {Signal<AccessibilitySettings>}
   * @readonly
   */
  public readonly settings: Signal<AccessibilitySettings> = this.current.asReadonly();

  /**
   * Property customized
   *
   * @description
   * Whether any setting differs from the design defaults, which is when Reset has an effect.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  public readonly customized: Signal<boolean> = computed(() => customized(this.current()));

  /**
   * Property systemReducesMotion
   *
   * @description
   * Whether the system asks to reduce motion (`prefers-reduced-motion: reduce`), followed from the
   * first `sync()`; false before.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  private readonly systemReducesMotion: WritableSignal<boolean> = signal<boolean>(false);

  /**
   * Property systemMotionReduced
   *
   * @description
   * Read-only view of whether the system asks to reduce motion, followed from the first `sync()`.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  public readonly systemMotionReduced: Signal<boolean> = this.systemReducesMotion.asReadonly();

  /**
   * Property panelOpening
   *
   * @description
   * The opening of the settings panel: its code and the brick stylesheet under one deadline,
   * abandoned on a route change (`PanelOpening`). The header shows `PanelLoadError` while
   * `failed()`.
   *
   * @type {PanelOpening}
   * @readonly
   */
  public readonly panelOpening: PanelOpening = new PanelOpening();

  /**
   * Property motionReduced
   *
   * @description
   * Whether motion is to be reduced, by the site's Reduce motion setting or by the system
   * preference, as `data-reduced-motion` and the reduced-motion media query do in the styles.
   * False on the prerender and the first browser render, then follows both once `sync()` ran, so
   * a component that plays motion (the hero demo) can stop and resume with it while the page is
   * open.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  public readonly motionReduced: Signal<boolean> = computed(
    () => this.current().reducedMotion || this.systemReducesMotion(),
  );

  /**
   * Property following
   *
   * @description
   * Whether the service already listens for the settings changed in another tab.
   *
   * @type {boolean}
   */
  private following: boolean = false;

  /**
   * Property base
   *
   * @description
   * The settings last read from the local storage: the stored part of what the page shows.
   *
   * @type {AccessibilitySettings}
   */
  private base: AccessibilitySettings = DEFAULT_ACCESSIBILITY_SETTINGS;

  /**
   * Property overlay
   *
   * @description
   * This tab's changes not stored yet, by setting: waiting for the lock, or refused by the
   * storage. The page shows them on top of `base`; a change leaves the overlay only once a write
   * holding it succeeds, so another tab's `storage` event never drops it.
   *
   * @type {Partial<AccessibilitySettings>}
   */
  private overlay: Partial<AccessibilitySettings> = {};

  /**
   * Property listening
   *
   * @description
   * Aborts the listeners `sync` adds, when the application is destroyed.
   *
   * @type {AbortController}
   * @readonly
   */
  private readonly listening: AbortController = new AbortController();
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Removes the listeners when the application is destroyed.
   *
   * @constructor
   */
  public constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.listening.abort();
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method sync
   *
   * @description
   * The first time, reads the stored settings, applies them (the inline script already did, so
   * this changes nothing visible), then follows the settings changed in another tab of the site
   * (the `storage` event) without writing them back, and the system's motion preference. Another
   * tab's change replaces only the stored part: this tab's changes not stored yet stay on top
   * (`overlay`). Call it from `afterNextRender`, as often as needed: it does nothing during
   * prerender, and later calls do nothing, so a page that mounts a new header keeps the settings
   * held in memory (a browser that refuses storage keeps them for the visit).
   */
  public sync(): void {
    if (!this.browser.isBrowser || this.following) return;
    this.following = true;
    this.base = this.stored();
    this.show();
    const signal: AbortSignal = this.listening.signal;
    this.browser.window?.addEventListener(
      'storage',
      (event: StorageEvent) => {
        if (event.key !== ACCESSIBILITY_STORAGE_KEY && event.key !== null) return;
        this.base = this.stored();
        this.show();
      },
      { signal },
    );
    const query: MediaQueryList | null = this.browser.mediaQuery(
      '(prefers-reduced-motion: reduce)',
    );
    if (query === null) return;
    this.systemReducesMotion.set(query.matches);
    query.addEventListener(
      'change',
      (event: MediaQueryListEvent) => {
        this.systemReducesMotion.set(event.matches);
      },
      { signal },
    );
  }

  /**
   * Method setTextSize
   *
   * @description
   * Applies and stores a text size.
   *
   * @param {AccessibilityTextSize} textSize - The size, in percent.
   */
  public setTextSize(textSize: AccessibilityTextSize): void {
    this.update({ textSize });
  }

  /**
   * Method setSwitch
   *
   * @description
   * Turns a setting on or off, applies it and stores the settings.
   *
   * @param {AccessibilitySwitch} name - The setting.
   * @param {boolean} on - Whether it is on.
   */
  public setSwitch(name: AccessibilitySwitch, on: boolean): void {
    this.update({ [name]: on });
  }

  /**
   * Method reset
   *
   * @description
   * Returns to the design defaults and removes the stored settings.
   */
  public reset(): void {
    this.update(DEFAULT_ACCESSIBILITY_SETTINGS);
  }

  /**
   * Method update
   *
   * @description
   * Shows a change at once, as part of this tab's changes not stored yet (`overlay`), then stores
   * them on top of the settings stored now: it writes the result, or removes the stored entry when
   * it equals the defaults. Reading the storage first keeps a setting another tab changed since
   * this tab last heard of it (its `storage` event may still be on the way), so the write touches
   * only this tab's changed keys. The read and the write run under the `ACCESSIBILITY_LOCK_NAME`
   * Web Locks lock, so two tabs changing settings at once take turns and neither undoes the
   * other's change. Where the browser has no Web Locks API or refuses the lock, they run at once
   * without it: these are display preferences, with nothing at stake for privacy, so the rare
   * overlap of two tabs is accepted. A successful write empties the overlay, since it holds every
   * change in it; a refused one keeps the changes on the page for the visit, and the next change
   * tries to store them again. When the storage cannot be read, the last settings read stand for
   * it.
   *
   * @param {Partial<AccessibilitySettings>} change - The settings changed, with their new values.
   */
  private update(change: Partial<AccessibilitySettings>): void {
    if (!this.browser.isBrowser) return;
    this.overlay = { ...this.overlay, ...change };
    this.show();
    void this.browser.exclusive(ACCESSIBILITY_LOCK_NAME, () => {
      const text: string | null | undefined = this.browser.tryReadItem(ACCESSIBILITY_STORAGE_KEY);
      if (text !== undefined) this.base = this.parse(text);
      const settings: AccessibilitySettings = { ...this.base, ...this.overlay };
      const written: boolean = customized(settings)
        ? this.browser.writeItem(ACCESSIBILITY_STORAGE_KEY, JSON.stringify(settings))
        : this.browser.removeItem(ACCESSIBILITY_STORAGE_KEY);
      if (written) {
        this.base = settings;
        this.overlay = {};
      }
      this.show();
    });
  }

  /**
   * Method show
   *
   * @description
   * Shows the stored settings with this tab's changes not stored yet on top.
   */
  private show(): void {
    this.apply({ ...this.base, ...this.overlay });
  }

  /**
   * Method stored
   *
   * @description
   * The settings kept in the local storage, each unknown or missing value replaced by its default.
   *
   * @returns {AccessibilitySettings} The settings to apply.
   */
  private stored(): AccessibilitySettings {
    return this.parse(this.browser.readItem(ACCESSIBILITY_STORAGE_KEY));
  }

  /**
   * Method parse
   *
   * @description
   * Reads a stored settings entry, each unknown or missing value replaced by its default; no
   * entry, or one that is not JSON, gives the defaults.
   *
   * @param {string | null} text - The stored JSON, or null when there is none.
   * @returns {AccessibilitySettings} The settings it holds.
   */
  private parse(text: string | null): AccessibilitySettings {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text ?? 'null');
    } catch {
      return DEFAULT_ACCESSIBILITY_SETTINGS;
    }
    if (typeof parsed !== 'object' || parsed === null) return DEFAULT_ACCESSIBILITY_SETTINGS;
    const raw: Partial<Record<keyof AccessibilitySettings, unknown>> = parsed;
    const textSize: AccessibilityTextSize =
      ACCESSIBILITY_TEXT_SIZES.find((size: AccessibilityTextSize) => size === raw.textSize) ??
      DEFAULT_ACCESSIBILITY_SETTINGS.textSize;
    const settings: Record<AccessibilitySwitch, boolean> = { ...DEFAULT_ACCESSIBILITY_SETTINGS };
    for (const name of Object.keys(ACCESSIBILITY_ATTRIBUTES) as AccessibilitySwitch[]) {
      settings[name] = raw[name] === true;
    }
    return { ...settings, textSize };
  }

  /**
   * Method apply
   *
   * @description
   * Shows settings on the root element and in `settings`, leaving the local storage as it is.
   *
   * @param {AccessibilitySettings} settings - The settings to show.
   */
  private apply(settings: AccessibilitySettings): void {
    const root: HTMLElement = this.document.documentElement;
    if (settings.textSize === 100) root.removeAttribute(ACCESSIBILITY_TEXT_SIZE_ATTRIBUTE);
    else root.setAttribute(ACCESSIBILITY_TEXT_SIZE_ATTRIBUTE, String(settings.textSize));
    for (const name of Object.keys(ACCESSIBILITY_ATTRIBUTES) as AccessibilitySwitch[]) {
      const [attribute, value]: readonly [string, string] = ACCESSIBILITY_ATTRIBUTES[name];
      if (settings[name]) root.setAttribute(attribute, value);
      else root.removeAttribute(attribute);
    }
    root.toggleAttribute(
      ACCESSIBILITY_ENLARGED_TEXT_ATTRIBUTE,
      settings.textSize !== 100 || settings.readableFont || settings.textSpacing,
    );
    this.current.set(settings);
  }
  // #endregion
}
