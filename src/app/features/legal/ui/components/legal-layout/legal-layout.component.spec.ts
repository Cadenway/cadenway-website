import { Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it } from 'vitest';

import { LegalLayout } from './legal-layout.component';
import type { LegalSection } from './legal-layout.constants';

/**
 * Component LegalLayoutHost
 *
 * @description
 * Hosts the layout on the terms page with a projected paragraph, as a page does.
 */
@Component({
  imports: [LegalLayout],
  template: '<cw-legal-layout [current]="current"><p id="page-content">Body</p></cw-legal-layout>',
})
class LegalLayoutHost {
  // #region Properties
  /**
   * Property current
   *
   * @description
   * The page the host stands for.
   *
   * @type {LegalSection}
   */
  public current: LegalSection = 'terms';
  // #endregion
}

/**
 * Function layoutOn
 *
 * @description
 * Renders the layout for a page and waits for it to settle.
 *
 * @param {LegalSection} current - The page shown.
 * @returns {Promise<HTMLElement>} The host element.
 */
async function layoutOn(current: LegalSection): Promise<HTMLElement> {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture: ComponentFixture<LegalLayoutHost> = TestBed.createComponent(LegalLayoutHost);
  fixture.componentInstance.current = current;
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('LegalLayout', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('links the three pages in the mockup order and marks the current one', async () => {
    const host: HTMLElement = await layoutOn('terms');
    const links: HTMLAnchorElement[] = Array.from(
      host.querySelectorAll<HTMLAnchorElement>('nav[aria-label="Legal and help"] a'),
    );

    expect(links.map((link: HTMLAnchorElement) => link.textContent.trim())).toEqual([
      'Privacy',
      'Terms of use',
      'Help',
    ]);
    expect(links.map((link: HTMLAnchorElement) => link.getAttribute('href'))).toEqual([
      '/privacy',
      '/terms',
      '/help',
    ]);
    expect(links.map((link: HTMLAnchorElement) => link.getAttribute('aria-current'))).toEqual([
      null,
      'page',
      null,
    ]);
  });

  it('shows the page beside the links, with the hosting note and no heading of its own', async () => {
    const host: HTMLElement = await layoutOn('help');

    expect(host.querySelector('#page-content')?.textContent).toBe('Body');
    expect(host.textContent).toContain('Hosted in France');
    expect(host.querySelector('h1, h2')).toBeNull();
  });
});
