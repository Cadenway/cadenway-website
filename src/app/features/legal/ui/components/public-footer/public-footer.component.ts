import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Component PublicFooter
 *
 * @description
 * Footer of the public site: links to the privacy policy at `/privacy`, the terms of use at
 * `/terms` and the help page at `/help`, the paths the web application links to as well. Its text
 * follows the language of the build.
 */
@Component({
  selector: 'cw-public-footer',
  imports: [RouterLink],
  templateUrl: './public-footer.component.html',
})
export class PublicFooter {}
