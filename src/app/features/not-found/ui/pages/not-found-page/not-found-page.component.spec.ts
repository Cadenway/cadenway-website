import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it } from 'vitest';

import { NotFoundPage } from './not-found-page.component';

/**
 * Function renderPage
 *
 * @description
 * Renders the not-found page with an empty router, as the build does for `/404`.
 *
 * @returns {Promise<HTMLElement>} The page's host element.
 */
async function renderPage(): Promise<HTMLElement> {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture: ComponentFixture<NotFoundPage> = TestBed.createComponent(NotFoundPage);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('NotFoundPage', () => {
  afterEach(() => {
    document.head
      .querySelectorAll('link[rel="canonical"], link[rel="alternate"], meta[name="robots"]')
      .forEach((element) => {
        element.remove();
      });
  });

  it('says the address does not exist under a single heading', async () => {
    const page: HTMLElement = await renderPage();

    expect(page.querySelectorAll('h1')).toHaveLength(1);
    expect(page.querySelector('h1')?.textContent.trim()).toBe('Page not found');
    expect(page.querySelector('p')?.textContent.trim()).toBe(
      'This address does not exist or has moved.',
    );
  });

  it('leads back to the home page first and to the help page second', async () => {
    const page: HTMLElement = await renderPage();
    const links: HTMLAnchorElement[] = Array.from(page.querySelectorAll('a'));

    expect(links.map((link) => [link.getAttribute('href'), link.textContent.trim()])).toEqual([
      ['/', 'Back to home'],
      ['/help', 'Help'],
    ]);
  });

  it('publishes its title and keeps search engines from listing it', async () => {
    await renderPage();

    expect(TestBed.inject(Title).getTitle()).toBe('Page not found — Cadenway');
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex',
    );
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://cadenway.com/en/404',
    );
  });
});
