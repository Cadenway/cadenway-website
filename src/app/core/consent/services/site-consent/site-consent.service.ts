import {
  computed,
  DestroyRef,
  inject,
  Service,
  signal,
  type Signal,
  type WritableSignal,
} from '@angular/core';

import { BrowserEnvironment, PanelOpening } from '@core/browser';
import {
  CONSENT_LOCK_NAME,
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
 * Constant MAX_TIMEOUT_DELAY
 *
 * @description
 * Longest delay `setTimeout` accepts, in milliseconds (2^31 - 1, about 24.8 days); a longer one
 * fires at once.
 *
 * @type {number}
 */
const MAX_TIMEOUT_DELAY: number = 2_147_483_647;

/**
 * Function expiryOf
 *
 * @description
 * When an answer expires: `CONSENT_VALIDITY_MONTHS` after it was given, in calendar months (UTC).
 *
 * @param {ConsentRecord} record - The answer.
 * @returns {number} The deadline, in milliseconds since the epoch.
 */
function expiryOf(record: ConsentRecord): number {
  const expiry: Date = new Date(record.decidedAt);
  expiry.setUTCMonth(expiry.getUTCMonth() + CONSENT_VALIDITY_MONTHS);
  return expiry.getTime();
}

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
 * the visitor answered, after the answer expired, or in a browser without the Web Locks API
 * (`grantsStorable`). It also stops and clears what it set when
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
   * Property grantsStorable
   *
   * @description
   * Whether this browser can store a grant safely, which needs the Web Locks API
   * (`BrowserEnvironment.hasLocks()`): without it, two tabs could interleave their saves and a
   * stale one could store a grant over a withdrawal. Where it is false, every optional category
   * counts as refused, no save ever stores a grant, and the preferences show the categories off
   * and disabled with a note. False during prerender, where nothing is granted anyway.
   *
   * @type {boolean}
   * @readonly
   */
  public readonly grantsStorable: boolean = this.browser.hasLocks();

  /**
   * Property preferencesOpening
   *
   * @description
   * The opening of the preferences dialog: its code and the brick stylesheet under one deadline,
   * abandoned on a route change (`PanelOpening`). The shell shows `PanelLoadError` while
   * `failed()`, and the Cookies link follows its own address then.
   *
   * @type {PanelOpening}
   * @readonly
   */
  public readonly preferencesOpening: PanelOpening = new PanelOpening();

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
   * Property withdrawals
   *
   * @description
   * The categories the visitor withdrew in this tab while the storage could neither store the
   * answer nor erase the stored one, so the stored answer may still grant them. The tab stays
   * denied for them, through retries and reopenings, until a write that holds the withdrawal, an
   * erasure, or a read showing the grant is gone.
   *
   * @type {WritableSignal<ReadonlySet<string>>}
   * @readonly
   */
  private readonly withdrawals: WritableSignal<ReadonlySet<string>> = signal<ReadonlySet<string>>(
    new Set<string>(),
  );

  /**
   * Property saveFailed
   *
   * @description
   * Whether a withdrawal holds for this tab only (`withdrawals`); the preferences dialog then stays
   * open and says so, each time it opens, until the withdrawal reaches the storage.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  public readonly saveFailed: Signal<boolean> = computed(() => this.withdrawals().size > 0);

  /**
   * Property preferencesRequested
   *
   * @description
   * Read-only view of whether the preferences dialog's code is needed.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  public readonly preferencesRequested: Signal<boolean> = this.preferencesOpening.requested;

  /**
   * Property bannerVisible
   *
   * @description
   * Whether the banner shows: in the browser, once synced, while the visitor holds no valid answer
   * and the display policy asks for it (a non-essential category is declared, or the policy is
   * `always`). It stays while the preferences are open, behind their modal dialog, so the dialog
   * gives the focus back to the banner's button when it closes without an answer.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  public readonly bannerVisible: Signal<boolean> = computed(
    () =>
      this.synced() &&
      !this.answered() &&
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

  /**
   * Property expiryTimer
   *
   * @description
   * Id of the timeout that drops the answer when it expires, or null when none is scheduled.
   *
   * @type {number | null}
   */
  private expiryTimer: number | null = null;

  /**
   * Property listening
   *
   * @description
   * Aborts the window and document listeners `sync` adds, when the application is destroyed.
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
   * Clears the expiry timeout and removes the listeners when the application is destroyed.
   *
   * @constructor
   */
  public constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.listening.abort();
      if (this.expiryTimer !== null) this.browser.window?.clearTimeout(this.expiryTimer);
    });
  }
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
      grant = computed(() => declared && this.choice(category));
      this.grants.set(category, grant);
    }
    return grant;
  }

  /**
   * Method choice
   *
   * @description
   * The state a category's switch starts in: the visitor's valid answer, else off (no box is
   * ticked in advance). Always off where `grantsStorable` is false.
   *
   * @param {string} category - Id of a declared category.
   * @returns {boolean} Whether the category is currently accepted.
   */
  public choice(category: string): boolean {
    return (
      this.grantsStorable &&
      this.record()?.choices[category] === true &&
      !this.withdrawals().has(category)
    );
  }

  /**
   * Method sync
   *
   * @description
   * Reads the stored answer, ignores it when it is expired, damaged or answers another policy
   * version, then follows an answer given in another tab of the site. While the page stays open,
   * the answer is dropped when it expires: a timer runs to its deadline, and the deadline is checked
   * again when the page shows again (`visibilitychange`, `pageshow`), since a sleeping device or
   * a page in the back-forward cache delays timers. Call it from `afterNextRender`; it does nothing
   * during prerender, and reads the storage once. A change from another tab replaces the answer
   * held here: every write is a locked merge over the latest stored answer (`save`), so the stored
   * answer is always the most recent.
   */
  public sync(): void {
    if (!this.browser.isBrowser || this.following) return;
    this.following = true;
    this.apply(this.stored());
    this.synced.set(true);
    const view: Window | null = this.browser.window;
    const signal: AbortSignal = this.listening.signal;
    view?.addEventListener(
      'storage',
      (event: StorageEvent) => {
        if (event.key !== CONSENT_STORAGE_KEY && event.key !== null) return;
        this.apply(this.stored());
        this.confirmWithdrawals();
      },
      { signal },
    );
    view?.addEventListener(
      'pageshow',
      () => {
        this.expire();
      },
      { signal },
    );
    view?.document.addEventListener(
      'visibilitychange',
      () => {
        if (view.document.visibilityState === 'visible') this.expire();
      },
      { signal },
    );
  }

  /**
   * Method acceptAll
   *
   * @description
   * Accepts every declared category and closes the banner and the preferences.
   *
   * @returns {Promise<void>} Settles once the answer is saved, as `save` describes.
   */
  public acceptAll(): Promise<void> {
    return this.save(
      Object.fromEntries(this.categories.map((entry: ConsentCategory) => [entry.id, true])),
    );
  }

  /**
   * Method rejectAll
   *
   * @description
   * Refuses every declared category and closes the banner and the preferences. With no category
   * declared, it records that the visitor saw the information banner.
   *
   * @returns {Promise<void>} Settles once the answer is saved, as `save` describes.
   */
  public rejectAll(): Promise<void> {
    return this.save(
      Object.fromEntries(this.categories.map((entry: ConsentCategory) => [entry.id, false])),
    );
  }

  /**
   * Method save
   *
   * @description
   * Records the visitor's edits for the current policy version, now, on top of the latest stored
   * answer, then closes the banner and the preferences. Accept all and Reject all edit every
   * category. An edited category is stamped now in `updatedAt`; a category the visitor did not
   * touch keeps the most recent of its stored and in-memory choices (`newest`), so a withdrawal
   * made in another tab survives.
   *
   * The read, the merge and the write run under the `CONSENT_LOCK_NAME` Web Locks lock, so two
   * tabs saving at once take turns and each merges over the other's write. Where the browser has
   * no Web Locks API (`grantsStorable` false), or refuses the lock, they run at once, unguarded,
   * and store every category refused: a grant is only ever stored under the lock, so a stale save
   * can never store a grant over a newer withdrawal.
   *
   * The answer applies to this tab even when the browser refuses to store it. A withdrawal that
   * can be neither stored nor erased (by removing the stored answer) is kept in `withdrawals`: the
   * tab stays denied, the preferences stay open, and `saveFailed()` says the choice holds for this
   * tab only; each later save tries to store it again.
   *
   * @param {Readonly<Partial<Record<string, boolean>>>} edits - The categories the visitor changed,
   *   and whether each is now accepted.
   * @returns {Promise<void>} Settles once the answer is saved and applied to this tab.
   */
  public save(edits: Readonly<Partial<Record<string, boolean>>>): Promise<void> {
    if (!this.browser.isBrowser) return Promise.resolve();
    return this.browser.exclusive(CONSENT_LOCK_NAME, (guarded: boolean) => {
      this.commit(edits, guarded);
    });
  }

  /**
   * Method openPreferences
   *
   * @description
   * Opens the preferences dialog once its code and the brick stylesheet are ready
   * (`preferencesOpening`). The first time, its code starts loading at once. When they are not
   * ready in time, or the visitor changes pages meanwhile, the dialog stays closed; a later call
   * tries again.
   *
   * @returns {Promise<boolean>} Whether the dialog opened.
   */
  public async openPreferences(): Promise<boolean> {
    if (!(await this.preferencesOpening.open())) return false;
    this.confirmWithdrawals();
    this.preferencesOpen.set(true);
    return true;
  }

  /**
   * Method commit
   *
   * @description
   * The read, merge and write of `save`, run while it holds the lock, or unguarded where the lock
   * is unavailable, in which case it stores no grant. The base is the stored
   * answer merged with the one this tab holds (`newest`), or the one this tab holds when the
   * storage cannot be read. No stored answer, or one that cannot apply, leaves every untouched
   * category refused: it was never given, has expired, or was erased by a withdrawal.
   *
   * @param {Readonly<Partial<Record<string, boolean>>>} edits - The categories the visitor changed,
   *   and whether each is now accepted.
   * @param {boolean} guarded - Whether it holds the lock, without which every category is stored
   *   refused.
   */
  private commit(edits: Readonly<Partial<Record<string, boolean>>>, guarded: boolean): void {
    const now: string = new Date().toISOString();
    const text: string | null | undefined = this.browser.tryReadItem(CONSENT_STORAGE_KEY);
    const stored: ConsentRecord | null =
      text === undefined || text === null ? null : this.parse(text);
    const base: ConsentRecord | null =
      text === undefined ? this.record() : stored === null ? null : this.newest(stored);
    const withdrawals: Set<string> = new Set<string>(this.withdrawals());
    for (const entry of this.categories) {
      if (edits[entry.id] === false) withdrawals.add(entry.id);
      if (edits[entry.id] === true) withdrawals.delete(entry.id);
    }
    const stamped: (category: string) => boolean = (category: string): boolean =>
      edits[category] !== undefined || withdrawals.has(category);
    const record: ConsentRecord = {
      version: CONSENT_POLICY_VERSION,
      decidedAt: now,
      choices: Object.fromEntries(
        this.categories.map((entry: ConsentCategory) => [
          entry.id,
          guarded &&
            !withdrawals.has(entry.id) &&
            (edits[entry.id] ?? base?.choices[entry.id] === true),
        ]),
      ),
      updatedAt: Object.fromEntries(
        this.categories.map((entry: ConsentCategory) => [
          entry.id,
          stamped(entry.id) || base === null ? now : base.updatedAt[entry.id],
        ]),
      ),
    };
    const persisted: boolean =
      this.browser.writeItem(CONSENT_STORAGE_KEY, JSON.stringify(record)) ||
      (withdrawals.size > 0 && this.browser.removeItem(CONSENT_STORAGE_KEY));
    if (persisted) withdrawals.clear();
    this.withdrawals.set(withdrawals);
    this.apply(record);
    this.synced.set(true);
    if (withdrawals.size === 0) this.preferencesOpen.set(false);
  }

  /**
   * Method newest
   *
   * @description
   * Merges a stored answer with the one this tab holds, category by category: each keeps the
   * choice with the later `updatedAt`, and a refusal wins a tie. This tab holds a more recent
   * choice only when its own write failed (the browser refused storage), so a later save stores
   * it. The stored answer itself comes back when this tab holds nothing more recent.
   *
   * @param {ConsentRecord} stored - The valid stored answer.
   * @returns {ConsentRecord} The stored answer, or a merged copy.
   */
  private newest(stored: ConsentRecord): ConsentRecord {
    const held: ConsentRecord | null = this.record();
    if (held === null) return stored;
    const taken: ConsentCategory[] = this.categories.filter((entry: ConsentCategory) => {
      const mine: boolean = held.choices[entry.id];
      if (mine === stored.choices[entry.id]) return false;
      const heldAt: number = Date.parse(held.updatedAt[entry.id]);
      const storedAt: number = Date.parse(stored.updatedAt[entry.id]);
      return heldAt > storedAt || (heldAt === storedAt && !mine);
    });
    if (taken.length === 0) return stored;
    const ids: Set<string> = new Set<string>(taken.map((entry: ConsentCategory) => entry.id));
    const source: (category: string) => ConsentRecord = (category: string): ConsentRecord =>
      ids.has(category) ? held : stored;
    return {
      version: CONSENT_POLICY_VERSION,
      decidedAt:
        Date.parse(held.decidedAt) > Date.parse(stored.decidedAt)
          ? held.decidedAt
          : stored.decidedAt,
      choices: Object.fromEntries(
        this.categories.map((entry: ConsentCategory) => [
          entry.id,
          source(entry.id).choices[entry.id],
        ]),
      ),
      updatedAt: Object.fromEntries(
        this.categories.map((entry: ConsentCategory) => [
          entry.id,
          source(entry.id).updatedAt[entry.id],
        ]),
      ),
    };
  }

  /**
   * Method confirmWithdrawals
   *
   * @description
   * Forgets the pending withdrawals the storage no longer grants, when it can be read: the stored
   * answer is gone, cannot apply, or refuses the category.
   */
  private confirmWithdrawals(): void {
    if (this.withdrawals().size === 0) return;
    const text: string | null | undefined = this.browser.tryReadItem(CONSENT_STORAGE_KEY);
    if (text === undefined) return;
    const stored: ConsentRecord | null = text === null ? null : this.parse(text);
    this.withdrawals.set(
      new Set<string>(
        [...this.withdrawals()].filter((category: string) => stored?.choices[category] === true),
      ),
    );
  }

  /**
   * Method apply
   *
   * @description
   * Holds an answer in memory and schedules its expiry: a timeout to the deadline, clamped to the
   * longest delay `setTimeout` accepts and scheduled again from there when the deadline is further.
   *
   * @param {ConsentRecord | null} record - The valid answer, or null.
   */
  private apply(record: ConsentRecord | null): void {
    this.record.set(record);
    const view: Window | null = this.browser.window;
    if (this.expiryTimer !== null) view?.clearTimeout(this.expiryTimer);
    this.expiryTimer = null;
    if (record === null || view === null) return;
    const delay: number = Math.min(expiryOf(record) - Date.now(), MAX_TIMEOUT_DELAY);
    this.expiryTimer = view.setTimeout(
      () => {
        this.expiryTimer = null;
        this.expire();
      },
      Math.max(delay, 0),
    );
  }

  /**
   * Method expire
   *
   * @description
   * Drops the answer held in memory once its deadline has passed, which turns every `granted`
   * signal off; otherwise schedules its expiry again. The storage keeps the entry: the next answer
   * replaces it, and an expired entry is never applied.
   */
  private expire(): void {
    const record: ConsentRecord | null = this.record();
    if (record === null) return;
    this.apply(expiryOf(record) <= Date.now() ? null : record);
  }

  /**
   * Method stored
   *
   * @description
   * The stored answer when it is well formed, answers the current policy version and is younger
   * than `CONSENT_VALIDITY_MONTHS`. Any other entry counts as no answer but stays in the storage:
   * it may be the answer of another policy version, saved by a newer tab of the site, which this
   * tab must not erase.
   *
   * @returns {ConsentRecord | null} The valid answer, or null.
   */
  private stored(): ConsentRecord | null {
    const text: string | null = this.browser.readItem(CONSENT_STORAGE_KEY);
    return text === null ? null : this.parse(text);
  }

  /**
   * Method parse
   *
   * @description
   * Validates a stored consent record. A missing, invalid or future `updatedAt` instant, as in
   * a record written before per-category instants existed, counts as `decidedAt`.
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
    const decided: number = new Date(raw.decidedAt).getTime();
    if (Number.isNaN(decided)) return null;
    const decidedAt: string = raw.decidedAt;
    const choices: Record<string, unknown> = raw.choices as Record<string, unknown>;
    const updated: Record<string, unknown> =
      typeof raw.updatedAt === 'object' && raw.updatedAt !== null
        ? (raw.updatedAt as Record<string, unknown>)
        : {};
    const now: number = Date.now();
    const instant: (category: string) => string = (category: string): string => {
      const value: unknown = updated[category];
      if (typeof value !== 'string') return decidedAt;
      const time: number = Date.parse(value);
      return Number.isNaN(time) || time > now ? decidedAt : value;
    };
    const record: ConsentRecord = {
      version: CONSENT_POLICY_VERSION,
      decidedAt,
      choices: Object.fromEntries(
        this.categories.map((entry: ConsentCategory) => [entry.id, choices[entry.id] === true]),
      ),
      updatedAt: Object.fromEntries(
        this.categories.map((entry: ConsentCategory) => [entry.id, instant(entry.id)]),
      ),
    };
    return decided > now || expiryOf(record) <= now ? null : record;
  }
  // #endregion
}
