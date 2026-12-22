import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import {
  DeferBlockState,
  TestBed,
  type ComponentFixture,
  type DeferBlockFixture,
} from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';

import { HomeDownload } from './download.component';

/**
 * Function downloadSection
 *
 * @description
 * Renders the section as the prerender does, its deferred blocks complete.
 *
 * @returns {Promise<HTMLElement>} The section's host element.
 */
async function downloadSection(): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [
      { provide: PLATFORM_ID, useValue: 'server' },
      provideHttpClient(),
      provideHttpClientTesting(),
    ],
  });
  const fixture: ComponentFixture<HomeDownload> = TestBed.createComponent(HomeDownload);
  const blocks: DeferBlockFixture[] = await fixture.getDeferBlocks();
  for (const block of blocks) await block.render(DeferBlockState.Complete);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('HomeDownload', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('is the download anchor, labelled by its one heading, with its static intro', async () => {
    const host: HTMLElement = await downloadSection();
    const section: HTMLElement | null = host.querySelector('section');
    const headings: HTMLElement[] = Array.from(host.querySelectorAll('h2'));

    expect(section?.id).toBe('download');
    expect(headings).toHaveLength(1);
    expect(section?.getAttribute('aria-labelledby')).toBe(headings[0]?.id);
    expect(headings[0]?.textContent.trim()).toBe('Cadenway on your computer.');
    expect(host.querySelector('p')?.textContent.trim().replace(/\s+/gu, ' ')).toBe(
      'Your workspace in its own window, with the same account as on the web.',
    );
  });

  it('lists what the desktop application adds, each with a drawing kept out of the reading order', async () => {
    const host: HTMLElement = await downloadSection();
    const list: HTMLElement | null = host.querySelector('[role="list"]');
    const items: HTMLElement[] = Array.from(list?.querySelectorAll('[role="listitem"]') ?? []);

    expect(list?.getAttribute('aria-label')).toBe('What the desktop app adds');
    expect(items.map((item) => item.querySelector('h3')?.textContent.trim())).toEqual([
      'System notifications',
      'Unread badge',
      'Global shortcut',
    ]);
    expect(
      items.map((item) => {
        const drawing: HTMLElement | null = item.querySelector('[data-drawing]');
        return drawing?.getAttribute('aria-hidden') === 'true' && drawing.hasAttribute('inert');
      }),
    ).toEqual([true, true, true]);
    expect(items[0]?.querySelector('[data-drawing]')?.textContent).toContain(
      'Inès Robert mentioned you',
    );
    expect(
      Array.from(items[2]?.querySelectorAll('kbd') ?? [], (key) => key.textContent.trim()),
    ).toEqual(['Ctrl', 'Shift', 'Space']);
  });

  it('holds the systems with a button per installer', async () => {
    const host: HTMLElement = await downloadSection();

    expect(host.querySelectorAll('cw-home-download-links [data-system]')).toHaveLength(3);
    expect(host.querySelectorAll('cw-home-download-links a[data-installer]')).toHaveLength(7);
  });
});
