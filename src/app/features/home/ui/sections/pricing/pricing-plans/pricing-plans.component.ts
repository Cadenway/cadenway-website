import { Component, computed, inject, LOCALE_ID, signal, viewChild } from '@angular/core';
import type { Signal, WritableSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CwButton } from '@cadenway/ui/components/button';
import { CwNumberField } from '@cadenway/ui/components/number-field';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorCheckBold,
  phosphorMinusBold,
  phosphorPlusBold,
} from '@ng-icons/phosphor-icons/bold';

import { BrowserEnvironment } from '@core/browser';
import { WebappLinks } from '@core/webapp';
import {
  PLAN_CATALOG,
  type PlanInterval,
  type PlanKey,
  type PlanLimits,
  type PlanOffer,
  type PlanPrice,
} from '../../../../constants/plan-catalog/plan-catalog.constants';
import {
  formatAmount,
  formatCount,
  formatRatio,
  formatStorage,
} from '../../../../utils/pricing-format/pricing-format.utils';
import {
  clampSeats,
  DEFAULT_BILLING,
  DEFAULT_SEATS,
  freeMonthsPerYear,
  quoteSeats,
  SEATS_MAX,
  SEATS_MIN,
  type SeatQuote,
} from '../../../../utils/pricing/pricing.utils';
import { PLAN_CARD_ITEMS, UPTIME_COMMITMENT_RATIO, type PlanCardItem } from '../pricing.constants';

/**
 * Interface PlanCardLine
 *
 * @description
 * A line of a plan card's feature list, ready to display.
 */
export interface PlanCardLine {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Stable id of the line within its card.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;

  /**
   * Property label
   *
   * @description
   * Translated text of the line.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;
  // #endregion
}

/**
 * Component HomePricingPlans
 *
 * @description
 * The interactive part of the pricing section (mockup `Vitrine.dc.html`, `#tarifs`): the section's
 * `h2` and lede, the Monthly / Yearly switch (`role="group"`, `aria-pressed` buttons) and the three
 * plan cards, Pro highlighted with the seat calculator.
 *
 * Every name, price and limit comes from `PLAN_CATALOG`; the totals come from `quoteSeats`. The
 * component owns two signals, the billing interval (yearly first) and the seat count (12 first),
 * which the prerendered HTML shows. The calculator is the design system's number field: digits
 * only, ↑ ↓ one member, the buttons named "Remove a member" and "Add a member", every value kept
 * within 1 to 5,000; an emptied field returns to one member. The total under it is a polite live
 * region described by the field. Amounts use Angular's currency format of the build's locale.
 * "Create a workspace" and "Upgrade to Pro" open the web application's sign-up screen; "Contact
 * the team" leads to the help page until the contact form lives there.
 */
@Component({
  selector: 'cw-home-pricing-plans',
  imports: [CwButton, CwNumberField, NgIcon, RouterLink],
  providers: [provideIcons({ phosphorCheckBold, phosphorMinusBold, phosphorPlusBold })],
  templateUrl: './pricing-plans.component.html',
})
export class HomePricingPlans {
  // #region Properties
  /**
   * Property localeId
   *
   * @description
   * Locale id of the build, which formats amounts and numbers.
   *
   * @type {string}
   * @readonly
   */
  private readonly localeId: string = inject(LOCALE_ID);

  /**
   * Property browser
   *
   * @description
   * Browser access, to read the prerendered seat field when the plans hydrate.
   *
   * @type {BrowserEnvironment}
   * @readonly
   */
  private readonly browser: BrowserEnvironment = inject(BrowserEnvironment);

  /**
   * Property seatField
   *
   * @description
   * The seat calculator's number field, reset to the clamped count when the visitor empties it.
   *
   * @type {Signal<CwNumberField>}
   * @readonly
   */
  private readonly seatField: Signal<CwNumberField> = viewChild.required(CwNumberField);

  /**
   * Property signUpAddress
   *
   * @description
   * Sign-up screen of the web application, in the language of the page.
   *
   * @type {string}
   * @readonly
   */
  protected readonly signUpAddress: string = inject(WebappLinks).signUpAddress();

