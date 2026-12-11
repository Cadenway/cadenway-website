import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { LAZY_BRICK_STYLES_HREF } from '../../constants/lazy-brick-styles/lazy-brick-styles.constants';
import { LazyBrickStyles } from './lazy-brick-styles.service';

/**
 * Function links
 *
 * @description
 * The lazy bricks' stylesheet links in the document head.
 *
 * @returns {HTMLLinkElement[]} The links, in document order.
 */
function links(): HTMLLinkElement[] {
  return [
    ...document.head.querySelectorAll<HTMLLinkElement>(`link[href="${LAZY_BRICK_STYLES_HREF}"]`),
  ];
}

describe('LazyBrickStyles', () => {
  afterEach(() => {
    for (const link of links()) link.remove();
  });

  it('adds the stylesheet once and resolves every caller when it has loaded', async () => {
    const styles: LazyBrickStyles = TestBed.inject(LazyBrickStyles);

    const first: Promise<boolean> = styles.load();
    const second: Promise<boolean> = styles.load();
    expect(links()).toHaveLength(1);
    expect(links()[0]?.rel).toBe('stylesheet');
    links()[0]?.dispatchEvent(new Event('load'));

    await expect(first).resolves.toBe(true);
    await expect(second).resolves.toBe(true);
    await expect(styles.load()).resolves.toBe(true);
    expect(links()).toHaveLength(1);
  });

  it('drops a sheet that failed so the next call tries again', async () => {
    const styles: LazyBrickStyles = TestBed.inject(LazyBrickStyles);

    const failed: Promise<boolean> = styles.load();
    links()[0]?.dispatchEvent(new Event('error'));

    await expect(failed).resolves.toBe(false);
    expect(links()).toHaveLength(0);
    const retry: Promise<boolean> = styles.load();
    expect(links()).toHaveLength(1);
    links()[0]?.dispatchEvent(new Event('load'));
    await expect(retry).resolves.toBe(true);
  });

  it('adds nothing during prerender', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });

    await expect(TestBed.inject(LazyBrickStyles).load()).resolves.toBe(true);
    expect(links()).toHaveLength(0);
  });
});
