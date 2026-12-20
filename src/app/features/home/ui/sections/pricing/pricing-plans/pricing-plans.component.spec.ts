import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';

import { HomePricingPlans } from './pricing-plans.component';

/**
 * Function plansIn
 *
 * @description
 * Renders the plans for a locale and waits for them to settle.
 *
 * @param {string} localeId - Locale id of the build.
 * @returns {Promise<ComponentFixture<HomePricingPlans>>} The settled fixture.
 */
async function plansIn(localeId: string = 'en-US'): Promise<ComponentFixture<HomePricingPlans>> {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: LOCALE_ID, useValue: localeId }],
  });
  const fixture: ComponentFixture<HomePricingPlans> = TestBed.createComponent(HomePricingPlans);
  await fixture.whenStable();
  return fixture;
}

/**
 * Function find
 *
 * @description
 * Finds an element of the fixture or fails the test.
 *
 * @param {ComponentFixture<HomePricingPlans>} fixture - The plans fixture.
 * @param {string} selector - CSS selector of the element.
 * @returns {HTMLElement} The element.
 */
function find(fixture: ComponentFixture<HomePricingPlans>, selector: string): HTMLElement {
  const element: HTMLElement | null = (fixture.nativeElement as HTMLElement).querySelector(
    selector,
  );
  if (element === null) throw new Error(`No element matches ${selector}.`);
  return element;
}

/**
 * Function seatInput
 *
 * @description
 * Finds the native input of the seat calculator.
 *
 * @param {ComponentFixture<HomePricingPlans>} fixture - The plans fixture.
 * @returns {HTMLInputElement} The input.
 */
function seatInput(fixture: ComponentFixture<HomePricingPlans>): HTMLInputElement {
  const input: HTMLElement = find(fixture, '#home-pricing-seats');
  if (!(input instanceof HTMLInputElement)) throw new Error('The seat field is not an input.');
  return input;
}

/**
 * Function seatButtons
 *
 * @description
 * Finds the minus and plus buttons of the seat calculator.
 *
 * @param {ComponentFixture<HomePricingPlans>} fixture - The plans fixture.
 * @returns {HTMLButtonElement[]} The minus button, then the plus button.
 */
function seatButtons(fixture: ComponentFixture<HomePricingPlans>): HTMLButtonElement[] {
  return Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>(
      'cw-number-field button',
    ),
  );
}

/**
 * Function text
 *
 * @description
 * Text of an element with its ASCII white space collapsed (no-break spaces are kept).
 *
 * @param {Element} element - The element.
 * @returns {string} The collapsed text.
 */
function text(element: Element): string {
  return element.textContent.replace(/[ \t\r\n]+/gu, ' ').trim();
}

/**
 * Function billingButton
 *
 * @description
 * Finds a button of the billing switch by its position.
 *
 * @param {ComponentFixture<HomePricingPlans>} fixture - The plans fixture.
 * @param {'month' | 'year'} interval - The interval of the button.
 * @returns {HTMLButtonElement} The button.
 */
function billingButton(
  fixture: ComponentFixture<HomePricingPlans>,
  interval: 'month' | 'year',
): HTMLButtonElement {
  const button: HTMLElement = find(
    fixture,
    `[role="radiogroup"] button:nth-of-type(${interval === 'month' ? '1' : '2'})`,
  );
  if (!(button instanceof HTMLButtonElement)) throw new Error('The billing switch has no button.');
  return button;
}

/**
 * Function total
 *
 * @description
 * Text of the calculator's live total.
 *
 * @param {ComponentFixture<HomePricingPlans>} fixture - The plans fixture.
 * @returns {string} The total sentence.
 */
function total(fixture: ComponentFixture<HomePricingPlans>): string {
  return text(find(fixture, '#home-pricing-seats-total'));
}

/**
 * Function typeSeats
 *
 * @description
 * Types a value in the seat field and leaves it, which commits the value.
 *
 * @param {ComponentFixture<HomePricingPlans>} fixture - The plans fixture.
 * @param {string} value - The text typed.
 * @returns {Promise<void>} Resolves once the fixture is stable.
 */
