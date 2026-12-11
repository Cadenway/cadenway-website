import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  LAZY_BRICK_STYLES_HREF,
  LAZY_BRICK_STYLES_SENTINEL,
  LAZY_BRICK_STYLES_TIMEOUT,
  LAZY_BRICK_STYLES_VERSION,
} from '../../constants/lazy-brick-styles/lazy-brick-styles.constants';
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
    ...document.head.querySelectorAll<HTMLLinkElement>(`link[href^="${LAZY_BRICK_STYLES_HREF}"]`),
  ];
}

/**
 * Function declareVersion
 *
 * @description
 * Declares a version on `:root`, as a loaded lazy bricks' stylesheet does.
 *
 * @param {string} version - The declared version.
 */
function declareVersion(version: string): void {
  document.documentElement.style.setProperty(LAZY_BRICK_STYLES_SENTINEL, version);
}

describe('LazyBrickStyles', () => {
  beforeEach(() => {
    declareVersion(String(LAZY_BRICK_STYLES_VERSION));
  });

  afterEach(() => {
    vi.useRealTimers();
    for (const link of links()) link.remove();
    TestBed.resetTestingModule();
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

  it('gives up after the bound, then requests a fresh sheet on the next call and ignores the stalled one', async () => {
    vi.useFakeTimers();
    const styles: LazyBrickStyles = TestBed.inject(LazyBrickStyles);

    const stalled: Promise<boolean> = styles.load();
    const first: HTMLLinkElement = links()[0];
    expect(first.getAttribute('href')).toBe(LAZY_BRICK_STYLES_HREF);
    vi.advanceTimersByTime(LAZY_BRICK_STYLES_TIMEOUT - 1);
    const shared: Promise<boolean> = styles.load();
    vi.advanceTimersByTime(1);
    await expect(stalled).resolves.toBe(false);
    await expect(shared).resolves.toBe(false);

    const retry: Promise<boolean> = styles.load();
    expect(links()).toHaveLength(1);
    expect(links()[0]?.getAttribute('href')).toBe(`${LAZY_BRICK_STYLES_HREF}?retry=1`);
    expect(first.isConnected).toBe(false);
    first.dispatchEvent(new Event('load'));
    first.dispatchEvent(new Event('error'));
    expect(links()).toHaveLength(1);
    vi.advanceTimersByTime(LAZY_BRICK_STYLES_TIMEOUT);
    await expect(retry).resolves.toBe(false);

    const again: Promise<boolean> = styles.load();
    expect(links().map((link: HTMLLinkElement) => link.getAttribute('href'))).toEqual([
      `${LAZY_BRICK_STYLES_HREF}?retry=2`,
    ]);
    links()[0]?.dispatchEvent(new Event('load'));
    await expect(again).resolves.toBe(true);
    await expect(styles.load()).resolves.toBe(true);
  });

  it('answers at once once a sheet that arrived after the bound has loaded', async () => {
    vi.useFakeTimers();
    const styles: LazyBrickStyles = TestBed.inject(LazyBrickStyles);

    const stalled: Promise<boolean> = styles.load();
    vi.advanceTimersByTime(LAZY_BRICK_STYLES_TIMEOUT);
    await expect(stalled).resolves.toBe(false);
    links()[0]?.dispatchEvent(new Event('load'));

    await expect(styles.load()).resolves.toBe(true);
  });

  it('counts a sheet of another version as failed and fetches it again on the next call', async () => {
    const styles: LazyBrickStyles = TestBed.inject(LazyBrickStyles);
    declareVersion(String(LAZY_BRICK_STYLES_VERSION - 1));

    const stale: Promise<boolean> = styles.load();
    links()[0]?.dispatchEvent(new Event('load'));
    await expect(stale).resolves.toBe(false);
    expect(links()).toHaveLength(0);

    declareVersion(String(LAZY_BRICK_STYLES_VERSION));
    const retry: Promise<boolean> = styles.load();
    expect(links()).toHaveLength(1);
    links()[0]?.dispatchEvent(new Event('load'));
    await expect(retry).resolves.toBe(true);
  });

  it('turns ready only once an attempt loads the expected sheet', async () => {
    const styles: LazyBrickStyles = TestBed.inject(LazyBrickStyles);

    const failed: Promise<boolean> = styles.load();
    links()[0]?.dispatchEvent(new Event('error'));
    await expect(failed).resolves.toBe(false);
    expect(styles.ready()).toBe(false);

    const retry: Promise<boolean> = styles.load();
    links()[0]?.dispatchEvent(new Event('load'));
    await expect(retry).resolves.toBe(true);
    expect(styles.ready()).toBe(true);
  });

  it('adds nothing during prerender', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });

    await expect(TestBed.inject(LazyBrickStyles).load()).resolves.toBe(true);
    expect(links()).toHaveLength(0);
  });
});
