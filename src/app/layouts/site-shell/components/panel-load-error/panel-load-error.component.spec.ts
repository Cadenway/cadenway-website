import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { PanelLoadError } from './panel-load-error.component';

describe('PanelLoadError', () => {
  it('alerts with its message, a reload button and an optional link', async () => {
    const fixture: ComponentFixture<PanelLoadError> = TestBed.createComponent(PanelLoadError);
    fixture.componentRef.setInput('message', 'The settings could not load.');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('[role="alert"]')?.textContent).toContain(
      'The settings could not load.',
    );
    expect(host.querySelector('button')?.textContent.trim()).toBe('Reload the page');
    expect(host.querySelector('a')).toBeNull();

    fixture.componentRef.setInput('href', '/en/privacy#privacy-cookies');
    fixture.componentRef.setInput('linkLabel', 'Read the privacy policy');
    await fixture.whenStable();
    const link: HTMLAnchorElement | null = host.querySelector('a');
    expect(link?.getAttribute('href')).toBe('/en/privacy#privacy-cookies');
    expect(link?.textContent.trim()).toBe('Read the privacy policy');
  });
});
