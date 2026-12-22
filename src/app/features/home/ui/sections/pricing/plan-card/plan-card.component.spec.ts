import { Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { HomePlanCard, type PlanCardLine } from './plan-card.component';

/**
 * Component PlanCards
 *
 * @description
 * Two plan cards: one with every optional part, one without.
 */
@Component({
  imports: [HomePlanCard],
  template: `
    <cw-home-plan-card
      plan="team"
      name="Team"
      audience="For growing teams."
      price="€5"
      priceUnit="per member"
      includes="Everything in Free, plus:"
      [lines]="lines"
      [highlighted]="true"
    >
      <a action href="/signup">Upgrade</a>
      <p terms>12 members</p>
    </cw-home-plan-card>
    <cw-home-plan-card plan="free" name="Free" audience="For small teams." price="€0" [lines]="[]">
      <p terms>No card</p>
    </cw-home-plan-card>
  `,
})
class PlanCards {
  // #region Properties
  /**
   * Property lines
   *
   * @description
   * Feature list of the first card.
   *
   * @type {readonly PlanCardLine[]}
   * @readonly
   */
  protected readonly lines: readonly PlanCardLine[] = [
    { id: 'seats', label: 'Unlimited members' },
    { id: 'storage', label: '100 GB of storage' },
  ];
  // #endregion
}

/**
 * Function cards
 *
 * @description
 * Renders the two cards.
 *
 * @returns {Promise<HTMLElement[]>} The `article` of each card.
 */
async function cards(): Promise<HTMLElement[]> {
  const fixture: ComponentFixture<PlanCards> = TestBed.createComponent(PlanCards);
  await fixture.whenStable();
  return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('article'));
}

/**
 * Function text
 *
 * @description
 * Text of an element with its white space collapsed.
 *
 * @param {Element | null} element - The element.
 * @returns {string} The collapsed text.
 */
function text(element: Element | null): string {
  return element?.textContent.replace(/\s+/gu, ' ').trim() ?? '';
}

describe('HomePlanCard', () => {
  it('is an article labelled by the plan name', async () => {
    const [team, free]: HTMLElement[] = await cards();

    expect(team.getAttribute('aria-labelledby')).toBe('home-pricing-plan-team');
    expect(text(team.querySelector('h3#home-pricing-plan-team'))).toBe('Team');
    expect(text(free.querySelector('h3#home-pricing-plan-free'))).toBe('Free');
  });

  it('reads the price, the terms, the action, then the list', async () => {
    const [team]: HTMLElement[] = await cards();

    expect(Array.from(team.querySelectorAll('h3, p, a, li'), text)).toEqual([
      'Team',
      'For growing teams.',
      '€5 per member',
      '12 members',
      'Upgrade',
      'Everything in Free, plus:',
      'Unlimited members',
      '100 GB of storage',
    ]);
  });

  it('leaves out the unit and the plan it builds on when there is none', async () => {
    const [, free]: HTMLElement[] = await cards();

    expect(Array.from(free.querySelectorAll('h3, p'), text)).toEqual([
      'Free',
      'For small teams.',
      '€0',
      'No card',
    ]);
    expect(free.querySelectorAll('li')).toHaveLength(0);
  });

  it('rings only the highlighted card, without a shadow', async () => {
    const [team, free]: HTMLElement[] = await cards();

    expect(team.className).toContain('ring-primary');
    expect(team.className).not.toContain('shadow');
    expect(free.className).not.toContain('ring-primary');
    expect(free.className).toContain('bg-tile');
  });
});
