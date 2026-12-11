import { computed, inject, Service, signal, type Signal, type WritableSignal } from '@angular/core';

import { BrowserEnvironment, LazyBrickStyles } from '@core/browser';
import {
  CONSENT_POLICY_VERSION,
  CONSENT_STORAGE_KEY,
  CONSENT_VALIDITY_MONTHS,
  type ConsentBannerDisplay,
  NECESSARY_STORAGE_ITEMS,
} from '../../constants/consent-policy/consent-policy.constants';
import {
  CONSENT_BANNER_DISPLAY,
  CONSENT_CATEGORIES,
} from '../../tokens/consent-config/consent-config.token';
import { type ConsentCategory } from '../../models/consent-category/consent-category.interface';
import { type ConsentRecord } from '../../models/consent-record/consent-record.interface';
import { type NecessaryStorageItem } from '../../models/necessary-storage-item/necessary-storage-item.interface';

/**
 * Service SiteConsent
 *
 * @description
 * The visitor's consent to the non-essential categories of the site (`CONSENT_CATEGORIES`), kept
 * in the local storage with the policy version and the instant of the answer. An answer holds for
 * `CONSENT_VALIDITY_MONTHS` and for the current `CONSENT_POLICY_VERSION` only; after that, or
 * without one, every category counts as refused and the visitor is asked again.
 *
 * Code that sets a non-essential cookie or storage reads `granted(id)` and sets nothing while it
 * answers false: nothing is granted during prerender, before `sync()` ran in the browser, before
 * the visitor answered, or after the answer expired. It also stops and clears what it set when
 * `granted(id)` turns false, since the visitor can withdraw consent at any time from the
 * preferences.
 *
 * `bannerVisible` follows the display policy (`CONSENT_BANNER_DISPLAY`); `preferencesOpen` drives
 * the preferences dialog, which the footer's Cookies link opens at any time. Like `SiteTheme`, the
 * service never decides during render: `sync()` is called from `afterNextRender`, so the
 * prerendered page and the first browser render never show the banner.
 */
@Service()
export class SiteConsent {
  // #region Properties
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
   * Property display
   *
   * @description
   * When the banner shows to a visitor who has not answered.
   *
   * @type {ConsentBannerDisplay}
   * @readonly
   */
  private readonly display: ConsentBannerDisplay = inject(CONSENT_BANNER_DISPLAY);

  /**
   * Property brickStyles
   *
   * @description
   * Stylesheet of the dialog and switch bricks, kept out of the initial one and loaded before the
   * preferences open.
   *
   * @type {LazyBrickStyles}
   * @readonly
   */
  private readonly brickStyles: LazyBrickStyles = inject(LazyBrickStyles);

  /**
   * Property categories
   *
   * @description
   * The non-essential categories the visitor is asked about, in display order.
   *
   * @type {readonly ConsentCategory[]}
   * @readonly
   */
  public readonly categories: readonly ConsentCategory[] = inject(CONSENT_CATEGORIES);

  /**
   * Property necessaryItems
   *
   * @description
   * The strictly necessary cookies and storage entries, listed read-only in the preferences.
   *
   * @type {readonly NecessaryStorageItem[]}
   * @readonly
   */
  public readonly necessaryItems: readonly NecessaryStorageItem[] = NECESSARY_STORAGE_ITEMS;

  /**
   * Property record
   *
   * @description
   * The valid answer of the visitor, or null when there is none to apply.
   *
   * @type {WritableSignal<ConsentRecord | null>}
   * @readonly
   */
  private readonly record: WritableSignal<ConsentRecord | null> = signal<ConsentRecord | null>(
    null,
  );

  /**
   * Property synced
   *
   * @description
   * Whether `sync()` read the stored answer in a browser.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  private readonly synced: WritableSignal<boolean> = signal(false);

  /**
   * Property answered
   *
   * @description
   * Whether the visitor holds a valid answer for the current policy version.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  public readonly answered: Signal<boolean> = computed(() => this.record() !== null);

  /**
   * Property preferencesOpen
   *
   * @description
   * Whether the preferences dialog is open; the dialog binds it two-way.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly preferencesOpen: WritableSignal<boolean> = signal(false);

  /**
   * Property requested
   *
   * @description
   * Whether the preferences were opened once in this page, which loads the dialog's code; it stays
   * true so the dialog can play its closing animation.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  private readonly requested: WritableSignal<boolean> = signal(false);

  /**
   * Property preferencesRequested
   *
   * @description
   * Read-only view of whether the preferences dialog's code is needed.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  public readonly preferencesRequested: Signal<boolean> = this.requested.asReadonly();

  /**
   * Property bannerVisible
   *
   * @description
   * Whether the banner shows: in the browser, once synced, while the visitor holds no valid answer,
   * the preferences are closed, and the display policy asks for it (a non-essential category is
   * declared, or the policy is `always`).
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  public readonly bannerVisible: Signal<boolean> = computed(
    () =>
      this.synced() &&
      !this.answered() &&
      !this.preferencesOpen() &&
      (this.categories.length > 0 || this.display === 'always'),
  );

  /**
   * Property grants
   *
   * @description
   * The `granted` signal of each category asked for, created once.
   *
   * @type {Map<string, Signal<boolean>>}
   * @readonly
   */
  private readonly grants: Map<string, Signal<boolean>> = new Map<string, Signal<boolean>>();

  /**
   * Property following
   *
   * @description
   * Whether the service already listens for an answer given in another tab.
   *
   * @type {boolean}
   */
  private following: boolean = false;
  // #endregion