  /**
   * Property free
   *
   * @description
   * The free plan (Free).
   *
   * @type {PlanOffer}
   * @readonly
   */
  protected readonly free: PlanOffer = PLAN_CATALOG.free;

  /**
   * Property team
   *
   * @description
   * The self-service plan (Pro).
   *
   * @type {PlanOffer}
   * @readonly
   */
  protected readonly team: PlanOffer = PLAN_CATALOG.team;

  /**
   * Property enterprise
   *
   * @description
   * The plan sold on quote (Business).
   *
   * @type {PlanOffer}
   * @readonly
   */
  protected readonly enterprise: PlanOffer = PLAN_CATALOG.enterprise;

  /**
   * Property seatsMin
   *
   * @description
   * Fewest members of the calculator.
   *
   * @type {number}
   * @readonly
   */
  protected readonly seatsMin: number = SEATS_MIN;

  /**
   * Property seatsMax
   *
   * @description
   * Most members of the calculator.
   *
   * @type {number}
   * @readonly
   */
  protected readonly seatsMax: number = SEATS_MAX;

  /**
   * Property billing
   *
   * @description
   * Billing interval the Pro card shows, yearly until the visitor picks Monthly.
   *
   * @type {WritableSignal<PlanInterval>}
   * @readonly
   */
  protected readonly billing: WritableSignal<PlanInterval> = signal<PlanInterval>(DEFAULT_BILLING);

  /**
   * Property seats
   *
   * @description
   * Members the calculator prices, from 1 to 5,000. It starts from the count already in the
   * prerendered field, so digits typed before the plans hydrate are kept: hydration would otherwise
   * write the default back into the field before replaying the visitor's input events.
   *
   * @type {WritableSignal<number>}
   * @readonly
   */
  protected readonly seats: WritableSignal<number> = signal<number>(this.prerenderedSeats());

  /**
   * Property lede
   *
   * @description
   * Paragraph under the heading, naming the free plan, its member limit and the Pro plan.
   *
   * @type {string}
   * @readonly
   */
  protected readonly lede: string = $localize`:@@home.pricing.lede:The ${this.free.name}:FREE_PLAN: plan costs nothing for up to ${formatCount(this.free.limits.seatLimit ?? 0, this.localeId)}:SEATS: members, with no time limit. Beyond that, the ${this.team.name}:TEAM_PLAN: plan costs a single price per member, with every view and no add-on modules.`;

  /**
   * Property freeAudience
   *
   * @description
   * Who the free plan is for, with its member limit.
   *
   * @type {string}
   * @readonly
   */
  protected readonly freeAudience: string = $localize`:@@home.pricing.free.audience:For a team of up to ${formatCount(this.free.limits.seatLimit ?? 0, this.localeId)}:SEATS: people.`;

  /**
   * Property freeMonths
   *
   * @description
   * Months the yearly price saves on the Pro plan, shown beside the Yearly button.
   *
   * @type {number}
   * @readonly
   */
  protected readonly freeMonths: number = this.freeMonthsOfTeam();

  /**
   * Property freePrice
   *
   * @description
   * Price of the free plan, zero in the build's currency format.
   *
   * @type {string}
   * @readonly
   */
  protected readonly freePrice: string = formatAmount(0, 'EUR', this.localeId);

  /**
   * Property cardLines
   *
   * @description
   * The feature list of each plan card, written in the language of the build.
   *
   * @type {Readonly<Record<PlanKey, readonly PlanCardLine[]>>}
   * @readonly
   */
  protected readonly cardLines: Readonly<Record<PlanKey, readonly PlanCardLine[]>> = {
    free: this.linesOf('free'),
    team: this.linesOf('team'),
    enterprise: this.linesOf('enterprise'),
  };

