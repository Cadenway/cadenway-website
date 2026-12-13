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
      'CW-HOME-STATUSES',
      'CW-HOME-KEYBOARD',
      'CW-HOME-PLATFORM',
      'CW-HOME-DOWNLOAD',
      'CW-HOME-IMPORT',
      'CW-HOME-PRICING',
      'CW-HOME-FAQ',
      'CW-HOME-CLOSING',
    ]);
    expect(TestBed.inject(Title).getTitle()).toBe('Cadenway, project management for teams');
    expect(TestBed.inject(Meta).getTag('name="description"')?.content).toBe(
      'Cadenway brings together your team’s tasks, sprints, specs and goals. When someone changes a status, everyone sees it at once, and almost everything can be done from the keyboard.',
    );
  });
});
