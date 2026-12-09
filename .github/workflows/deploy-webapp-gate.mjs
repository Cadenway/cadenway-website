// Gate of the deploy workflow: the sign-in links of this site open <app>/<locale>/login, routes that
// exist since cadenway-webapp 0.2.0, so the website may only be written into an environment whose
// webapp is at least that version. Usage: node deploy-webapp-gate.mjs <versions.env>
// It reads the one WEBAPP_VERSION line of the file and prints versions only.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const MINIMUM_WEBAPP_VERSION = '0.2.0';

const SEMVER = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/;

/**
 * Parses a semantic version (1.4.0 or 1.4.0-rc.1).
 *
 * @param {string} version
 * @returns {{ core: number[], pre: string[] } | null} Null when the text is not a version.
 */
function parse(version) {
  const match = SEMVER.exec(version);
  if (match === null) {
    return null;
  }
  return { core: [match[1], match[2], match[3]].map(Number), pre: match[4]?.split('.') ?? [] };
}

/**
 * Compares two prerelease identifier lists the way semver orders them.
 *
 * @param {string[]} a
 * @param {string[]} b
 * @returns {number} Negative, zero or positive.
 */
function comparePre(a, b) {
  if (a.length === 0 || b.length === 0) {
    // A release is greater than any of its prereleases.
    return b.length - a.length;
  }
  for (let i = 0; i < Math.min(a.length, b.length); i += 1) {
    const x = a[i];
    const y = b[i];
    const numbers = /^\d+$/.test(x) && /^\d+$/.test(y);
    if (x !== y) {
      if (numbers) {
        return Number(x) - Number(y);
      }
      if (/^\d+$/.test(x) !== /^\d+$/.test(y)) {
        return /^\d+$/.test(x) ? -1 : 1;
      }
      return x < y ? -1 : 1;
    }
  }
  return a.length - b.length;
}

/**
 * Compares two semantic versions.
 *
 * @param {string} left
 * @param {string} right
 * @returns {number} Negative when left is older than right, zero when equal, positive when newer.
 */
export function compareVersions(left, right) {
  const a = parse(left);
  const b = parse(right);
  if (a === null || b === null) {
    throw new Error(`not a version: ${a === null ? left : right}`);
  }
  for (let i = 0; i < 3; i += 1) {
    if (a.core[i] !== b.core[i]) {
      return a.core[i] - b.core[i];
    }
  }
  return comparePre(a.pre, b.pre);
}

/**
 * Reads WEBAPP_VERSION from the text of a versions.env file.
 *
 * @param {string} text
 * @returns {string | null} The value, or null when the line is missing.
 */
export function readWebappVersion(text) {
  const line = text.split(/\r?\n/).find((entry) => entry.startsWith('WEBAPP_VERSION='));
  return line === undefined ? null : line.slice('WEBAPP_VERSION='.length).trim();
}

/**
 * Checks the webapp version of an environment against the minimum.
 *
 * @param {string} text Content of the environment's versions.env.
 * @param {string} [minimum] Oldest webapp version the website works with.
 * @returns {string | null} Why the website may not be deployed, or null when it may.
 */
export function webappProblem(text, minimum = MINIMUM_WEBAPP_VERSION) {
  const version = readWebappVersion(text);
  if (version === null || version === '') {
    return 'versions.env has no WEBAPP_VERSION: deploy cadenway-webapp first';
  }
  if (parse(version) === null) {
    return `WEBAPP_VERSION=${version} is not a version`;
  }
  if (compareVersions(version, minimum) < 0) {
    return `the environment runs cadenway-webapp ${version}, the website needs ${minimum} or later (its sign-in links open /<locale>/login): deploy cadenway-webapp ${minimum} there first`;
  }
  return null;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2];
  if (file === undefined) {
    console.error('::error::usage: deploy-webapp-gate.mjs <versions.env>');
    process.exit(2);
  }
  const problem = webappProblem(readFileSync(file, 'utf8'));
  if (problem !== null) {
    console.error(`::error::${problem}`);
    process.exit(1);
  }
  console.log(`${file}: cadenway-webapp is at least ${MINIMUM_WEBAPP_VERSION}`);
}
