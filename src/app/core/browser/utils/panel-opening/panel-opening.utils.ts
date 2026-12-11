import { DestroyRef, inject, signal, type Signal, type WritableSignal } from '@angular/core';
import { NavigationStart, Router, type Event as RouterEvent } from '@angular/router';
import { type Subscription } from 'rxjs';

import { LAZY_BRICK_STYLES_TIMEOUT } from '../../constants/lazy-brick-styles/lazy-brick-styles.constants';
import { BrowserEnvironment } from '../../services/browser-environment/browser-environment.service';
import { LazyBrickStyles } from '../../services/lazy-brick-styles/lazy-brick-styles.service';

/**
 * Class PanelOpening
 *
 * @description
 * The opening of a lazily loaded shell panel (the accessibility settings, the cookie
 * preferences), which needs both its code (a `@defer` block) and the lazy brick stylesheet
 * (`LazyBrickStyles`). `open()` waits for both under one deadline, `LAZY_BRICK_STYLES_TIMEOUT`:
 * meanwhile `busy()` is true, so the trigger shows it; past the deadline, or when the code failed
 * to load (`markCodeFailed()`), `failed()` turns true and the panel offers to reload the page.
 *
 * Each call to `open()` is one attempt. A new call, a route change (`NavigationStart`),
 * `cancel()` or the focus moving to another control abandons the attempt in progress, so a panel
 * never opens late on its own or takes the focus from where the visitor went: after a deadline
 * passed, or the visitor went to another page or control, only a new press opens it. Create one per
 * panel, in an injection context, in a root service.
 */
export class PanelOpening {
  // #region Properties
  /**
   * Property styles
   *
   * @description
   * The lazy brick stylesheet the panel draws with.
   *
   * @type {LazyBrickStyles}
   * @readonly
   */
  private readonly styles: LazyBrickStyles = inject(LazyBrickStyles);

  /**
   * Property view
   *
   * @description
   * The browser window, null during prerender.
   *
   * @type {Window | null}
   * @readonly
   */
  private readonly view: Window | null = inject(BrowserEnvironment).window;

  /**
   * Property pending
   *
   * @description
   * Whether an attempt is waiting for the panel's code or styles.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  private readonly pending: WritableSignal<boolean> = signal(false);

  /**
   * Property busy
   *
   * @description
   * Read-only view of whether an attempt is waiting; the trigger shows it (`aria-busy`).
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  public readonly busy: Signal<boolean> = this.pending.asReadonly();

  /**
   * Property failure
   *
   * @description
   * Whether the last attempt gave up, or the panel's code failed to load.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  private readonly failure: WritableSignal<boolean> = signal(false);

  /**
   * Property failed
   *
   * @description
   * Read-only view of whether the panel could not open; the page then shows `PanelLoadError`.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  public readonly failed: Signal<boolean> = this.failure.asReadonly();

  /**
   * Property asked
   *
   * @description
   * Whether the panel was asked for once on this page, which starts loading its code.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  private readonly asked: WritableSignal<boolean> = signal(false);

  /**
   * Property requested
   *
   * @description
   * Read-only view of whether the panel's code is needed: the trigger of its `@defer` block. It
   * stays true so the panel can play its closing animation.
   *
   * @type {Signal<boolean>}
   * @readonly
   */
  public readonly requested: Signal<boolean> = this.asked.asReadonly();

  /**
   * Property codeReady
   *
   * @description
   * Whether the panel's code has loaded (`markCodeReady()`).
   *
   * @type {boolean}
   */
  private codeReady: boolean = false;

  /**
   * Property codeBroken
   *
   * @description
   * Whether the panel's code failed to load (`markCodeFailed()`); a `@defer` block does not try
   * again, so every later attempt fails at once.
   *
   * @type {boolean}
   */
  private codeBroken: boolean = false;

  /**
   * Property waiters
   *
   * @description
   * The attempts waiting for the panel's code.
   *
   * @type {(() => void)[]}
   */
  private waiters: (() => void)[] = [];

  /**
   * Property attempt
   *
   * @description
   * Number of the current attempt; an attempt whose number is no longer current never opens.
   *
   * @type {number}
   */
  private attempt: number = 0;

