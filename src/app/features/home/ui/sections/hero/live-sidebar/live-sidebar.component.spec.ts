import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { HomeLiveSidebar } from './live-sidebar.component';

describe('HomeLiveSidebar', () => {
  it('lists the workspace, shortcuts and spaces, hidden from assistive technologies', async () => {
    const fixture: ComponentFixture<HomeLiveSidebar> = TestBed.createComponent(HomeLiveSidebar);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(host.getAttribute('aria-hidden')).toBe('true');
    expect(host.textContent).toContain('Atelier Nord');
    expect(host.textContent).toContain('My tasks');
    expect(host.textContent).toContain('Spaces');
    const current: HTMLElement | null = host.querySelector('.bg-selected');
    expect(current?.textContent.trim()).toBe('Sprint 14');
  });
});
