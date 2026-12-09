import { LOCALE_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';

import { HomePage } from './home-page.component';

describe('HomePage', () => {
  it.each([
    ['en-US', 'https://app.cadenway.com/en/login'],
    ['fr', 'https://app.cadenway.com/fr/login'],
  ])('builds the sign-in call to action as <app>/<locale>/login in %s', async (localeId, href) => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: LOCALE_ID, useValue: localeId }],
    });
    const fixture: ComponentFixture<HomePage> = TestBed.createComponent(HomePage);
    await fixture.whenStable();

    const cta: Element | null = (fixture.nativeElement as HTMLElement).querySelector(
      'main a[href^="https://app.cadenway.com"]',
    );
    expect(cta?.getAttribute('href')).toBe(href);
  });
});
