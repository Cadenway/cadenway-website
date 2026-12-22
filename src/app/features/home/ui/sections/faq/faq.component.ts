import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { HomeSectionHeading } from '../../components/section-heading/section-heading.component';
import { HomeFaqAccordion } from './faq-accordion/faq-accordion.component';

/**
 * Component HomeFaq
 *
 * @description
 * The FAQ section of the home page (`#faq`, labelled by its `h2`), in one centred column: the
 * heading, the accordion of questions, then the links to the help page and to its contact form.
 *
 * All of it is prerendered in full, every answer included. The heading and the links hold no
 * behavior and never hydrate (`@defer (hydrate never)`). The accordion sits outside any `@defer`
 * block: its code ships in the home page's chunk and it hydrates with the page, then closes the
 * answers below the viewport. No separate chunk can fail and leave the section without its answers,
 * and a click on a question made before the page's code has run is replayed once it has.
 */
@Component({
  selector: 'cw-home-faq',
  imports: [HomeFaqAccordion, HomeSectionHeading, RouterLink],
  templateUrl: './faq.component.html',
})
export class HomeFaq {}
