import { CurrencyPipe, formatNumber } from '@angular/common';
import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  LOCALE_ID,
  signal,
  type Signal,
  viewChild,
  type WritableSignal,
} from '@angular/core';
import { type Navigation, Router } from '@angular/router';
import {
  CwAccordion,
  CwAccordionContent,
  CwAccordionItem,
  CwAccordionTrigger,
  type CwAccordionValue,
} from '@cadenway/ui/components/accordion';

import { BrowserEnvironment, BrowserTimers } from '@core/browser';
import {
  PLAN_CATALOG,
  type PlanPrice,
} from '../../../../constants/plan-catalog/plan-catalog.constants';
import { UnfoldedParts } from '../../../../state/unfolded-parts/unfolded-parts.service';
import { HOME_FAQ_ENTRIES, type HomeFaqEntryId } from './faq-accordion.constants';

/**
 * Constant SCROLL_SETTLE_MS
 *
 * @description
 * Interval, in milliseconds, between two readings of the scroll position; the FAQ closes the
 * answers once two readings in a row agree, so a smooth scroll to an anchor or a text fragment
 * ends before it measures what is in view.
 *
 * @type {number}
 */
const SCROLL_SETTLE_MS: number = 150;

/**
 * Component HomeFaqAccordion
 *
 * @description
 * The questions of the home FAQ on the design system's accordion (`cw-accordion`): each question is
 * the trigger button inside the `h3` the brick renders, named `home-faq-question-<id>`, and its
 * answer is the region below, holding `home-faq-answer-<id>`; each item is the anchor
 * `home-faq-<id>`. The brick animates the opening and the caret, without transition under
 * `prefers-reduced-motion: reduce`, and moves between questions with ↑ ↓ Home End.
 *
 * The prerendered page holds every answer open, so a visitor or a crawler without JavaScript reads
 * them all, and the browser's find-in-page or a text fragment (`#:~:text=`) reaches any of them.
 * Without JavaScript nothing could open a closed answer, and a browser without
 * `hidden="until-found"` keeps a closed answer `inert`, out of search's reach, hence this order.
 * Once the component runs in the browser (it hydrates with the home page), it
 * closes every answer except the first one, as the mockup shows, and except the answers the
 * visitor may be reading: an answer whose item the address's fragment names (`#home-faq-<id>`, or
 * its question or answer id), and an answer that is not entirely below the viewport. It waits for
 * the scroll position to settle first, since the page scrolls smoothly to an anchor or a text
 * fragment: a text fragment's match is then in view and stays open, and only answers below the
 * viewport close, which moves nothing on screen. A visitor who opens or closes a question before
 * that moment keeps the state they chose.
 *
 * A page the router renders in the browser, after another page of the site, has none of these
 * needs. It starts with the answers that were open when the visitor left it (`UnfoldedParts`), which
 * keeps the height of the page a history step returns to, or with the first one on a first visit. A
 * link also opens the one the address names; a history step leaves it as the visitor did.
 *
 * From then on one question is open at a time: opening a question closes the others, and a second
 * click closes it. The brick keeps a closed answer `hidden="until-found"` where the browser
 * supports it, so find-in-page and a text fragment still reach it: the brick opens it on
 * `beforematch`, and the component then leaves the other answers as they are, since closing one
 * above the match would move it. The brick runs in `multiple` mode so the page can start with
 * every answer open;
 * the component applies the one-at-a-time rule itself.
 *
 * The answers read the plan names, the free plan's member and storage limits and the Team prices
 * from `PLAN_CATALOG`, formatted for the locale of the build; the months the yearly price saves are
 * computed from the two Team prices.
 */
@Component({
  selector: 'cw-home-faq-accordion',
  imports: [CwAccordion, CwAccordionContent, CwAccordionItem, CwAccordionTrigger],
  providers: [BrowserTimers],
  templateUrl: './faq-accordion.component.html',
})
export class HomeFaqAccordion {
  // #region Properties
  /**
   * Property localeId
   *
   * @description
   * Locale id of the build, which formats the numbers and amounts of the answers.
   *
   * @type {string}
   * @readonly
   */
  private readonly localeId: string = inject(LOCALE_ID);