  /**
   * Property quote
   *
   * @description
   * What the chosen seats cost on Pro for the chosen interval; `null` while the catalog has no
   * Pro price for it.
   *
   * @type {Signal<SeatQuote | null>}
   * @readonly
   */
  protected readonly quote: Signal<SeatQuote | null> = computed((): SeatQuote | null => {
    const price: PlanPrice | undefined = this.team.prices[this.billing()];
    return price === undefined ? null : quoteSeats(price, this.billing(), this.seats());
  });

  /**
   * Property teamPrice
   *
   * @description
   * Pro price per member per month for the chosen interval ("€5" yearly, "€6" monthly).
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly teamPrice: Signal<string> = computed((): string => {
    const price: PlanPrice | undefined = this.team.prices[this.billing()];
    return price === undefined
      ? ''
      : formatAmount(price.monthlyUnitAmountMinorUnits, price.currency, this.localeId);
  });

  /**
   * Property teamBilled
   *
   * @description
   * How the Pro price is charged for the chosen interval.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly teamBilled: Signal<string> = computed((): string => {
    const yearly: PlanPrice | undefined = this.team.prices.year;
    if (this.billing() === 'year' && yearly !== undefined) {
      const amount: string = formatAmount(
        yearly.unitAmountMinorUnits,
        yearly.currency,
        this.localeId,
      );
      return $localize`:@@home.pricing.team.billed-yearly:Billed ${amount}:PRICE: per member per year.`;
    }
    return $localize`:@@home.pricing.team.billed-monthly:Billed monthly, no commitment.`;
  });

  /**
   * Property seatsTotal
   *
   * @description
   * The calculator's total for the chosen seats and interval: the yearly total and its monthly
   * equivalent, or the monthly total. Seats are at least one, where English and French agree on
   * the singular.
   *
   * @type {Signal<string>}
   * @readonly
   */
  protected readonly seatsTotal: Signal<string> = computed((): string => {
    const quote: SeatQuote | null = this.quote();
    if (quote === null) return '';
    const count: string = formatCount(quote.seats, this.localeId);
    const period: string = formatAmount(quote.periodTotalMinorUnits, quote.currency, this.localeId);
    const monthly: string = formatAmount(
      quote.monthlyTotalMinorUnits,
      quote.currency,
      this.localeId,
    );
    if (quote.interval === 'year') {
      return quote.seats === 1
        ? $localize`:@@home.pricing.seats.total-yearly-one:${count}:SEATS: member: ${period}:YEARLY_TOTAL: per year, i.e. ${monthly}:MONTHLY_TOTAL: per month.`
        : $localize`:@@home.pricing.seats.total-yearly:${count}:SEATS: members: ${period}:YEARLY_TOTAL: per year, i.e. ${monthly}:MONTHLY_TOTAL: per month.`;
    }
    return quote.seats === 1
      ? $localize`:@@home.pricing.seats.total-monthly-one:${count}:SEATS: member: ${period}:MONTHLY_TOTAL: per month.`
      : $localize`:@@home.pricing.seats.total-monthly:${count}:SEATS: members: ${period}:MONTHLY_TOTAL: per month.`;
  });

  /**
   * Property removeSeatLabel
   *
   * @description
   * Accessible name of the calculator's minus button.
   *
   * @type {string}
   * @readonly
   */
  protected readonly removeSeatLabel: string = $localize`:@@home.pricing.seats.remove:Remove a member`;

  /**
   * Property addSeatLabel
   *
   * @description
   * Accessible name of the calculator's plus button.
   *
   * @type {string}
   * @readonly
   */
  protected readonly addSeatLabel: string = $localize`:@@home.pricing.seats.add:Add a member`;

  /**
   * Property billingButtonClass
   *
   * @description
   * Classes of the Monthly and Yearly buttons: muted, and raised on the background once pressed.
   *
   * @type {string}
   * @readonly
   */
  protected readonly billingButtonClass: string =
    'inline-flex h-8.5 cursor-pointer items-center gap-2 rounded-lg px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-[0_1px_2px_var(--shadow-contact),0_0_0_1px_var(--line)] motion-reduce:transition-none';

