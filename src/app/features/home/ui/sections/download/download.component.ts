import { Component } from '@angular/core';

import { HomeDownloadLinks } from './download-links/download-links.component';

/**
 * Component HomeDownload
 *
 * @description
 * The Download section of the home page (`#download`, labelled by its `h2`), from the
 * "téléchargement" screen of `Bureau.dc.html`: the heading and intro, static
 * (`@defer (hydrate never)`), then the macOS, Windows and Linux cards and the version line
 * (`HomeDownloadLinks`), prerendered with links to the latest release on GitHub and hydrated once
 * in view, when they read the update feed of the environment. When the router renders the page in
 * the browser instead, the block has nothing to hydrate: its `on viewport` trigger, the section
 * itself, creates the cards once the section is in view, never on idle. The indexable text never
 * depends on the feed: only the button addresses and the version line change.
 */
@Component({
  selector: 'cw-home-download',
  imports: [HomeDownloadLinks],
  templateUrl: './download.component.html',
})
export class HomeDownload {}
