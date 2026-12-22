import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';

import { HomePage } from './home-page.component';

describe('HomePage', () => {
  it('lists its sections in page order and describes the page with its title and lede', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture: ComponentFixture<HomePage> = TestBed.createComponent(HomePage);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).firstElementChild?.tagName).toBe('CW-HOME-HERO');
    expect(
      Array.from(
        (fixture.nativeElement as HTMLElement).children,
        (child: Element) => child.tagName,
      ),
    ).toEqual([
      'CW-HOME-HERO',
      'CW-HOME-VIEWS',
      'CW-HOME-TASK',
      'CW-HOME-PLATFORM',
      'CW-HOME-ONBOARDING',
      'CW-HOME-DOWNLOAD',
      'CW-HOME-IMPORT',
      'CW-HOME-TEMPLATES',
      'CW-HOME-TRUST',
      'CW-HOME-PRICING',
      'CW-HOME-FAQ',
      'CW-HOME-NEWS',
      'CW-HOME-CLOSING',
    ]);
    expect(TestBed.inject(Title).getTitle()).toBe('Cadenway, project management for teams');
    expect(TestBed.inject(Meta).getTag('name="description"')?.content).toBe(
      'Cadenway brings your team’s tasks, sprints, docs and goals together. When a status changes, the whole team sees it at once. For macOS, Windows, Linux and the web.',
    );
  });
});
