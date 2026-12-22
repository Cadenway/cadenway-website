import { Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { HomeDrawing } from './drawing.component';

/**
 * Component Host
 *
 * @description
 * Two drawings, the second with a crop for phones.
 */
@Component({
  imports: [HomeDrawing],
  template: `
    <cw-home-drawing [width]="272" [height]="420"><button>Drawn</button></cw-home-drawing>
    <cw-home-drawing [width]="1600" [height]="956" [narrowWidth]="700" [narrowShift]="-297" />
  `,
})
class Host {}

describe('HomeDrawing', () => {
  it('hides its picture from assistive technologies and from the keyboard, and passes its sizes', async () => {
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    await fixture.whenStable();
    const drawings: NodeListOf<HTMLElement> = (
      fixture.nativeElement as HTMLElement
    ).querySelectorAll<HTMLElement>('cw-home-drawing');
    const plain: HTMLElement = drawings[0];
    const cropped: HTMLElement = drawings[1];

    expect(plain.getAttribute('aria-hidden')).toBe('true');
    expect(plain.hasAttribute('inert')).toBe(true);
    expect(plain.querySelector('button')?.textContent).toBe('Drawn');
    expect(plain.style.getPropertyValue('--drawing-width')).toBe('272px');
    expect(plain.style.getPropertyValue('--drawing-narrow')).toBe('272px');
    expect(cropped.style.getPropertyValue('--drawing-narrow')).toBe('700px');
    expect(cropped.style.getPropertyValue('--drawing-shift')).toBe('-297px');
  });
});
