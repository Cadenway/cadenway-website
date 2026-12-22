import { Component } from '@angular/core';

/**
 * Component HomeSectionHeading
 *
 * @description
 * The centered head of a home section: the section's `h2`, then one short line under it. Both are
 * projected, so each section keeps its own translated heading and its id for `aria-labelledby`;
 * this component only sets their size, measure and rhythm, the same in every section.
 */
@Component({
  selector: 'cw-home-section-heading',
  host: {
    class:
      'site-reveal flex flex-col items-center gap-3.5 text-center min-[760px]:gap-4.5 [&>h2]:max-w-[22ch] [&>h2]:text-[clamp(30px,3.9vw,52px)] [&>h2]:leading-[1.04] [&>h2]:font-semibold [&>h2]:tracking-[-0.042em] [&>h2]:text-balance [&>p]:max-w-[64ch] [&>p]:text-[16px] [&>p]:leading-[1.55] [&>p]:text-balance [&>p]:text-muted-foreground min-[760px]:[&>p]:text-[17px] min-[760px]:[&>p]:leading-[1.65]',
  },
  template: '<ng-content />',
})
export class HomeSectionHeading {}
