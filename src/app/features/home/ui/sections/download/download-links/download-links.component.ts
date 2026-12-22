import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
  type Signal,
  type WritableSignal,
} from '@angular/core';
import { CwBadge } from '@cadenway/ui/components/badge';
import { CwButton, type CwButtonVariant } from '@cadenway/ui/components/button';
import { BrowserEnvironment } from '@core/browser';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorDownloadSimpleBold } from '@ng-icons/phosphor-icons/bold';
import {
  phosphorAppleLogoFill,
  phosphorLinuxLogoFill,
  phosphorWindowsLogoFill,
} from '@ng-icons/phosphor-icons/fill';

import { DesktopReleaseFeed } from '../../../../data-access/desktop-release-feed/desktop-release-feed.service';
import {
  DESKTOP_LATEST_RELEASE_URL,
  DESKTOP_RELEASES_URL,
  type DesktopInstallerKey,
  type DesktopRelease,
} from '../../../../utils/desktop-release/desktop-release.utils';
import {
  UNKNOWN_VISITOR_SYSTEM,
  visitorSystem,
  type VisitorHints,
  type VisitorSystem,
} from '../../../../utils/visitor-system/visitor-system.utils';
import {
  HOME_DOWNLOAD_CARDS,
  type HomeDownloadCard,
  type HomeDownloadFile,
} from '../download.constants';

/**
 * Type HomeDownloadState
 *
 * @description
 * What the links show: the latest release on GitHub (prerendered, and when the feed cannot be
 * read), the same while the feed is read, or the installers of the version the feed offers.
 *
 * @type {'fallback' | 'loading' | 'ready'}
 */
export type HomeDownloadState = 'fallback' | 'loading' | 'ready';

/**
 * Interface HomeDownloadLink
 *
 * @description
 * A download button as rendered.
 */
export interface HomeDownloadLink {
  // #region Properties
  /**
   * Property installer
   *
   * @description
   * The installer it stands for.
   *
   * @type {DesktopInstallerKey}
   * @readonly
   */
  readonly installer: DesktopInstallerKey;

  /**
   * Property label
   *
   * @description
   * Visible text.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property name
   *
   * @description
   * Accessible name: the label, what the file is, and the version or the GitHub page it opens.
   *
   * @type {string}
   * @readonly
   */
  readonly name: string;

  /**
   * Property href
   *
   * @description
   * The installer of the offered version, or the latest release page.
   *
   * @type {string}
   * @readonly
   */
  readonly href: string;

  /**
   * Property variant
   *
   * @description
   * `default` for the installer suggested to the visitor, `outline` for the others.
   *
   * @type {CwButtonVariant}
   * @readonly
   */
  readonly variant: CwButtonVariant;
  // #endregion
}

/**
 * Interface HomeDownloadCardView
 *
 * @description
 * A system card as rendered.
 */
export interface HomeDownloadCardView {
  // #region Properties
  /**
   * Property card
   *
   * @description
   * The card's copy.
   *
   * @type {HomeDownloadCard}
   * @readonly
   */
  readonly card: HomeDownloadCard;

  /**
   * Property current
   *
   * @description
   * Whether it is the visitor's system.
   *
   * @type {boolean}
   * @readonly
   */
  readonly current: boolean;

  /**
   * Property links
   *
   * @description
   * Its download buttons.
   *
   * @type {readonly HomeDownloadLink[]}
   * @readonly
   */
  readonly links: readonly HomeDownloadLink[];
  // #endregion
}

/**
 * Interface UserAgentClientHints
 *
 * @description
 * The part of `navigator.userAgentData` (User-Agent Client Hints, Chromium only) the section reads.
 */
interface UserAgentClientHints {
  // #region Properties
  /**
   * Property platform
   *
   * @description
   * The operating system, such as `macOS`.
   *
   * @type {string}
   * @readonly
   */
  readonly platform: string;
  // #endregion

  // #region Methods
  /**
   * Method getHighEntropyValues
   *
   * @description
   * Asks the browser for more hints, such as the processor `architecture`.
   *
   * @param {string[]} hints - Names of the hints.
   * @returns {Promise<{ readonly architecture?: string }>} The hints the browser gives.
   */
  getHighEntropyValues?(hints: string[]): Promise<{ readonly architecture?: string }>;
  // #endregion
}

/**
 * Interface NavigatorWithClientHints
 *
 * @description
 * `Navigator` with the client hints the DOM typings do not declare yet.
 */