  // #region Methods
  /**
   * Method granted
   *
   * @description
   * Whether the visitor accepted a category and that answer is still valid. The only way code
   * may decide to set a non-essential cookie or storage.
   *
   * @param {string} category - Id of a declared category; any other id is never granted.
   * @returns {Signal<boolean>} True only while a valid answer accepts the category.
   */
  public granted(category: string): Signal<boolean> {
    let grant: Signal<boolean> | undefined = this.grants.get(category);
    if (!grant) {
      const declared: boolean = this.categories.some(
        (entry: ConsentCategory) => entry.id === category,
      );
      grant = computed(() => declared && this.record()?.choices[category] === true);
      this.grants.set(category, grant);
    }
    return grant;
  }

  /**
   * Method choice
   *
   * @description
   * The state a category's switch starts in: the visitor's valid answer, else off (no box is
   * ticked in advance).
   *
   * @param {string} category - Id of a declared category.
   * @returns {boolean} Whether the category is currently accepted.
   */
  public choice(category: string): boolean {
    return this.record()?.choices[category] === true;
  }

  /**
   * Method sync
   *
   * @description
   * Reads the stored answer, drops it when it is expired, damaged or answers another policy
   * version, then follows an answer given in another tab of the site. Call it from
   * `afterNextRender`; it does nothing during prerender.
   */
  public sync(): void {
    if (!this.browser.isBrowser) return;
    this.record.set(this.stored());
    this.synced.set(true);
    if (this.following) return;
    this.following = true;
    this.browser.window?.addEventListener('storage', (event: StorageEvent) => {
      if (event.key !== CONSENT_STORAGE_KEY && event.key !== null) return;
      this.record.set(this.stored());
    });
  }

  /**
   * Method acceptAll
   *
   * @description
   * Accepts every declared category and closes the banner and the preferences.
   */
  public acceptAll(): void {
    this.save(
      Object.fromEntries(this.categories.map((entry: ConsentCategory) => [entry.id, true])),
    );
  }

  /**
   * Method rejectAll
   *
   * @description
   * Refuses every declared category and closes the banner and the preferences. With no category
   * declared, it records that the visitor saw the information banner.
   */
  public rejectAll(): void {
    this.save(
      Object.fromEntries(this.categories.map((entry: ConsentCategory) => [entry.id, false])),
    );
  }

  /**
   * Method save
   *
   * @description
   * Records an answer for the current policy version, now, and closes the banner and the
   * preferences. Only declared categories are kept; a missing one counts as refused.
   *
   * @param {Readonly<Partial<Record<string, boolean>>>} choices - Whether each category is
   *   accepted.
   */
  public save(choices: Readonly<Partial<Record<string, boolean>>>): void {
    if (!this.browser.isBrowser) return;
    const record: ConsentRecord = {
      version: CONSENT_POLICY_VERSION,
      decidedAt: new Date().toISOString(),
      choices: Object.fromEntries(
        this.categories.map((entry: ConsentCategory) => [entry.id, choices[entry.id] === true]),
      ),
    };
    this.browser.writeItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
    this.record.set(record);
    this.synced.set(true);
    this.preferencesOpen.set(false);
  }

  /**
   * Method openPreferences
   *
   * @description
   * Opens the preferences dialog. The first time, its code starts loading at once and the dialog
   * opens once the brick stylesheet has loaded too (`LazyBrickStyles`).
   *
   * @returns {Promise<void>} Settles once the dialog is open.
   */
  public async openPreferences(): Promise<void> {
    this.requested.set(true);
    await this.brickStyles.load();
    this.preferencesOpen.set(true);
  }

  /**
   * Method stored
   *
   * @description
   * The stored answer when it is well formed, answers the current policy version and is younger
   * than `CONSENT_VALIDITY_MONTHS`; any other stored entry is removed.
   *
   * @returns {ConsentRecord | null} The valid answer, or null.
   */
  private stored(): ConsentRecord | null {
    const text: string | null = this.browser.readItem(CONSENT_STORAGE_KEY);
    if (text === null) return null;
    const record: ConsentRecord | null = this.parse(text);
    if (record === null) this.browser.removeItem(CONSENT_STORAGE_KEY);
    return record;
  }

  /**
   * Method parse
   *
   * @description
   * Validates a stored consent record.
   *
   * @param {string} text - The stored JSON.
   * @returns {ConsentRecord | null} The record, or null when it must be asked again.
   */
  private parse(text: string): ConsentRecord | null {
    let value: unknown;
    try {
      value = JSON.parse(text);
    } catch {
      return null;
    }
    if (typeof value !== 'object' || value === null) return null;
    const raw: Partial<Record<keyof ConsentRecord, unknown>> = value;
    if (raw.version !== CONSENT_POLICY_VERSION || typeof raw.decidedAt !== 'string') return null;
    if (typeof raw.choices !== 'object' || raw.choices === null) return null;
    const decided: Date = new Date(raw.decidedAt);
    if (Number.isNaN(decided.getTime())) return null;
    const expiry: Date = new Date(decided);
    expiry.setUTCMonth(expiry.getUTCMonth() + CONSENT_VALIDITY_MONTHS);
    const now: number = Date.now();
    if (decided.getTime() > now || expiry.getTime() <= now) return null;
    const choices: Record<string, unknown> = raw.choices as Record<string, unknown>;
    return {
      version: CONSENT_POLICY_VERSION,
      decidedAt: raw.decidedAt,
      choices: Object.fromEntries(
        this.categories.map((entry: ConsentCategory) => [entry.id, choices[entry.id] === true]),
      ),
    };
  }
  // #endregion
}
