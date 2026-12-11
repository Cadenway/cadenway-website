import { DeferBlockState, TestBed, type ComponentFixture } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { HomeKeyboard } from './keyboard.component';

describe('HomeKeyboard', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    const fixture: ComponentFixture<HomeKeyboard> = TestBed.createComponent(HomeKeyboard);
    for (const block of await fixture.getDeferBlocks()) {
      await block.render(DeferBlockState.Complete);
    }
    await fixture.whenStable();
    host = fixture.nativeElement as HTMLElement;
  });

  it('renders the section anchor and its heading', () => {
    const section: HTMLElement | null = host.querySelector('section#keyboard');
    const heading: HTMLElement | null = host.querySelector('h2');
    expect(section?.getAttribute('aria-labelledby')).toBe(heading?.id);
    expect(heading?.textContent.trim()).toBe('Ctrl K, three letters, Enter.');
    expect(host.querySelectorAll('h2')).toHaveLength(1);
  });

  it('lists the shortcuts with their key caps', () => {
    const rows: [string, string[]][] = Array.from(host.querySelectorAll('li')).map(
      (row: HTMLLIElement) => [
        row.querySelector('span')?.textContent.trim() ?? '',
        Array.from(row.querySelectorAll('kbd kbd')).map((key) => key.textContent.trim()),
      ],
    );
    expect(rows).toEqual([
      ['Command palette and search', ['Ctrl', 'K']],
      ['Create a task', ['N']],
      ['Insert a block in a document', ['/']],
      ['Context menu of a row', ['Shift', 'F10']],
      ['Move through the Sheet', ['↑', '↓']],
      ['Show all shortcuts', ['?']],
    ]);
  });

  it('shows the palette as a picture kept from assistive technologies and the keyboard', () => {
    const palette: HTMLElement | null = host.querySelector('[aria-hidden="true"][inert]');
    expect(palette).not.toBeNull();
    expect(palette?.textContent).toContain('spr');
    expect(palette?.textContent).toContain('Sprint 14');
    expect(palette?.textContent).toContain('Create a task in Sprint 14');
    expect(
      Array.from(palette?.querySelectorAll('kbd') ?? []).map((key) => key.textContent.trim()),
    ).toContain('Esc');
    expect(palette?.textContent).toContain('Enter');
  });

  it('blinks the caret only where motion is allowed', () => {
    expect(host.querySelector('.motion-safe\\:animate-caret-blink')).not.toBeNull();
    expect(host.querySelector('.animate-caret-blink')).toBeNull();
  });
});