interface NavigatorWithClientHints {
  // #region Properties
  /**
   * Property userAgent
   *
   * @description
   * The user agent string.
   *
   * @type {string}
   * @readonly
   */
  readonly userAgent: string;

  /**
   * Property maxTouchPoints
   *
   * @description
   * Touch points of the device.
   *
   * @type {number}
   * @readonly
   */
  readonly maxTouchPoints: number;

  /**
   * Property userAgentData
   *
   * @description
   * User-Agent Client Hints, where the browser offers them.
   *
   * @type {UserAgentClientHints | undefined}
   * @readonly
   */
  readonly userAgentData?: UserAgentClientHints;
  // #endregion
}

/**
 * Component HomeDownloadLinks
 *
 * @description
 * The system cards and the version line of the Download section. The prerendered page, which knows
 * no version, links every button to the latest release on GitHub. Once in the browser (the
 * section renders it in a `@defer (on viewport(…); hydrate on viewport)` block, so the feed is read
 * only for a visitor who reaches the section, prerendered or rendered by the router), it reads the
 * update feed of the environment through `DesktopReleaseFeed` and, when the feed offers a valid
 * version of the environment the page is deployed for, points each button at that version's
 * installer and shows the version with its notes and checksums. It also guesses the
 * visitor's system (`visitorSystem`), marks its card and makes its installer the solid button; a
 * Mac whose browser does not tell its processor gets the Apple silicon disk image first. Every
 * state keeps the same buttons and a version line of reserved height, so nothing moves, and
 * nothing animates. The grid is `aria-busy` while the feed is read.
 */
@Component({
  selector: 'cw-home-download-links',
  imports: [CwBadge, CwButton, NgIcon],
  providers: [
    provideIcons({
      phosphorAppleLogoFill,
      phosphorDownloadSimpleBold,
      phosphorLinuxLogoFill,
      phosphorWindowsLogoFill,
    }),
  ],
  templateUrl: './download-links.component.html',
})
export class HomeDownloadLinks {
  // #region Properties
  /**
   * Property browser
   *
   * @description
   * Gate to the browser's navigator.
   *
   * @type {BrowserEnvironment}
   * @readonly
   */
  private readonly browser: BrowserEnvironment = inject(BrowserEnvironment);

  /**
   * Property feed
   *
   * @description
   * Reader of the update feed.
   *
   * @type {DesktopReleaseFeed}
   * @readonly
   */
  private readonly feed: DesktopReleaseFeed = inject(DesktopReleaseFeed);

  /**
   * Property destroyRef
   *
   * @description
   * Lifetime of the component: a late answer is dropped once it is destroyed.
   *
   * @type {DestroyRef}
   * @readonly
   */
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  /**
   * Property releasesUrl
   *
   * @description
   * Every release on GitHub, linked while no version is known.
   *
   * @type {string}
   * @readonly
   */
  protected readonly releasesUrl: string = DESKTOP_RELEASES_URL;

  /**
   * Property state
   *
   * @description
   * What the links show; `fallback` until the browser reads the feed.
   *
   * @type {WritableSignal<HomeDownloadState>}
   * @readonly
   */
  protected readonly state: WritableSignal<HomeDownloadState> = signal('fallback');

  /**
   * Property release
   *
   * @description
   * The release the feed offers, once read and checked.
   *
   * @type {WritableSignal<DesktopRelease | null>}
   * @readonly
   */
  protected readonly release: WritableSignal<DesktopRelease | null> = signal(null);

  /**
   * Property visitor
   *
   * @description
   * The visitor's system; unknown in the prerendered page.
   *
   * @type {WritableSignal<VisitorSystem>}
   * @readonly
   */
  protected readonly visitor: WritableSignal<VisitorSystem> = signal(UNKNOWN_VISITOR_SYSTEM);