  /**
   * Property entries
   *
   * @description
   * The questions, in page order.
   *
   * @type {readonly HomeFaqEntryId[]}
   * @readonly
   */
  protected readonly entries: readonly HomeFaqEntryId[] = HOME_FAQ_ENTRIES;

  /**
   * Property browser
   *
   * @description
   * Browser access, to read the address's fragment and the viewport height.
   *
   * @type {BrowserEnvironment}
   * @readonly
   */
  private readonly browser: BrowserEnvironment = inject(BrowserEnvironment);

  /**
   * Property timers
   *
   * @description
   * Timers of the component, which read the scroll position until it settles.
   *
   * @type {BrowserTimers}
   * @readonly
   */
  private readonly timers: BrowserTimers = inject(BrowserTimers);

  /**
   * Property host
   *
   * @description
   * The component's element, to measure where each answer lies.
   *
   * @type {ElementRef<HTMLElement>}
   * @readonly
   */
  private readonly host: ElementRef<HTMLElement> = inject<ElementRef<HTMLElement>>(ElementRef);

  /**
   * Property searchReveal
   *
   * @description
   * Whether the change the accordion is about to emit comes from the browser's find-in-page or a
   * text fragment revealing a closed answer (`beforematch`), rather than from a click or a key.
   *
   * @type {boolean}
   */
  private searchReveal: boolean = false;

  /**
   * Property navigation
   *
   * @description
   * The navigation that led to the page.
   *
   * @type {Navigation | null}
   * @readonly
   */
  private readonly navigation: Navigation | null = inject(Router).lastSuccessfulNavigation();

  /**
   * Property prerendered
   *
   * @description
   * Whether the component is part of the first page load, prerendered or hydrating, rather than of
   * a page the router renders in the browser after another one.
   *
   * @type {boolean}
   * @readonly
   */
  private readonly prerendered: boolean = !this.navigation?.previousNavigation;

  /**
   * Property settled
   *
   * @description
   * Whether the open questions are the ones the visitor is meant to find: the prerendered page has
   * closed its answers, or the visitor has opened or closed one before that. The first collapse then
   * no longer applies, and the open questions are worth keeping for the visitor's return.
   *
   * @type {boolean}
   */
  private settled: boolean = !this.prerendered;

  /**
   * Property unfolded
   *
   * @description
   * What the visitor had unfolded when they left the page.
   *
   * @type {UnfoldedParts}
   * @readonly
   */
  private readonly unfolded: UnfoldedParts = inject(UnfoldedParts);

  /**
   * Property openEntries
   *
   * @description
   * The open questions: the ones the page starts with, then at most the ones the visitor may be
   * reading, then the single question the visitor opened.
   *
   * @type {WritableSignal<string[]>}
   * @readonly
   */
  protected readonly openEntries: WritableSignal<string[]> = signal<string[]>(this.opening());

  /**
   * Property accordion
   *
   * @description
   * The accordion brick, whose value the component sets back after each change so that the next
   * one, such as a click Angular replays right after hydration, starts from the component's state.
   *
   * @type {Signal<CwAccordion>}
   * @readonly
   */
  private readonly accordion: Signal<CwAccordion> = viewChild.required(CwAccordion);

  /**
   * Property freePlanName
   *
   * @description
   * Display name of the free plan.
   *
   * @type {string}
   * @readonly
   */
  protected readonly freePlanName: string = PLAN_CATALOG.free.name;

  /**
   * Property teamPlanName
   *
   * @description
   * Display name of the self-service paid plan.
   *
   * @type {string}
   * @readonly
   */
  protected readonly teamPlanName: string = PLAN_CATALOG.team.name;

  /**
   * Property freeSeats
   *
   * @description
   * Members the free plan includes, formatted for the locale.
   *
   * @type {string}
   * @readonly
   */
  protected readonly freeSeats: string = formatNumber(
    PLAN_CATALOG.free.limits.seatLimit ?? 0,
    this.localeId,
    '1.0-0',
  );

