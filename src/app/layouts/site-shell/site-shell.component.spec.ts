import { Component, LOCALE_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { PageMetadata } from '@core/seo';
import { describe, expect, it } from 'vitest';

import { SiteShell } from './site-shell.component';

/**
 * Component TestPage
 *
 * @description
 * Routed page standing in for a public page.
 */
@Component({ template: '<h1>Page</h1>' })
class TestPage {}

describe('SiteShell', () => {
  it('focuses main after a link leads to another page, not after a fragment', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'help', component: TestPage },
          { path: 'privacy', component: TestPage },
        ]),
      ],
    });
    const fixture: ComponentFixture<SiteShell> = TestBed.createComponent(SiteShell);
    const router: Router = TestBed.inject(Router);
    await router.navigateByUrl('/help');
    await fixture.whenStable();
    const main: HTMLElement | null = (fixture.nativeElement as HTMLElement).querySelector('main');
    document.body.append(fixture.nativeElement as HTMLElement);
    expect(document.activeElement).not.toBe(main);

    await router.navigateByUrl('/help#faq');
    await fixture.whenStable();
    expect(document.activeElement).not.toBe(main);

    await router.navigateByUrl('/privacy');
    await fixture.whenStable();
    expect(document.activeElement).toBe(main);
    (fixture.nativeElement as HTMLElement).remove();
  });

  it('frames the page with one banner, one main landmark and one content information', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture: ComponentFixture<SiteShell> = TestBed.createComponent(SiteShell);
    await fixture.whenStable();

    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    expect(host.querySelectorAll('header')).toHaveLength(1);
    expect(host.querySelectorAll('main#main[tabindex="-1"]')).toHaveLength(1);
    expect(host.querySelectorAll('footer')).toHaveLength(1);
    expect(host.firstElementChild?.textContent.trim()).toBe('Skip to content');
  });

  it.each([
    ['en-US', '/', '/en/#main'],
    ['en-US', '/help', '/en/help#main'],
    ['fr', '/', '/fr/#main'],
    ['fr', '/privacy', '/fr/privacy#main'],
  ])('in %s on %s skips to %s', async (localeId, path, href) => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: LOCALE_ID, useValue: localeId }],
    });
    TestBed.inject(PageMetadata).apply('Title', 'Description', path);
    const fixture: ComponentFixture<SiteShell> = TestBed.createComponent(SiteShell);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).firstElementChild?.getAttribute('href')).toBe(
      href,
    );
  });
});
