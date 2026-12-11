import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { HomeFaqAccordion } from './faq-accordion/faq-accordion.component';

/**
 * Component HomeFaq
 *
 * @description
 * The FAQ section of the home page (`#faq`, labelled by its `h2`): the heading and the invitation
 * to write to the team, which links to the help page where the contact form lives, beside the
 * accordion of questions.
 *
 * The heading and its paragraph hold no behavior and never hydrate (`@defer (hydrate never)`); the
 * accordion hydrates on the first interaction with it (`@defer (hydrate on interaction)`), and a
 * click on a question before then is replayed once its code has loaded. Both are prerendered in
 * full, every answer included.
 */
@Component({
  selector: 'cw-home-faq',
  imports: [HomeFaqAccordion, RouterLink],
  templateUrl: './faq.component.html',
})
export class HomeFaq {}
