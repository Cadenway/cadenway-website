import {
  DeferBlockState,
  TestBed,
  type ComponentFixture,
  type DeferBlockFixture,
} from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';

import { HomePricing } from './pricing.component';

describe('HomePricing', () => {
  it('is the pricing section, labelled by its heading and introduced by the free limit, with the plans then the comparison', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture: ComponentFixture<HomePricing> = TestBed.createComponent(HomePricing);
    const blocks: DeferBlockFixture[] = await fixture.getDeferBlocks();
    for (const block of blocks) await block.render(DeferBlockState.Complete);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const section: HTMLElement | null = host.querySelector('section');

    expect(blocks).toHaveLength(3);
    expect(section?.id).toBe('pricing');
    expect(section?.getAttribute('aria-labelledby')).toBe(host.querySelector('h2')?.id);
    expect(host.querySelectorAll('h2')).toHaveLength(1);
    expect(host.querySelector('h2')?.textContent.trim()).toBe(
      'One price per member, no paid add-ons.',
    );
    expect(
      host.querySelector('cw-home-section-heading p')?.textContent.trim().replace(/\s+/gu, ' '),
    ).toBe(
      'Free for up to 10 members, with no time limit. Beyond that, one price per member, every view included.',
    );
    expect(
      Array.from(
        host.querySelectorAll('cw-home-pricing-plans, cw-home-pricing-comparison'),
        (element: Element) => element.tagName,
      ),
    ).toEqual(['CW-HOME-PRICING-PLANS', 'CW-HOME-PRICING-COMPARISON']);
    expect(
      host.querySelector('cw-home-pricing-plans')?.nextElementSibling?.textContent.trim(),
    ).toBe('Prices exclude tax.');
  });
});