async function typeSeats(
  fixture: ComponentFixture<HomePricingPlans>,
  value: string,
): Promise<void> {
  const input: HTMLInputElement = seatInput(fixture);
  input.value = value;
  input.dispatchEvent(new Event('input'));
  input.dispatchEvent(new Event('blur'));
  await fixture.whenStable();
}

describe('HomePricingPlans', () => {
  beforeAll(() => {
    registerLocaleData(localeFr);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('heads the section and names the plans from the catalog in its lede', async () => {
    const fixture: ComponentFixture<HomePricingPlans> = await plansIn();

    expect(text(find(fixture, 'h2#home-pricing-title'))).toBe('Pricing');
    expect(text(find(fixture, 'h2 + p'))).toBe(
      'The Free plan costs nothing for up to 10 members, with no time limit. Beyond that, the Team plan costs a single price per member, with every view and no add-on modules.',
    );
    expect(
      Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('article h3'), text),
    ).toEqual(['Free', 'Team', 'Enterprise']);
  });

  it('starts on yearly billing with 12 members', async () => {
    const fixture: ComponentFixture<HomePricingPlans> = await plansIn();
    const group: HTMLElement = find(fixture, '[role="radiogroup"]');

    expect(group.getAttribute('aria-label')).toBe('Billing');
    expect(billingButton(fixture, 'month').getAttribute('aria-checked')).toBe('false');
    expect(billingButton(fixture, 'year').getAttribute('aria-checked')).toBe('true');
    expect(text(billingButton(fixture, 'year'))).toBe('Yearly 2 months free');
    expect(text(find(fixture, '[aria-labelledby="home-pricing-plan-team"] b'))).toBe('€5');
    expect(text(fixture.nativeElement as HTMLElement)).toContain('Billed €60 per member per year.');
    expect(seatInput(fixture).value).toBe('12');
    expect(total(fixture)).toBe('12 members: €720 per year, i.e. €60 per month.');
  });

  it('switches the Team price and the total to monthly billing and back', async () => {
    const fixture: ComponentFixture<HomePricingPlans> = await plansIn();

    billingButton(fixture, 'month').click();
    await fixture.whenStable();

    expect(billingButton(fixture, 'month').getAttribute('aria-checked')).toBe('true');
    expect(billingButton(fixture, 'year').getAttribute('aria-checked')).toBe('false');
    expect(text(find(fixture, '[aria-labelledby="home-pricing-plan-team"] b'))).toBe('€6');
    expect(text(fixture.nativeElement as HTMLElement)).toContain('Billed monthly, no commitment.');
    expect(total(fixture)).toBe('12 members: €72 per month.');

    billingButton(fixture, 'year').click();
    await fixture.whenStable();

    expect(total(fixture)).toBe('12 members: €720 per year, i.e. €60 per month.');
  });

  it('names the calculator field and its buttons, and describes the field by the live total', async () => {
    const fixture: ComponentFixture<HomePricingPlans> = await plansIn();
    const input: HTMLInputElement = seatInput(fixture);
    const buttons: HTMLButtonElement[] = seatButtons(fixture);

    expect(text(find(fixture, 'label[for="home-pricing-seats"]'))).toBe('Members');
    expect(input.getAttribute('inputmode')).toBe('numeric');
    expect(input.getAttribute('aria-describedby')).toBe('home-pricing-seats-total');
    expect(input.getAttribute('aria-valuemin')).toBe('1');
    expect(input.getAttribute('aria-valuemax')).toBe('5000');
    expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual([
      'Remove a member',
      'Add a member',
    ]);
    expect(find(fixture, '#home-pricing-seats-total').getAttribute('aria-live')).toBe('polite');
  });

  it('adds and removes a member with the buttons and the arrow keys', async () => {
    const fixture: ComponentFixture<HomePricingPlans> = await plansIn();
    const input: HTMLInputElement = seatInput(fixture);
    const buttons: HTMLButtonElement[] = seatButtons(fixture);

    buttons[1]?.click();
    await fixture.whenStable();
    expect(total(fixture)).toBe('13 members: €780 per year, i.e. €65 per month.');

    buttons[0]?.click();
    buttons[0]?.click();
    await fixture.whenStable();
    expect(total(fixture)).toBe('11 members: €660 per year, i.e. €55 per month.');

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', cancelable: true }));
    await fixture.whenStable();
    expect(input.value).toBe('12');

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true }));
    await fixture.whenStable();
    expect(input.value).toBe('11');
  });

  it('keeps a typed count within 1 to 5,000 members', async () => {
    const fixture: ComponentFixture<HomePricingPlans> = await plansIn();

    await typeSeats(fixture, '5000');
    expect(total(fixture)).toBe('5,000 members: €300,000 per year, i.e. €25,000 per month.');

    await typeSeats(fixture, '9999');
    expect(seatInput(fixture).value).toBe('5000');
    expect(total(fixture)).toBe('5,000 members: €300,000 per year, i.e. €25,000 per month.');

    await typeSeats(fixture, '1');
    expect(total(fixture)).toBe('1 member: €60 per year, i.e. €5 per month.');

    await typeSeats(fixture, '');
    expect(seatInput(fixture).value).toBe('1');
    expect(total(fixture)).toBe('1 member: €60 per year, i.e. €5 per month.');
  });

  it('formats the amounts for the French build', async () => {
    const fixture: ComponentFixture<HomePricingPlans> = await plansIn('fr');

    await typeSeats(fixture, '5000');

    expect(text(find(fixture, '[aria-labelledby="home-pricing-plan-team"] b'))).toBe('5 €');
    expect(text(find(fixture, '[aria-labelledby="home-pricing-plan-free"] b'))).toBe('0 €');
    expect(total(fixture)).toBe('5 000 members: 300 000 € per year, i.e. 25 000 € per month.');
  });

  it('leads each plan to its next step', async () => {
    const fixture: ComponentFixture<HomePricingPlans> = await plansIn();
    const links: { text: string; href: string | null }[] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('article a'),
      (link: Element) => ({ text: text(link), href: link.getAttribute('href') }),
    );

    expect(links).toEqual([
      { text: 'Create a workspace', href: 'http://app.cadenway.localhost/en/signup' },
      { text: 'Upgrade to Team', href: 'http://app.cadenway.localhost/en/signup' },
      { text: 'Contact the team', href: '/help#contact' },
    ]);
  });

  it('lists what each plan adds, after the plan it builds on', async () => {
    const fixture: ComponentFixture<HomePricingPlans> = await plansIn();
    const lists: string[][] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('article ul'),
      (list: Element) => Array.from(list.querySelectorAll('li'), text),
    );

    expect(lists).toEqual([
      ['10 members', '5 GB of storage', 'All views and documents'],
      [
        'Everything in Free, plus:',
        'Unlimited members, free guests',
        '100 GB of storage',
        'Enforced two-step verification',
        'Email support within 48 hours',
      ],
      [
        'Everything in Team, plus:',
        'SAML SSO',
        '1 TB of storage',
        'Two-year audit log',
        '99.9% guaranteed uptime',
      ],
    ]);
    const checks: Element[] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('article li ng-icon'),
    );
    expect(checks).toHaveLength(11);
    for (const check of checks) {
      expect(check.getAttribute('aria-hidden')).toBe('true');
      expect(check.classList).toContain('text-jade');
      expect(check.classList).not.toContain('text-muted-foreground');
    }
  });

  it('highlights the Team card and prices the other plans', async () => {
    const fixture: ComponentFixture<HomePricingPlans> = await plansIn();

    const team: string = find(fixture, '[aria-labelledby="home-pricing-plan-team"]').className;
    expect(team).toContain('border-primary');
    expect(team).toContain('ring-primary');
    expect(find(fixture, '[aria-labelledby="home-pricing-plan-free"]').className).toContain(
      'border-line-strong',
    );
    expect(text(find(fixture, '[aria-labelledby="home-pricing-plan-free"]'))).toContain(
      '€0 No time limit, no card.',
    );
    expect(text(find(fixture, '[aria-labelledby="home-pricing-plan-enterprise"] b'))).toBe(
      'On quote',
    );
    expect(text(find(fixture, '[aria-labelledby="home-pricing-plan-enterprise"]'))).toContain(
      'On quote Annual contract, sized to the organization.',
    );
  });
});
