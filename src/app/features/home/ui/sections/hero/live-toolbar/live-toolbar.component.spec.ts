import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { HomeLiveToolbar } from './live-toolbar.component';

describe('HomeLiveToolbar', () => {
  it('toggles the paused model with a pressed button named after its action', async () => {
    const fixture: ComponentFixture<HomeLiveToolbar> = TestBed.createComponent(HomeLiveToolbar);
    await fixture.whenStable();
    const button: HTMLButtonElement | null = (
      fixture.nativeElement as HTMLElement
    ).querySelector<HTMLButtonElement>('button[aria-pressed]');

    expect(button?.getAttribute('aria-pressed')).toBe('false');
    expect(button?.textContent.trim()).toBe('Pause');
    expect(button?.closest('[aria-hidden="true"]')).toBeNull();

    button?.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.paused()).toBe(true);
    expect(button?.getAttribute('aria-pressed')).toBe('true');
    expect(button?.textContent.trim()).toBe('Resume the animation');

    button?.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.paused()).toBe(false);
    expect(button?.getAttribute('aria-pressed')).toBe('false');
  });

  it('offers no pause button while motion is reduced, and hides the decorative parts', async () => {
    const fixture: ComponentFixture<HomeLiveToolbar> = TestBed.createComponent(HomeLiveToolbar);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('button')?.className).toContain('motion-reduce:hidden!');
    expect(host.querySelector('button')?.className).toContain('in-data-reduced-motion:hidden!');
    expect(host.querySelectorAll(':scope > [aria-hidden="true"]')).toHaveLength(2);
    expect(host.querySelector('cw-avatar-group')?.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
