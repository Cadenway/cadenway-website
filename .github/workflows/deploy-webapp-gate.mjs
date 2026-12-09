// Gate of the deploy workflow: a website release may need a minimum cadenway-webapp in the same
// environment (its sign-in links open <app>/<locale>/login, routes of webapp 0.2.0 and later). The
// release declares that floor in its own deploy/compose.yaml with a line
// `# cadenway.requires-webapp: 0.2.0`; a release without the line has no requirement, so a rollback
// to an older tag is judged by what that tag needs. Usage:
//   node deploy-webapp-gate.mjs <versions.env> <compose.yaml of the release>
// It reads the WEBAPP_VERSION line of the first file and prints versions only.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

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
 * Reads the webapp floor a release declares in its deploy/compose.yaml.
 *
 * @param {string} text Content of the release's compose file.
 * @returns {string | null} The declared version, or null when the release declares none.
 */
export function declaredWebappMinimum(text) {
  const line = text.split(/\r?\n/).find((entry) => /^#\s*cadenway\.requires-webapp:/.test(entry));
  return line === undefined ? null : line.slice(line.indexOf(':') + 1).trim();
}

/**
 * Checks the webapp version of an environment against what the release declares.
 *
 * @param {string} versionsText Content of the environment's versions.env.
 * @param {string} composeText Content of the release's deploy/compose.yaml.
 * @returns {string | null} Why the release may not be deployed, or null when it may.
 */
export function webappProblem(versionsText, composeText) {
  const minimum = declaredWebappMinimum(composeText);
  if (minimum === null) {
    return null;
  }
  if (parse(minimum) === null) {
    return `deploy/compose.yaml declares cadenway.requires-webapp: ${minimum}, which is not a version`;
  }
  const version = readWebappVersion(versionsText);
  if (version === null || version === '') {
    return `versions.env has no WEBAPP_VERSION: deploy cadenway-webapp ${minimum} there first`;
  }
  if (parse(version) === null) {
    return `WEBAPP_VERSION=${version} is not a version`;
  }
  if (compareVersions(version, minimum) < 0) {
    return `the environment runs cadenway-webapp ${version}, this website release needs ${minimum} or later (its sign-in links open /<locale>/login): deploy cadenway-webapp ${minimum} there first`;
  }
  return null;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [versionsFile, composeFile] = process.argv.slice(2);
  if (versionsFile === undefined || composeFile === undefined) {
    console.error('::error::usage: deploy-webapp-gate.mjs <versions.env> <compose.yaml>');
    process.exit(2);
  }
  const compose = readFileSync(composeFile, 'utf8');
  const problem = webappProblem(readFileSync(versionsFile, 'utf8'), compose);
  if (problem !== null) {
    console.error(`::error::${problem}`);
    process.exit(1);
  }
  const minimum = declaredWebappMinimum(compose);
  console.log(
    minimum === null
      ? 'this release declares no cadenway-webapp requirement'
      : `${versionsFile}: cadenway-webapp is at least ${minimum}`,
  );
}
