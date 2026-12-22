import { Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import { HomeCardGrid } from './card-grid.component';

/**
 * Component Host
 *
 * @description
 * A row of cards, as the sections lay it out.
 */
@Component({
  imports: [HomeCardGrid],
  template: `<cw-home-card-grid role="list">
    <div role="listitem"></div>
    <div role="listitem"><a href="/signup">Start</a></div>
  </cw-home-card-grid>`,
})
class Host {}

describe('HomeCardGrid', () => {
  let resize: (() => void) | undefined;

  beforeEach(() => {
    resize = undefined;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        // #region Properties
        /**
         * Property disconnect
         *
         * @description
         * Stops the observer.
         *
         * @type {ReturnType<typeof vi.fn>}
         * @readonly
         */
        public readonly disconnect: ReturnType<typeof vi.fn> = vi.fn();

        /**
         * Property observe
         *
         * @description
         * Starts the observer.
         *
         * @type {ReturnType<typeof vi.fn>}
         * @readonly
         */
        public readonly observe: ReturnType<typeof vi.fn> = vi.fn();
        // #endregion

        // #region Constructor
        /**
         * Constructor
         *
         * @description
         * Keeps the callback for the test.
         *
         * @constructor
         *
         * @param {() => void} callback - Callback of the component.
         */
        public constructor(callback: () => void) {
          resize = callback;
        }
        // #endregion
      },
    );
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.unstubAllGlobals();
  });

  it('takes the keyboard focus only while its cards scroll sideways', async () => {
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    await fixture.whenStable();
    const row: HTMLElement = (fixture.nativeElement as HTMLElement)
      .firstElementChild as HTMLElement;
    let cards: number = 900;
    vi.spyOn(row, 'clientWidth', 'get').mockReturnValue(390);
    vi.spyOn(row, 'scrollWidth', 'get').mockImplementation(() => cards);
    expect(row.hasAttribute('tabindex')).toBe(false);

    resize?.();
    await fixture.whenStable();
    expect(row.getAttribute('tabindex')).toBe('0');

    cards = 390;
    resize?.();
    await fixture.whenStable();
    expect(row.hasAttribute('tabindex')).toBe(false);
  });

  it('brings the whole card of a focused link into view while the row scrolls', async () => {
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    await fixture.whenStable();
    const row: HTMLElement = (fixture.nativeElement as HTMLElement)
      .firstElementChild as HTMLElement;
    const card: Element = row.children[1];
    const scrollIntoView: Mock<Element['scrollIntoView']> = vi.fn<Element['scrollIntoView']>();
    card.scrollIntoView = scrollIntoView;
    const focus: () => void = (): void => {
      card.firstElementChild?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    };

    focus();
    expect(scrollIntoView).not.toHaveBeenCalled();

    vi.spyOn(row, 'clientWidth', 'get').mockReturnValue(390);
    vi.spyOn(row, 'scrollWidth', 'get').mockReturnValue(900);
    resize?.();
    focus();
    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ block: 'nearest', inline: 'start' });
  });
});