  /**
   * Property cards
   *
   * @description
   * The cards with their links for the current state and visitor.
   *
   * @type {Signal<readonly HomeDownloadCardView[]>}
   * @readonly
   */
  protected readonly cards: Signal<readonly HomeDownloadCardView[]> = computed(
    (): readonly HomeDownloadCardView[] => {
      const release: DesktopRelease | null = this.state() === 'ready' ? this.release() : null;
      const visitor: VisitorSystem = this.visitor();
      const suggested: readonly DesktopInstallerKey[] = suggestedInstallers(visitor);
      return HOME_DOWNLOAD_CARDS.map((card: HomeDownloadCard): HomeDownloadCardView => ({
        card,
        current: visitor.system === card.system,
        links: card.files.map((file: HomeDownloadFile): HomeDownloadLink =>
          downloadLink(file, release, suggested),
        ),
      }));
    },
  );
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Reads the visitor's system and the feed after the first render in the browser; prerender
   * reads neither.
   *
   * @constructor
   */
  public constructor() {
    afterNextRender(() => {
      void this.detectSystem();
      void this.readFeed();
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method readFeed
   *
   * @description
   * Reads the feed and shows its version, or keeps the latest release links when it gives none.
   *
   * @returns {Promise<void>} Settles once the state is final.
   */
  private async readFeed(): Promise<void> {
    if (!this.browser.isBrowser) return;
    this.state.set('loading');
    const release: DesktopRelease | null = await this.feed.latest();
    if (this.destroyRef.destroyed) return;
    this.release.set(release);
    this.state.set(release === null ? 'fallback' : 'ready');
  }

  /**
   * Method detectSystem
   *
   * @description
   * Guesses the visitor's system from the navigator, asking a Chromium browser on a Mac for its
   * processor; a refused or missing hint leaves the processor unknown.
   *
   * @returns {Promise<void>} Settles once the guess is applied.
   */
  private async detectSystem(): Promise<void> {
    const navigator: NavigatorWithClientHints | undefined = this.browser.window?.navigator;
    if (navigator === undefined) return;
    const data: UserAgentClientHints | undefined = navigator.userAgentData;
    let architecture: string | undefined;
    if (data?.platform === 'macOS' && data.getHighEntropyValues !== undefined) {
      try {
        architecture = (await data.getHighEntropyValues(['architecture'])).architecture;
      } catch {
        architecture = undefined;
      }
    }
    if (this.destroyRef.destroyed) return;
    const hints: VisitorHints = {
      userAgent: navigator.userAgent,
      platform: data?.platform,
      architecture,
      touchPoints: navigator.maxTouchPoints,
    };
    this.visitor.set(visitorSystem(hints));
  }
  // #endregion
}

/**
 * Function suggestedInstallers
 *
 * @description
 * Installers drawn as solid buttons: the visitor's own (the Intel disk image only when the browser
 * tells an Intel Mac), else, for an unknown system, the Apple silicon disk image and the Windows
 * installer, as in the mockup.
 *
 * @param {VisitorSystem} visitor - The visitor's system.
 * @returns {readonly DesktopInstallerKey[]} The suggested installers.
 */
function suggestedInstallers(visitor: VisitorSystem): readonly DesktopInstallerKey[] {
  switch (visitor.system) {
    case 'macos':
      return [visitor.macArchitecture === 'x86_64' ? 'macos-x86_64-dmg' : 'macos-aarch64-dmg'];
    case 'windows':
      return ['windows-x86_64-exe'];
    case 'linux':
      return ['linux-x86_64-appimage'];
    case null:
      return ['macos-aarch64-dmg', 'windows-x86_64-exe'];
  }
}

/**
 * Function downloadLink
 *
 * @description
 * Builds a download button: the installer of the offered version when there is one, else the
 * latest release page, named accordingly.
 *
 * @param {HomeDownloadFile} file - The button's copy.
 * @param {DesktopRelease | null} release - The offered release, or null.
 * @param {readonly DesktopInstallerKey[]} suggested - Installers drawn as solid buttons.
 * @returns {HomeDownloadLink} The button.
 */
function downloadLink(
  file: HomeDownloadFile,
  release: DesktopRelease | null,
  suggested: readonly DesktopInstallerKey[],
): HomeDownloadLink {
  const href: string | undefined = release?.installers.get(file.installer);
  const variant: CwButtonVariant = suggested.includes(file.installer) ? 'default' : 'outline';
  if (release === null || href === undefined) {
    return {
      installer: file.installer,
      label: file.label,
      name: $localize`:@@home.download.link.fallback:${file.label}:label:, ${file.detail}:detail:, from the latest release on GitHub`,
      href: DESKTOP_LATEST_RELEASE_URL,
      variant,
    };
  }
  return {
    installer: file.installer,
    label: file.label,
    name: $localize`:@@home.download.link.version:${file.label}:label:, ${file.detail}:detail:, version ${release.version}:version:`,
    href,
    variant,
  };
}
