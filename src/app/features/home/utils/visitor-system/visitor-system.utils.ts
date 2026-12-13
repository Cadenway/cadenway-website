import type { DesktopSystem } from '../desktop-release/desktop-release.utils';

/**
 * Type MacArchitecture
 *
 * @description
 * Processor of a Mac: Apple silicon (`aarch64`) or Intel (`x86_64`), as the release names them.
 *
 * @type {'aarch64' | 'x86_64'}
 */
export type MacArchitecture = 'aarch64' | 'x86_64';

/**
 * Interface VisitorHints
 *
 * @description
 * What the browser tells about the visitor's device, read in the browser only.
 */
export interface VisitorHints {
  // #region Properties
  /**
   * Property userAgent
   *
   * @description
   * `navigator.userAgent`.
   *
   * @type {string}
   * @readonly
   */
  readonly userAgent: string;

  /**
   * Property platform
   *
   * @description
   * `navigator.userAgentData.platform` where the browser offers User-Agent Client Hints (Chromium),
   * such as `macOS`, `Windows` or `Linux`; undefined elsewhere.
   *
   * @type {string | undefined}
   * @readonly
   */
  readonly platform?: string;

  /**
   * Property architecture
   *
   * @description
   * The `architecture` high-entropy hint (`arm` or `x86`) where the browser gives it; undefined
   * elsewhere. Safari and Firefox never do, and report an Intel Mac on Apple silicon too.
   *
   * @type {string | undefined}
   * @readonly
   */
  readonly architecture?: string;

  /**
   * Property touchPoints
   *
   * @description
   * `navigator.maxTouchPoints`: an iPad in desktop mode reports a Mac user agent, but touch points.
   *
   * @type {number}
   * @readonly
   */
  readonly touchPoints: number;
  // #endregion
}

/**
 * Interface VisitorSystem
 *
 * @description
 * The desktop system the Download section highlights for the visitor.
 */
export interface VisitorSystem {
  // #region Properties
  /**
   * Property system
   *
   * @description
   * The visitor's desktop system, or null on a phone, a tablet, ChromeOS or an unknown system.
   *
   * @type {DesktopSystem | null}
   * @readonly
   */
  readonly system: DesktopSystem | null;

  /**
   * Property macArchitecture
   *
   * @description
   * The Mac's processor when the browser tells it, null otherwise (and off a Mac).
   *
   * @type {MacArchitecture | null}
   * @readonly
   */
  readonly macArchitecture: MacArchitecture | null;
  // #endregion
}

/**
 * Constant UNKNOWN_VISITOR_SYSTEM
 *
 * @description
 * No highlighted system: the prerendered page, and a device without a desktop installer.
 *
 * @type {VisitorSystem}
 */
export const UNKNOWN_VISITOR_SYSTEM: VisitorSystem = { system: null, macArchitecture: null };

/**
 * Function systemFromPlatform
 *
 * @description
 * Reads the system from the `platform` client hint.
 *
 * @param {string} platform - The hint, such as `macOS`.
 * @returns {DesktopSystem | null | undefined} The system, null for a system without a desktop
 *   installer, undefined when the hint is empty.
 */
function systemFromPlatform(platform: string): DesktopSystem | null | undefined {
  const value: string = platform.trim().toLowerCase();
  if (value === '') return undefined;
  if (value === 'macos') return 'macos';
  if (value === 'windows') return 'windows';
  if (value === 'linux') return 'linux';
  return null;
}

/**
 * Function systemFromUserAgent
 *
 * @description
 * Reads the system from the user agent string: phones, tablets and ChromeOS first, since their
 * user agents also name Linux or a Mac.
 *
 * @param {string} userAgent - The user agent string.
 * @param {number} touchPoints - Touch points of the device.
 * @returns {DesktopSystem | null} The system, or null.
 */
function systemFromUserAgent(userAgent: string, touchPoints: number): DesktopSystem | null {
  if (/Android|iPhone|iPad|iPod|CrOS/u.test(userAgent)) return null;
  if (/Macintosh|Mac OS X/u.test(userAgent)) return touchPoints > 1 ? null : 'macos';
  if (userAgent.includes('Windows')) return 'windows';
  if (/Linux|X11/u.test(userAgent)) return 'linux';
  return null;
}

/**
 * Function visitorSystem
 *
 * @description
 * Guesses the visitor's desktop system, for the Download section to highlight its installer; the
 * other systems stay listed, so a wrong guess costs one more look. The `platform` client hint wins
 * where the browser gives one, else the user agent string decides. A Mac's processor comes only
 * from the `architecture` client hint (`arm` is Apple silicon, `x86` Intel): the user agent of
 * every browser names an Intel Mac, so without the hint it stays unknown.
 *
 * @param {VisitorHints} hints - What the browser tells.
 * @returns {VisitorSystem} The system and, on a Mac, its processor when known.
 */
export function visitorSystem(hints: VisitorHints): VisitorSystem {
  const hinted: DesktopSystem | null | undefined =
    hints.platform === undefined ? undefined : systemFromPlatform(hints.platform);
  const system: DesktopSystem | null =
    hinted === undefined ? systemFromUserAgent(hints.userAgent, hints.touchPoints) : hinted;
  if (system !== 'macos') return { system, macArchitecture: null };
  const architecture: string = (hints.architecture ?? '').trim().toLowerCase();
  const macArchitecture: MacArchitecture | null =
    architecture === 'arm' ? 'aarch64' : architecture === 'x86' ? 'x86_64' : null;
  return { system, macArchitecture };
}
