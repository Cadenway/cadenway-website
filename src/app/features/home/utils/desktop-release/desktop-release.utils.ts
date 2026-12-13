/**
 * Constant DESKTOP_RELEASES_URL
 *
 * @description
 * Releases page of the desktop application on GitHub, where every published version lists its
 * installers, checksums and notes.
 *
 * @type {string}
 */
export const DESKTOP_RELEASES_URL: string = 'https://github.com/Cadenway/cadenway-desktop/releases';

/**
 * Constant DESKTOP_LATEST_RELEASE_URL
 *
 * @description
 * Address GitHub redirects to the latest published release: the links of the Download section
 * open it until the update feed names a version, and whenever the feed cannot be read.
 *
 * @type {string}
 */
export const DESKTOP_LATEST_RELEASE_URL: string = `${DESKTOP_RELEASES_URL}/latest`;

/**
 * Constant RELEASE_VERSION
 *
 * @description
 * A release version, `major.minor.patch` without leading zeros, prerelease or build metadata: the
 * only versions the desktop release and deploy workflows publish.
 *
 * @type {RegExp}
 */
const RELEASE_VERSION: RegExp = /^(?:0|[1-9]\d{0,8})\.(?:0|[1-9]\d{0,8})\.(?:0|[1-9]\d{0,8})$/u;

/**
 * Type DesktopEnvironment
 *
 * @description
 * Environment a desktop build is made for; each release holds the installers of both, under
 * `cadenway-desktop-<environment>-<version>-…`.
 *
 * @type {'staging' | 'production'}
 */
export type DesktopEnvironment = 'staging' | 'production';

/**
 * Constant DESKTOP_ENVIRONMENTS
 *
 * @description
 * The environments a release is built for (`ENVIRONMENTS` of cadenway-desktop's
 * `.github/workflows/release-assets.mjs`).
 *
 * @type {readonly DesktopEnvironment[]}
 */
const DESKTOP_ENVIRONMENTS: readonly DesktopEnvironment[] = ['staging', 'production'];

/**
 * Function isDesktopEnvironment
 *
 * @description
 * Whether a value names an environment desktop builds are made for.
 *
 * @param {string} value - The value, such as the content of the `cw-desktop-environment` tag.
 * @returns {value is DesktopEnvironment} Whether it is `staging` or `production`.
 */
export function isDesktopEnvironment(value: string): value is DesktopEnvironment {
  return DESKTOP_ENVIRONMENTS.some(
    (environment: DesktopEnvironment): boolean => environment === value,
  );
}

/**
 * Type DesktopSystem
 *
 * @description
 * Operating system an installer runs on.
 *
 * @type {'macos' | 'windows' | 'linux'}
 */
export type DesktopSystem = 'macos' | 'windows' | 'linux';

/**
 * Type DesktopInstallerKey
 *
 * @description
 * One installer of a release, named after its platform and file type.
 *
 * @type {'macos-aarch64-dmg' | 'macos-x86_64-dmg' | 'windows-x86_64-exe' | 'windows-x86_64-msi' | 'linux-x86_64-appimage' | 'linux-x86_64-deb' | 'linux-x86_64-rpm'}
 */
export type DesktopInstallerKey =
  | 'macos-aarch64-dmg'
  | 'macos-x86_64-dmg'
  | 'windows-x86_64-exe'
  | 'windows-x86_64-msi'
  | 'linux-x86_64-appimage'
  | 'linux-x86_64-deb'
  | 'linux-x86_64-rpm';

/**
 * Interface DesktopInstaller
 *
 * @description
 * An installer a visitor downloads, as the release names it.
 */
export interface DesktopInstaller {
  // #region Properties
  /**
   * Property key
   *
   * @description
   * Identifier of the installer.
   *
   * @type {DesktopInstallerKey}
   * @readonly
   */
  readonly key: DesktopInstallerKey;

  /**
   * Property system
   *
   * @description
   * Operating system it installs on.
   *
   * @type {DesktopSystem}
   * @readonly
   */
  readonly system: DesktopSystem;

  /**
   * Property asset
   *
   * @description
   * End of its release name, after `cadenway-desktop-<environment>-<version>-` (`name` in
   * `PLATFORMS` of cadenway-desktop's `.github/workflows/release-assets.mjs`).
   *
   * @type {string}
   * @readonly
   */
  readonly asset: string;
  // #endregion
}

