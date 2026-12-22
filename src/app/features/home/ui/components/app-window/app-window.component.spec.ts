import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { HomeAppWindow } from './app-window.component';

describe('HomeAppWindow', () => {
  it('draws the sidebar of the sample team around its content', async () => {
    const fixture: ComponentFixture<HomeAppWindow> = TestBed.createComponent(HomeAppWindow);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(host.textContent).toContain('Atelier Nord');
    expect(host.textContent).toContain('Sprint 14');
  });

  it.each([
    ['space', true],
    ['dashboard', false],
  ])('shows the sprint as the open list when the window is on a %s: %s', async (current, open) => {
    const fixture: ComponentFixture<HomeAppWindow> = TestBed.createComponent(HomeAppWindow);
    fixture.componentRef.setInput('current', current);
    await fixture.whenStable();
    const entries: Element[] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('[data-current]'),
    );

    expect(entries.length).toBeGreaterThan(0);
    expect(entries.some((entry: Element) => entry.textContent.includes('Sprint 14'))).toBe(open);
  });
});
