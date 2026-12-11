import { Component } from '@angular/core';

import { HomePlatformIndex } from './platform-index/platform-index.component';

/**
 * Component HomePlatform
 *
 * @description
 * The platform section of the home page (`#platform`, labelled by its `h2`): the intro and the
 * index of six rows (documents, goals, inbox, automations, dashboards, GitHub and GitLab), each a
 * text beside a decorative snippet of the product.
 *
 * The section holds no behavior: its content sits in a `@defer (hydrate never)` block, so the
 * prerendered HTML is the whole section and the index's code never loads in the browser. The rows
 * rise with `site-reveal` where scroll-driven animations play.
 */
@Component({
  selector: 'cw-home-platform',
  imports: [HomePlatformIndex],
  templateUrl: './platform.component.html',
})
export class HomePlatform {}
