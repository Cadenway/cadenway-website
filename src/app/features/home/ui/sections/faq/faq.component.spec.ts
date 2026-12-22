import {
  DeferBlockState,
  TestBed,
  type ComponentFixture,
  type DeferBlockFixture,
} from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it } from 'vitest';

import { HomeFaq } from './faq.component';

/**
 * Function renderedFaq
 *
 * @description
 * Renders the FAQ section with its deferred blocks complete, as the prerendered page shows it.
 *
 * @returns {Promise<HTMLElement>} The section's host element.
 */
async function renderedFaq(): Promise<HTMLElement> {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture: ComponentFixture<HomeFaq> = TestBed.createComponent(HomeFaq);
  const blocks: DeferBlockFixture[] = await fixture.getDeferBlocks();
  for (const block of blocks) await block.render(DeferBlockState.Complete);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('HomeFaq', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('is the faq section, labelled by its heading', async () => {
    const faq: HTMLElement = await renderedFaq();
    const section: HTMLElement | null = faq.querySelector('section');
    const heading: HTMLElement | null = faq.querySelector('h2');

    expect(section?.id).toBe('faq');
    expect(section?.getAttribute('aria-labelledby')).toBe(heading?.id);
    expect(heading?.textContent.trim()).toBe('Frequently asked questions');
    expect(faq.querySelectorAll('h2')).toHaveLength(1);
  });

  it('leads other questions to the help and to its contact form', async () => {
    const faq: HTMLElement = await renderedFaq();
    const links: HTMLAnchorElement[] = Array.from(faq.querySelectorAll('p a'));

    expect(links[0]?.closest('p')?.textContent.trim().replace(/\s+/gu, ' ')).toBe(
      'Another question? Read the help or contact the team.',
    );
    expect(
      links.map((link: HTMLAnchorElement) => [link.textContent.trim(), link.getAttribute('href')]),
    ).toEqual([
      ['Read the help', '/help'],
      ['contact the team', '/help#contact'],
    ]);
  });

  it('holds the accordion of questions', async () => {
    const faq: HTMLElement = await renderedFaq();

    expect(
      faq.querySelectorAll('cw-home-faq-accordion cw-accordion-item h3 > button'),
    ).toHaveLength(10);
  });
});