  /**
   * Property freeStorage
   *
   * @description
   * Storage the free plan includes, in decimal gigabytes formatted for the locale (the unit is part
   * of the translated message).
   *
   * @type {string}
   * @readonly
   */
  protected readonly freeStorage: string = formatNumber(
    (PLAN_CATALOG.free.limits.storageByteLimit ?? 0) / 1_000_000_000,
    this.localeId,
    '1.0-1',
  );

  /**
   * Property yearlyPrice
   *
   * @description
   * Team price per member and per month billed yearly, such as `€5` or `5 €`.
   *
   * @type {string}
   * @readonly
   */
  protected readonly yearlyPrice: string = this.euros(PLAN_CATALOG.team.prices.year);

  /**
   * Property monthlyPrice
   *
   * @description
   * Team price per member and per month billed monthly, such as `€6` or `6 €`.
   *
   * @type {string}
   * @readonly
   */
  protected readonly monthlyPrice: string = this.euros(PLAN_CATALOG.team.prices.month);

  /**
   * Property freeMonths
   *
   * @description
   * Whole months a year billed yearly saves against twelve monthly payments: two with 60 EUR a year
   * against 6 EUR a month.
   *
   * @type {number}
   * @readonly
   */
  protected readonly freeMonths: number = this.monthsSaved();
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Closes the answers of the prerendered page the visitor is not reading once the scroll position
   * settles after the first render in the browser; the server render keeps them all open. When the
   * page closes, the open answers are kept for the visitor's return, unless it closes before that.
   *
   * @constructor
   */
  public constructor() {
    const destroyRef: DestroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const element: HTMLElement = this.host.nativeElement;
      const flagSearchReveal: () => void = (): void => {
        this.searchReveal = true;
      };
      element.addEventListener('beforematch', flagSearchReveal, { capture: true });
      destroyRef.onDestroy(() => {
        element.removeEventListener('beforematch', flagSearchReveal, { capture: true });
      });
      this.collapseOnceSettled(null);
    });
    destroyRef.onDestroy(() => {
      if (this.settled) this.unfolded.answers.set(this.openEntries());
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method choose
   *
   * @description
   * Applies a change the accordion emits to the component's state, question by question. The
   * brick reports the open questions it computed from its own value; the questions that differ from
   * the component's state are the ones the visitor toggled. Closing a question closes only that
   * one; opening a question closes the others, one question open at a time. An answer the
   * browser's search or a text fragment reveals opens without closing the others: the browser has
   * already scrolled to the match, and closing an answer above it would move the match out of
   * place. The resulting state goes back to the brick at once, so clicks Angular replays one after
   * the other after hydration each start from the previous result, before the template binding
   * runs again. Any change counts as the visitor's choice, so the first collapse no longer applies.
   *
   * @param {CwAccordionValue} value - The open questions the brick computed.
   */
  protected choose(value: CwAccordionValue): void {
    const next: readonly string[] =
      value === null ? [] : typeof value === 'string' ? [value] : value;
    const current: readonly string[] = this.openEntries();
    const toggled: string[] = [
      ...current.filter((entry: string) => !next.includes(entry)),
      ...next.filter((entry: string) => !current.includes(entry)),
    ];
    if (toggled.length === 0) return;
    this.settled = true;
    const revealed: boolean = this.searchReveal;
    this.searchReveal = false;
    const state: string[] = toggled.reduce(
      (open: string[], entry: string): string[] =>
        open.includes(entry)
          ? open.filter((each: string) => each !== entry)
          : revealed
            ? [...open, entry]
            : [entry],
      [...current],
    );
    this.openEntries.set(state);
    this.accordion().value.set([...state]);
  }

  /**
   * Method collapseOnceSettled
   *
   * @description
   * Reads the scroll position every `SCROLL_SETTLE_MS` and closes the answers once it has not
   * moved since the previous reading. Stops after a choice of the visitor or outside a browser.
   *
   * @param {number | null} previous - The previous reading, `null` before the first one.
   */
  private collapseOnceSettled(previous: number | null): void {
    const window: Window | null = this.browser.window;
    if (this.settled || window === null) return;
    if (window.scrollY === previous) {
      this.collapse();
      return;
    }
    const current: number = window.scrollY;
    this.timers.timeout(() => {
      this.collapseOnceSettled(current);
    }, SCROLL_SETTLE_MS);
  }

  /**
   * Method collapse
   *
   * @description
   * Closes, once, every open answer but the first, the one the address's fragment names and those
   * not entirely below the viewport. Does nothing after a choice of the visitor or outside a
   * browser.
   */
  private collapse(): void {
    const window: Window | null = this.browser.window;
    if (this.settled || window === null) return;
    this.settled = true;
    const named: string | undefined = this.named();
    this.openEntries.update((open: string[]) =>
      open.filter(
        (entry: string) =>
          entry === HOME_FAQ_ENTRIES[0] ||
          entry === named ||
          !this.isBelowViewport(entry, window.innerHeight),
      ),
    );
  }

  /**
   * Method opening
   *
   * @description
   * Reads the questions the page starts with: all of them when it is prerendered, otherwise the
   * ones the visitor left open, or the first one on a first visit, and the one the address names. A
   * history step finds the ones the visitor left open and nothing else: they may have closed the
   * question of the address since.
   *
   * @returns {HomeFaqEntryId[]} The questions, in page order.
   */
  private opening(): HomeFaqEntryId[] {
    if (this.prerendered) return [...HOME_FAQ_ENTRIES];
    const left: readonly string[] | null = this.unfolded.answers();
    const named: string | undefined =
      left !== null && this.navigation?.trigger === 'popstate' ? undefined : this.named();
    return HOME_FAQ_ENTRIES.filter(
      (entry: HomeFaqEntryId, index: number) =>
        entry === named || (left?.includes(entry) ?? index === 0),
    );
  }

  /**
   * Method named
   *
   * @description
   * Reads the question the address's fragment names, by its item, question or answer id.
   *
   * @returns {string | undefined} The question, `undefined` without one or outside a browser.
   */
  private named(): string | undefined {
    return /^#home-faq-(?:question-|answer-)?([a-z-]+)$/u.exec(
      this.browser.window?.location.hash ?? '',
    )?.[1];
  }

  /**
   * Method isBelowViewport
   *
   * @description
   * Whether the answer of a question starts below the bottom of the viewport.
   *
   * @param {string} entry - The question.
   * @param {number} viewportHeight - Height of the viewport, in CSS pixels.
   * @returns {boolean} True when the whole answer is below the viewport.
   */
  private isBelowViewport(entry: string, viewportHeight: number): boolean {
    const answer: Element | null = this.host.nativeElement.querySelector(
      `#home-faq-${entry} cw-accordion-content`,
    );
    return answer !== null && answer.getBoundingClientRect().top >= viewportHeight;
  }

  /**
   * Method euros
   *
   * @description
   * Formats a monthly price per seat in whole currency units, with the locale's symbol placement,
   * as the hero's fine print does.
   *
   * @param {PlanPrice | undefined} price - The price, absent when the catalog has none.
   * @returns {string} The formatted amount, such as `€5` or `5 €`.
   */
  private euros(price: PlanPrice | undefined): string {
    return (
      new CurrencyPipe(this.localeId).transform(
        (price?.monthlyUnitAmountMinorUnits ?? 0) / 100,
        price?.currency ?? 'EUR',
        'symbol-narrow',
        '1.0-2',
      ) ?? ''
    );
  }

  /**
   * Method monthsSaved
   *
   * @description
   * Computes the months saved by the yearly Team price: twelve monthly payments minus the yearly
   * amount, divided by the monthly amount and rounded to a whole month.
   *
   * @returns {number} The months saved, zero when a price is missing.
   */
  private monthsSaved(): number {
    const monthly: number = PLAN_CATALOG.team.prices.month?.unitAmountMinorUnits ?? 0;
    const yearly: number = PLAN_CATALOG.team.prices.year?.unitAmountMinorUnits ?? 0;
    return monthly === 0 || yearly === 0 ? 0 : Math.round((12 * monthly - yearly) / monthly);
  }
  // #endregion
}