  /**
   * Property stop
   *
   * @description
   * Ends the wait of the attempt in progress at once, or null when none waits.
   *
   * @type {(() => void) | null}
   */
  private stop: (() => void) | null = null;
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Abandons the attempt in progress on each route change.
   *
   * @constructor
   */
  public constructor() {
    const navigation: Subscription | undefined = inject(Router, {
      optional: true,
    })?.events.subscribe((event: RouterEvent) => {
      if (event instanceof NavigationStart) this.cancel();
    });
    inject(DestroyRef).onDestroy(() => {
      navigation?.unsubscribe();
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method open
   *
   * @description
   * Starts an attempt: asks for the panel's code, then waits for it and the brick stylesheet until
   * the deadline. The panel opens only where the visitor still is: when both arrive, focus must be
   * on the element focused at the start (the trigger), or on nothing because that element lost it.
   * A visitor who focused another control meanwhile, to type in a field for example, keeps it: the
   * attempt is abandoned silently, with no failure, and the next press tries again.
   *
   * @returns {Promise<boolean>} True when the panel may open now; false when the attempt gave up
   * (`failed()` then turns true) or was abandoned.
   */
  public async open(): Promise<boolean> {
    this.asked.set(true);
    const view: Window | null = this.view;
    if (view === null) return false;
    this.attempt += 1;
    if (this.codeBroken) {
      this.failure.set(true);
      return false;
    }
    const attempt: number = this.attempt;
    this.pending.set(true);
    this.failure.set(false);
    const document: Document = view.document;
    const trigger: Element | null = document.activeElement;
    const visited: Set<EventTarget> = new Set<EventTarget>();
    const onFocusIn: (event: FocusEvent) => void = (event: FocusEvent): void => {
      if (event.target !== null && event.target !== trigger) visited.add(event.target);
    };
    document.addEventListener('focusin', onFocusIn);
    let timer: number = 0;
    const deadline: Promise<boolean> = new Promise<boolean>((resolve) => {
      timer = view.setTimeout(() => {
        resolve(false);
      }, LAZY_BRICK_STYLES_TIMEOUT);
    });
    const stopped: Promise<boolean> = new Promise<boolean>((resolve) => {
      this.stop = (): void => {
        resolve(false);
      };
    });
    const ready: boolean = await Promise.race([
      Promise.all([this.styles.load(), this.code()]).then(([styled]: [boolean, unknown]) => styled),
      deadline,
      stopped,
    ]);
    view.clearTimeout(timer);
    document.removeEventListener('focusin', onFocusIn);
    if (attempt !== this.attempt) return false;
    this.pending.set(false);
    const focus: Element | null = document.activeElement;
    const elsewhere: boolean =
      focus !== trigger && (visited.size > 0 || (focus !== null && focus !== document.body));
    if (ready && elsewhere) {
      this.failure.set(false);
      return false;
    }
    this.failure.set(!ready);
    return ready;
  }

  /**
   * Method cancel
   *
   * @description
   * Abandons the attempt in progress, if any, without reporting a failure.
   */
  public cancel(): void {
    if (!this.pending()) return;
    this.attempt += 1;
    this.pending.set(false);
    this.stop?.();
  }

  /**
   * Method markCodeReady
   *
   * @description
   * Records that the panel's code has loaded; the panel component calls it when it is created.
   */
  public markCodeReady(): void {
    this.codeReady = true;
    for (const resolve of this.waiters) resolve();
    this.waiters = [];
  }

  /**
   * Method markCodeFailed
   *
   * @description
   * Records that the panel's code failed to load (its `@defer` block's `@error`): the attempt in
   * progress gives up at once.
   */
  public markCodeFailed(): void {
    this.codeBroken = true;
    this.attempt += 1;
    this.pending.set(false);
    this.failure.set(true);
    this.stop?.();
  }

  /**
   * Method code
   *
   * @description
   * Waits for the panel's code.
   *
   * @returns {Promise<void>} Settles once `markCodeReady()` was called.
   */
  private code(): Promise<void> {
    if (this.codeReady) return Promise.resolve();
    return new Promise<void>((resolve) => {
      this.waiters.push(resolve);
    });
  }
  // #endregion
}
