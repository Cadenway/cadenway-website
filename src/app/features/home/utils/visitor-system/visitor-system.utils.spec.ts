import { describe, expect, it } from 'vitest';

import { visitorSystem, type VisitorSystem } from './visitor-system.utils';

/**
 * Constant MAC_SAFARI
 *
 * @description
 * Safari on a Mac, which names an Intel Mac on every processor.
 *
 * @type {string}
 */
const MAC_SAFARI: string =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';

/**
 * Constant WINDOWS_EDGE
 *
 * @description
 * Edge on Windows.
 *
 * @type {string}
 */
const WINDOWS_EDGE: string =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 Edg/140.0.0.0';

/**
 * Constant LINUX_FIREFOX
 *
 * @description
 * Firefox on Linux.
 *
 * @type {string}
 */
const LINUX_FIREFOX: string =
  'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0';

/**
 * Constant AGENT_CASES
 *
 * @description
 * User agent strings, touch points and the system read from them.
 *
 * @type {readonly [string, string, number, VisitorSystem][]}
 */
const AGENT_CASES: readonly [string, string, number, VisitorSystem][] = [
  ['a Mac', MAC_SAFARI, 0, { system: 'macos', macArchitecture: null }],
  ['Windows', WINDOWS_EDGE, 0, { system: 'windows', macArchitecture: null }],
  ['Linux', LINUX_FIREFOX, 0, { system: 'linux', macArchitecture: null }],
  [
    'Android',
    'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',
    5,
    { system: null, macArchitecture: null },
  ],
  [
    'an iPhone',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
    5,
    { system: null, macArchitecture: null },
  ],
  ['an iPad in desktop mode', MAC_SAFARI, 5, { system: null, macArchitecture: null }],
  [
    'ChromeOS',
    'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
    0,
    { system: null, macArchitecture: null },
  ],
  ['an unknown agent', 'curl/8.0', 0, { system: null, macArchitecture: null }],
];

/**
 * Constant HINT_CASES
 *
 * @description
 * Platform and architecture hints and the system read from them.
 *
 * @type {readonly [string, string | undefined, VisitorSystem][]}
 */
const HINT_CASES: readonly [string, string | undefined, VisitorSystem][] = [
  ['macOS', 'arm', { system: 'macos', macArchitecture: 'aarch64' }],
  ['macOS', 'x86', { system: 'macos', macArchitecture: 'x86_64' }],
  ['macOS', '', { system: 'macos', macArchitecture: null }],
  ['Windows', 'arm', { system: 'windows', macArchitecture: null }],
  ['Linux', undefined, { system: 'linux', macArchitecture: null }],
  ['Chrome OS', undefined, { system: null, macArchitecture: null }],
  ['Android', undefined, { system: null, macArchitecture: null }],
];

describe('visitorSystem', () => {
  it.each(AGENT_CASES)(
    'reads %s from the user agent string',
    (_case: string, userAgent: string, touchPoints: number, expected: VisitorSystem) => {
      expect(visitorSystem({ userAgent, touchPoints })).toEqual(expected);
    },
  );

  it.each(HINT_CASES)(
    'prefers the %s platform hint, architecture %s',
    (platform: string, architecture: string | undefined, expected: VisitorSystem) => {
      expect(
        visitorSystem({ userAgent: LINUX_FIREFOX, platform, architecture, touchPoints: 0 }),
      ).toEqual(expected);
    },
  );

  it('falls back to the user agent string when the platform hint is empty', () => {
    expect(visitorSystem({ userAgent: WINDOWS_EDGE, platform: '', touchPoints: 0 })).toEqual({
      system: 'windows',
      macArchitecture: null,
    });
  });
});
