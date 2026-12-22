import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { HomeDesktopCall } from './desktop-call.component';

describe('HomeDesktopCall', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it.each([
    ['Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 0, 'Download for Windows'],
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0, 'Download for macOS'],
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5, 'Download the app'],
    ['Mozilla/5.0 (X11; Linux x86_64)', 0, 'Download for Linux'],
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 5, 'Download the app'],
  ])('reads %s with %s touch points as "%s"', async (userAgent, touchPoints, label) => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
    Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, value: touchPoints });
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture: ComponentFixture<HomeDesktopCall> = TestBed.createComponent(HomeDesktopCall);
    await fixture.whenStable();
    Reflect.deleteProperty(navigator, 'maxTouchPoints');
    const link: HTMLAnchorElement | null = (fixture.nativeElement as HTMLElement).querySelector(
      'a',
    );

    expect(link?.textContent.trim()).toBe(label);
    expect(link?.getAttribute('href')).toBe('/#download');
  });
});
