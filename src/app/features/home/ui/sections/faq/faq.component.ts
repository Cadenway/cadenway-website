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
 * hydrates (`@defer (hydrate never)`); the accordion hydrates on interaction
 * (`@defer (hydrate on interaction)`), so the first click or key press on a question wakes it and is
 * replayed once its code has run.
 */
@Component({
  selector: 'cw-home-faq',
  imports: [HomeFaqAccordion, RouterLink],
  templateUrl: './faq.component.html',
})
export class HomeFaq {}
