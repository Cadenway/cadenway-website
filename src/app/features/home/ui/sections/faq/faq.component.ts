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
 * hydrates (`@defer (hydrate never)`); the accordion hydrates when the browser is idle
 * (`@defer (hydrate on idle)`), usually before the visitor scrolls to it, and then closes the
 * answers below the viewport. A click on a question before that wakes the block and is replayed
 * once its code has run.
 */
@Component({
  selector: 'cw-home-faq',
  imports: [HomeFaqAccordion, RouterLink],
  templateUrl: './faq.component.html',
})
export class HomeFaq {}
