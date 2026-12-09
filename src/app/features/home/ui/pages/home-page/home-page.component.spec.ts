import { LOCALE_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';

import { HomePage } from './home-page.component';

describe('HomePage', () => {
  it.each([
    ['en-US', 'http://app.cadenway.localhost/en/login'],
    ['fr', 'http://app.cadenway.localhost/fr/login'],
  ])(
    'builds the sign-in call to action as <app origin>/<locale>/login in %s',
    async (localeId, href) => {
      TestBed.configureTestingModule({
        providers: [provideRouter([]), { provide: LOCALE_ID, useValue: localeId }],
      });
      const fixture: ComponentFixture<HomePage> = TestBed.createComponent(HomePage);
      await fixture.whenStable();

      const cta: Element | null = (fixture.nativeElement as HTMLElement).querySelector(
        'main a[href*="/login"]',
      );
      expect(cta?.getAttribute('href')).toBe(href);
    },
  );
});
