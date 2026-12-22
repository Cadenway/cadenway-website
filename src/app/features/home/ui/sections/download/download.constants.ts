import type {
  DesktopInstallerKey,
  DesktopSystem,
} from '../../../utils/desktop-release/desktop-release.utils';

/**
 * Interface HomeDownloadFile
 *
 * @description
 * A download button of the Download section.
 */
export interface HomeDownloadFile {
  // #region Properties
  /**
   * Property installer
   *
   * @description
   * The installer the button downloads once the feed names a version.
   *
   * @type {DesktopInstallerKey}
   * @readonly
   */
  readonly installer: DesktopInstallerKey;

  /**
   * Property label
   *
   * @description
   * Visible text of the button, which starts its accessible name.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property detail
   *
   * @description
   * What the file is, added to the accessible name after the label.
   *
   * @type {string}
   * @readonly
   */
  readonly detail: string;
  // #endregion
}

/**
 * Interface HomeDownloadCard
 *
 * @description
 * A system card of the Download section.
 */
export interface HomeDownloadCard {
  // #region Properties
  /**
   * Property system
   *
   * @description
   * Operating system of the card.
   *
   * @type {DesktopSystem}
   * @readonly
   */
  readonly system: DesktopSystem;

  /**
   * Property name
   *
   * @description
   * Name of the system, the card's heading.
   *
   * @type {string}
   * @readonly
   */
  readonly name: string;

  /**
   * Property icon
   *
   * @description
   * Icon of the system, above its name.
   *
   * @type {string}
   * @readonly
   */
  readonly icon: string;

  /**
   * Property detail
   *
   * @description
   * One sentence under the heading.
   *
   * @type {string}
   * @readonly
   */
  readonly detail: string;

  /**
   * Property beta
   *
   * @description
   * Whether the card carries the Beta badge.
   *
   * @type {boolean}
   * @readonly
   */
  readonly beta: boolean;

  /**
   * Property files
   *
   * @description
   * Its download buttons, in order.
   *
   * @type {readonly HomeDownloadFile[]}
   * @readonly
   */
  readonly files: readonly HomeDownloadFile[];
  // #endregion
}

/**
 * Constant HOME_DOWNLOAD_CARDS
 *
 * @description
 * The cards of the Download section (`Bureau.dc.html`, screen "téléchargement"): macOS, Windows,
 * then Linux in beta. A release builds one disk image per Mac processor, so the macOS card offers
 * both; Windows adds the MSI package, for managed fleets, after its installer.
 *
 * @type {readonly HomeDownloadCard[]}
 */
export const HOME_DOWNLOAD_CARDS: readonly HomeDownloadCard[] = [
  {
    system: 'macos',
    name: 'macOS',
    icon: 'phosphorAppleLogoFill',
    detail: $localize`:@@home.download.macos.detail:One disk image for Macs with Apple silicon, another for Intel Macs.`,
    beta: false,
    files: [
      {
        installer: 'macos-aarch64-dmg',
        label: $localize`:@@home.download.macos.apple-silicon:Mac with Apple silicon`,
        detail: $localize`:@@home.download.macos.file:macOS disk image (.dmg)`,
      },
      {
        installer: 'macos-x86_64-dmg',
        label: $localize`:@@home.download.macos.intel:Intel Mac`,
        detail: $localize`:@@home.download.macos.file:macOS disk image (.dmg)`,
      },
    ],
  },
  {
    system: 'windows',
    name: 'Windows',
    icon: 'phosphorWindowsLogoFill',
    detail: $localize`:@@home.download.windows.detail:Installer or MSI package, automatic updates.`,
    beta: false,
    files: [
      {
        installer: 'windows-x86_64-exe',
        label: $localize`:@@home.download.windows.download:Download for Windows`,
        detail: $localize`:@@home.download.windows.installer:installer (.exe)`,
      },
      {
        installer: 'windows-x86_64-msi',
        label: '.msi',
        detail: $localize`:@@home.download.windows.msi:Windows Installer package for managed deployments, without automatic updates`,
      },
    ],
  },
  {
    system: 'linux',
    name: 'Linux',
    icon: 'phosphorLinuxLogoFill',
    detail: $localize`:@@home.download.linux.detail:AppImage, .deb and .rpm packages. In beta until every screen has been checked under WebKitGTK.`,
    beta: true,
    files: [
      {
        installer: 'linux-x86_64-appimage',
        label: 'AppImage',
        detail: $localize`:@@home.download.linux.appimage:Linux application for most distributions, automatic updates`,
      },
      {
        installer: 'linux-x86_64-deb',
        label: '.deb',
        detail: $localize`:@@home.download.linux.deb:Linux package for Debian and Ubuntu`,
      },
      {
        installer: 'linux-x86_64-rpm',
        label: '.rpm',
        detail: $localize`:@@home.download.linux.rpm:Linux package for Fedora and openSUSE`,
      },
    ],
  },
];
