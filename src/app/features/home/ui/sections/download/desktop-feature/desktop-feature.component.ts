import { Component } from '@angular/core';

/**
 * Component HomeDesktopFeature
 *
 * @description
 * A filled card that shows one thing the desktop application adds: a small drawing in the middle of
 * its upper part, then the text under it, all centered. The cards of a row share their height.
 *
 * The drawing goes in the `drawing` slot. It is decoration, hidden from assistive technologies, and
 * keeps the design sizes under the visitor's text settings (`[data-drawing]` in `styles.css`). The
 * default slot takes the `h3` and one sentence.
 */
@Component({
  selector: 'cw-home-desktop-feature',
  host: {
    class:
      'flex h-full flex-col items-center gap-1.5 rounded-[18px] bg-tile px-5 pb-6 text-center text-foreground min-[760px]:px-6 min-[760px]:pb-7 [&>h3]:text-[17px] [&>h3]:leading-[1.5] [&>h3]:font-semibold [&>h3]:tracking-[-0.018em] [&>p]:max-w-[36ch] [&>p]:text-[14.5px] [&>p]:leading-[1.55] [&>p]:text-balance [&>p]:text-foreground/72',
  },
  templateUrl: './desktop-feature.component.html',
})
export class HomeDesktopFeature {}