  /**
   * Property cardButtonClass
   *
   * @description
   * Size of the call to action of a plan card: the full card width at the mockup's 42 px height.
   *
   * @type {string}
   * @readonly
   */
  protected readonly cardButtonClass: string =
    'h-10.5! w-full rounded-[10px]! px-4.5! text-[15px]!';

  /**
   * Property featureListClass
   *
   * @description
   * Classes of a plan card's feature list, under a separating line.
   *
   * @type {string}
   * @readonly
   */
  protected readonly featureListClass: string =
    'm-0 flex list-none flex-col gap-2.25 border-t border-line p-0 pt-4.5 text-sm';
  // #endregion

  // #region Methods
  /**
   * Method prerenderedSeats
   *
   * @description
   * Reads the seat count in the prerendered field of this page and clamps it like the calculator:
   * an emptied field counts as one member, as `setSeats` does after hydration. Falls back to the
   * default on the server, after a client-side navigation (no field yet) and when the field holds
   * anything but a whole number.
   *
   * @returns {number} The seat count to start from.
   */
  private prerenderedSeats(): number {
    const field: Element | null =
      this.browser.window?.document.querySelector('input#home-pricing-seats') ?? null;
    if (!(field instanceof HTMLInputElement)) return DEFAULT_SEATS;
    const typed: string = field.value.trim();
    if (typed === '') return clampSeats(null);
    return /^\d+$/u.test(typed) ? clampSeats(Number(typed)) : DEFAULT_SEATS;
  }

  /**
   * Method setSeats
   *
   * @description
   * Takes the value the number field commits. An emptied field counts as one member and shows it
   * again, since the field would otherwise stay empty when the count was already one.
   *
   * @param {number | null} value - The committed value, `null` when the field is empty.
   */
  protected setSeats(value: number | null): void {
    const seats: number = clampSeats(value);
    this.seats.set(seats);
    if (value !== seats) this.seatField().value.set(seats);
  }

  /**
   * Method freeMonthsOfTeam
   *
   * @description
   * Months the yearly Pro price saves against the monthly one, zero without both prices.
   *
   * @returns {number} Whole months saved.
   */
  private freeMonthsOfTeam(): number {
    const month: PlanPrice | undefined = this.team.prices.month;
    const year: PlanPrice | undefined = this.team.prices.year;
    return month === undefined || year === undefined ? 0 : freeMonthsPerYear(month, year);
  }

  /**
   * Method linesOf
   *
   * @description
   * Writes the feature list of a plan card from `PLAN_CARD_ITEMS` and the plan's catalog limits.
   *
   * @param {PlanKey} plan - The plan of the card.
   * @returns {readonly PlanCardLine[]} The lines, in display order.
   */
  private linesOf(plan: PlanKey): readonly PlanCardLine[] {
    const limits: PlanLimits = PLAN_CATALOG[plan].limits;
    return PLAN_CARD_ITEMS[plan].flatMap((item: PlanCardItem): PlanCardLine[] => {
      switch (item.kind) {
        case 'seats': {
          if (limits.seatLimit === null) return [];
          const seats: string = formatCount(limits.seatLimit, this.localeId);
          return [
            {
              id: item.id,
              label: $localize`:@@home.pricing.feature.seats:${seats}:SEATS: members`,
            },
          ];
        }
        case 'storage': {
          if (limits.storageByteLimit === null) return [];
          const size: string = formatStorage(limits.storageByteLimit, this.localeId);
          return [
            {
              id: item.id,
              label: $localize`:@@home.pricing.feature.storage:${size}:SIZE: of storage`,
            },
          ];
        }
        case 'uptime': {
          const ratio: string = formatRatio(UPTIME_COMMITMENT_RATIO, this.localeId);
          return [
            {
              id: item.id,
              label: $localize`:@@home.pricing.feature.uptime:${ratio}:RATIO: guaranteed uptime`,
            },
          ];
        }
        case 'feature':
          return [{ id: item.id, label: item.label }];
      }
    });
  }
  // #endregion
}
