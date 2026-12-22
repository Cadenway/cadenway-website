import { LOCALE_ID } from '@angular/core';
import {
  type ComponentFixture,
  DeferBlockBehavior,
  type DeferBlockFixture,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';

import { HomeTemplates } from './templates.component';

/**
 * Function renderTemplates
 *
 * @description
 * Renders the section with every `@defer` block complete, as the prerendered page shows it.
 *
 * @param {string} localeId - Locale id of the build.
 * @returns {Promise<HTMLElement>} The section's host element.
 */
async function renderTemplates(localeId: string = 'en-US'): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    deferBlockBehavior: DeferBlockBehavior.Manual,
    providers: [{ provide: LOCALE_ID, useValue: localeId }],
  });
  const fixture: ComponentFixture<HomeTemplates> = TestBed.createComponent(HomeTemplates);
  const blocks: DeferBlockFixture[] = await fixture.getDeferBlocks();
  for (const block of blocks) await block.render(DeferBlockState.Complete);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('HomeTemplates', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('is the templates section, labelled by its heading, with one card per template', async () => {
    const host: HTMLElement = await renderTemplates();
    const heading: HTMLElement | null = host.querySelector('h2');

    expect(heading?.textContent.trim()).toBe('Start from a template, not a blank page.');
    expect(host.querySelector('section#templates')?.getAttribute('aria-labelledby')).toBe(
      heading?.id,
    );
    expect(
      Array.from(host.querySelectorAll('h3'), (title: Element) => title.textContent.trim()),
    ).toEqual(['Software development', 'Marketing', 'Agency and clients']);
  });

  it.each([
    ['en-US', 'http://app.cadenway.localhost/en/signup'],
    ['fr', 'http://app.cadenway.localhost/fr/signup'],
  ])('leads every card to the sign-up screen in %s, under a name of its own', async (id, href) => {
    const host: HTMLElement = await renderTemplates(id);
    const links: HTMLAnchorElement[] = Array.from(host.querySelectorAll('a'));

    expect(links.map((link: HTMLAnchorElement) => link.getAttribute('href'))).toEqual([
      href,
      href,
      href,
    ]);
    expect(links.map((link: HTMLAnchorElement) => link.getAttribute('aria-label'))).toEqual([
      'Start from this template: Software development',
      'Start from this template: Marketing',
      'Start from this template: Agency and clients',
    ]);
    expect(links[0]?.textContent.trim()).toBe('Start from this template');
  });

  it('draws the launch plan in the middle card and a board in the others', async () => {
    const host: HTMLElement = await renderTemplates();
    const drawings: HTMLElement[] = Array.from(host.querySelectorAll('cw-home-drawing'));

    expect(drawings.map((drawing: HTMLElement) => drawing.getAttribute('aria-hidden'))).toEqual([
      'true',
      'true',
      'true',
    ]);
    expect(drawings[0]?.textContent).toContain('Export a report as a PDF');
    expect(drawings[1]?.textContent).toContain('Legal review');
    expect(drawings[2]?.textContent).toContain('Kick off the Studio Pixel project');
  });
});
