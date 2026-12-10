import { LOCALE_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PageMetadata } from '@core/seo';
import { describe, expect, it } from 'vitest';

import { SiteShell } from './site-shell.component';

describe('SiteShell', () => {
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
    ['en-US', '/', '/#main'],
    ['en-US', '/help', '/help#main'],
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