/**
 * Constant DESKTOP_INSTALLERS
 *
 * @description
 * The installers of a release, in display order: the disk images of both Mac architectures, the
 * per-user NSIS installer and the MSI package of Windows, then the AppImage, Debian and RPM
 * packages of Linux. The updater archives (`.app.tar.gz`) and signatures are not offered.
 *
 * @type {readonly DesktopInstaller[]}
 */
export const DESKTOP_INSTALLERS: readonly DesktopInstaller[] = [
  { key: 'macos-aarch64-dmg', system: 'macos', asset: 'macos-aarch64.dmg' },
  { key: 'macos-x86_64-dmg', system: 'macos', asset: 'macos-x86_64.dmg' },
  { key: 'windows-x86_64-exe', system: 'windows', asset: 'windows-x86_64-setup.exe' },
  { key: 'windows-x86_64-msi', system: 'windows', asset: 'windows-x86_64.msi' },
  { key: 'linux-x86_64-appimage', system: 'linux', asset: 'linux-x86_64.AppImage' },
  { key: 'linux-x86_64-deb', system: 'linux', asset: 'linux-x86_64.deb' },
  { key: 'linux-x86_64-rpm', system: 'linux', asset: 'linux-x86_64.rpm' },
];

/**
 * Constant UPDATER_ASSETS
 *
 * @description
 * Release name ending of the package each updater platform of the manifest downloads (`updater`
 * in `PLATFORMS` of cadenway-desktop's `.github/workflows/release-assets.mjs`). The release
 * workflow writes all four into every manifest: a manifest without one of them is refused.
 *
 * @type {Readonly<Record<string, string>>}
 */
const UPDATER_ASSETS: Readonly<Record<string, string>> = {
  'darwin-aarch64': 'macos-aarch64.app.tar.gz',
  'darwin-x86_64': 'macos-x86_64.app.tar.gz',
  'windows-x86_64': 'windows-x86_64-setup.exe',
  'linux-x86_64': 'linux-x86_64.AppImage',
};

/**
 * Interface DesktopRelease
 *
 * @description
 * The version an update feed offers, with the addresses of its installers on the GitHub release.
 */
export interface DesktopRelease {
  // #region Properties
  /**
   * Property version
   *
   * @description
   * The offered version, such as `1.2.0`.
   *
   * @type {string}
   * @readonly
   */
  readonly version: string;

  /**
   * Property environment
   *
   * @description
   * Environment whose builds the feed offers: the one the page expects, which the release names of
   * every package of the manifest carry.
   *
   * @type {DesktopEnvironment}
   * @readonly
   */
  readonly environment: DesktopEnvironment;

  /**
   * Property installers
   *
   * @description
   * Download address of each installer of that version and environment.
   *
   * @type {ReadonlyMap<DesktopInstallerKey, string>}
   * @readonly
   */
  readonly installers: ReadonlyMap<DesktopInstallerKey, string>;

  /**
   * Property notesUrl
   *
   * @description
   * The GitHub release of that version, which carries its notes.
   *
   * @type {string}
   * @readonly
   */
  readonly notesUrl: string;

  /**
   * Property checksumsUrl
   *
   * @description
   * The `SHA256SUMS` asset of that release.
   *
   * @type {string}
   * @readonly
   */
  readonly checksumsUrl: string;
  // #endregion
}

/**
 * Function releaseDownloadBase
 *
 * @description
 * Download prefix of a version's release assets.
 *
 * @param {string} version - A release version, such as `1.2.0`.
 * @returns {string} `https://github.com/Cadenway/cadenway-desktop/releases/download/v<version>/`.
 */
function releaseDownloadBase(version: string): string {
  return `${DESKTOP_RELEASES_URL}/download/v${version}/`;
}

/**
 * Function installerAssetName
 *
 * @description
 * Release name of an installer, as cadenway-desktop's `assetName` writes it.
 *
 * @param {DesktopEnvironment} environment - Environment of the build.
 * @param {string} version - A release version, such as `1.2.0`.
 * @param {DesktopInstaller} installer - The installer.
 * @returns {string} Such as `cadenway-desktop-production-1.2.0-macos-aarch64.dmg`.
 */
export function installerAssetName(
  environment: DesktopEnvironment,
  version: string,
  installer: DesktopInstaller,
): string {
  return `cadenway-desktop-${environment}-${version}-${installer.asset}`;
}

/**
 * Function isRecord
 *
 * @description
 * Whether a parsed JSON value is an object, not null nor an array.
 *
 * @param {unknown} value - The value.
 * @returns {value is Readonly<Record<string, unknown>>} Whether it is an object.
 */
