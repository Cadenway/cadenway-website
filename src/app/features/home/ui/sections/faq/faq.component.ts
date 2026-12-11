import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { HomeFaqAccordion } from './faq-accordion/faq-accordion.component';

/**
 * Component HomeFaq
 *
 * @description
 * The FAQ section of the home page (`#faq`, labelled by its `h2`): the heading and the invitation
 * to read the help page, beside the accordion of questions.
 *
 * Both are prerendered in full, every answer included. The heading holds no behavior and never
 * hydrates (`@defer (hydrate never)`). The accordion sits outside any `@defer` block: its code
 * ships in the home page's chunk and it hydrates with the page, then closes the answers below the
 * viewport. No separate chunk can fail and leave the section without its answers, and a click on a
 * question made before the page's code has run is replayed once it has.
 */
@Component({
  selector: 'cw-home-faq',
  imports: [HomeFaqAccordion, RouterLink],
  templateUrl: './faq.component.html',
})
export class HomeFaq {}
