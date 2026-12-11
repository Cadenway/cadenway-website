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
 * Both hold no behavior and never hydrate (`@defer (hydrate never)`): the accordion is made of
 * native disclosures that the browser opens and closes. Both are prerendered in full, every answer
 * included.
 */
@Component({
  selector: 'cw-home-faq',
  imports: [HomeFaqAccordion, RouterLink],
  templateUrl: './faq.component.html',
})
export class HomeFaq {}
