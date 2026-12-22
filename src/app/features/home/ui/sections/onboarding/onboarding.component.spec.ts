import {
  type ComponentFixture,
  DeferBlockBehavior,
  type DeferBlockFixture,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';

import { HomeOnboarding } from './onboarding.component';

/**
 * Function renderOnboarding
 *
 * @description
 * Renders the section with every `@defer` block complete, as the prerendered page shows it.
 *
 * @returns {Promise<HTMLElement>} The section's host element.
 */
async function renderOnboarding(): Promise<HTMLElement> {
  TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual });
  const fixture: ComponentFixture<HomeOnboarding> = TestBed.createComponent(HomeOnboarding);
  const blocks: DeferBlockFixture[] = await fixture.getDeferBlocks();
  for (const block of blocks) await block.render(DeferBlockState.Complete);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('HomeOnboarding', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('is the onboarding section, labelled by its heading', async () => {
    const host: HTMLElement = await renderOnboarding();
    const heading: HTMLElement | null = host.querySelector('h2');

    expect(heading?.textContent.trim()).toBe('New teammates know where to start.');
    expect(host.querySelector('section#onboarding')?.getAttribute('aria-labelledby')).toBe(
      heading?.id,
    );
    expect(
      Array.from(host.querySelectorAll('h3'), (title: Element) => title.textContent.trim()),
    ).toEqual(['You build the journey', 'Everyone goes at their own pace']);
  });

  it('hides both pictures from assistive technologies and says what they show', async () => {
    const host: HTMLElement = await renderOnboarding();
    const figures: HTMLElement[] = Array.from(host.querySelectorAll('figure'));

    expect(figures).toHaveLength(2);
    for (const figure of figures) {
      const picture: Element | null = figure.querySelector('ul')?.closest('[inert]') ?? null;
      expect(picture?.getAttribute('aria-hidden')).toBe('true');
    }
    expect(figures[0]?.querySelector('figcaption')?.textContent).toContain(
      'a journey of four steps',
    );
    expect(figures[1]?.querySelector('figcaption')?.textContent).toContain(
      'three steps out of four are checked',
    );
  });

  it('gives the new teammate the steps of the journey, all checked but the last', async () => {
    const host: HTMLElement = await renderOnboarding();
    const [journey, progress]: string[][] = Array.from(
      host.querySelectorAll('figure'),
      (figure: Element) =>
        Array.from(figure.querySelectorAll('li'), (step: Element) => step.textContent.trim()),
    );

    expect(journey).toHaveLength(4);
    expect(progress).toEqual(journey);
    expect(
      Array.from(
        host.querySelectorAll('figure:last-of-type li'),
        (step: Element) => step.querySelector('ng-icon') !== null,
      ),
    ).toEqual([true, true, true, false]);
  });
});