function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Function isReleasePackage
 *
 * @description
 * Checks one platform entry of a manifest against the release the page expects. The entry needs a
 * non-empty `signature` and a `url` that is exactly an asset of the version's GitHub release, named
 * `cadenway-desktop-<environment>-<version>-…` for the expected environment: the known updater
 * package for one of the four platforms the release workflow writes, any other plain name for a
 * platform the page does not know. Anything else, such as another host, another version, another
 * environment, a query, a fragment or a path below the asset, refuses the entry.
 *
 * @param {string} platform - Key of the entry, such as `darwin-aarch64`.
 * @param {unknown} entry - The entry.
 * @param {string} version - The version the manifest offers.
 * @param {DesktopEnvironment} environment - The environment the page expects.
 * @returns {boolean} Whether the entry is a package of that release.
 */
function isReleasePackage(
  platform: string,
  entry: unknown,
  version: string,
  environment: DesktopEnvironment,
): boolean {
  if (!isRecord(entry)) return false;
  const url: unknown = entry['url'];
  const signature: unknown = entry['signature'];
  if (typeof url !== 'string' || typeof signature !== 'string' || signature.trim() === '') {
    return false;
  }
  const base: string = releaseDownloadBase(version);
  if (!url.startsWith(base)) return false;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.href !== url) return false;
  const name: string = url.slice(base.length);
  const prefix: string = `cadenway-desktop-${environment}-${version}-`;
  if (!/^[A-Za-z0-9._-]+$/u.test(name) || !name.startsWith(prefix)) return false;
  const rest: string = name.slice(prefix.length);
  return Object.hasOwn(UPDATER_ASSETS, platform) ? rest === UPDATER_ASSETS[platform] : rest !== '';
}

/**
 * Function desktopRelease
 *
 * @description
 * Reads an update feed of the desktop application, a Tauri v2 updater manifest
 * (`{ version, notes?, pub_date?, platforms: { "<os>-<arch>": { url, signature } } }`), and gives
 * the release to offer, or null when anything is off: not an object, a version that is not
 * `major.minor.patch`, optional `notes` or `pub_date` that are not strings, one of the four
 * platforms of `UPDATER_ASSETS` missing, or any platform entry refused by `isReleasePackage`, such
 * as a package of another environment than the one the page expects (a staging manifest on a
 * production page). A platform the page does not know is checked the same way, then ignored. The
 * manifest's own URLs are updater packages, not the installers people download: the installer
 * addresses are built from the checked version, the expected environment and the release naming,
 * so every address is under `https://github.com/Cadenway/cadenway-desktop/releases/download/v<version>/`.
 *
 * @param {unknown} manifest - The parsed body of `/desktop/update.json`.
 * @param {DesktopEnvironment} environment - The environment the page expects, from its deployment.
 * @returns {DesktopRelease | null} The release, or null when the manifest is refused.
 */
export function desktopRelease(
  manifest: unknown,
  environment: DesktopEnvironment,
): DesktopRelease | null {
  if (!isRecord(manifest)) return null;
  const version: unknown = manifest['version'];
  const notes: unknown = manifest['notes'];
  const published: unknown = manifest['pub_date'];
  const platforms: unknown = manifest['platforms'];
  if (typeof version !== 'string' || !RELEASE_VERSION.test(version)) return null;
  if (notes !== undefined && typeof notes !== 'string') return null;
  if (published !== undefined && typeof published !== 'string') return null;
  if (!isRecord(platforms)) return null;
  const complete: boolean = Object.keys(UPDATER_ASSETS).every((platform: string): boolean =>
    Object.hasOwn(platforms, platform),
  );
  const valid: boolean = Object.entries(platforms).every(
    ([platform, entry]: [string, unknown]): boolean =>
      isReleasePackage(platform, entry, version, environment),
  );
  if (!complete || !valid) return null;
  const base: string = releaseDownloadBase(version);
  return {
    version,
    environment,
    installers: new Map(
      DESKTOP_INSTALLERS.map((installer: DesktopInstaller): [DesktopInstallerKey, string] => [
        installer.key,
        `${base}${installerAssetName(environment, version, installer)}`,
      ]),
    ),
    notesUrl: `${DESKTOP_RELEASES_URL}/tag/v${version}`,
    checksumsUrl: `${base}SHA256SUMS`,
  };
}
