import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { verifyAngularArchitecture } from '@cadenway/angular-testing/architecture';

test('authored code follows the Cadenway architecture', () => {
  const findings = verifyAngularArchitecture({
    rootDir: fileURLToPath(new URL('../..', import.meta.url)),
    tsconfig: 'tsconfig.app.json',
    profile: 'application',
  });
  assert.equal(
    findings.length,
    0,
    findings
      .map(({ file, line, rule, message }) => `${file}:${line} [${rule}] ${message}`)
      .join('\n'),
  );
});

/**
 * Constant ROOT
 *
 * @description
 * Root folder of the repository.
 *
 * @type {string}
 */
const ROOT = fileURLToPath(new URL('../..', import.meta.url));

/**
 * Constant UI_ENTRY
 *
 * @description
 * An import of a `@cadenway/ui` component entry point; the first group is the entry's name.
 *
 * @type {RegExp}
 */
const UI_ENTRY = /['"]@cadenway\/ui\/components\/([a-z-]+)['"]/g;

/**
 * Function sourceFiles
 *
 * @description
 * Lists the TypeScript files below a folder, specs included.
 *
 * @param {string} folder - Folder to walk.
 * @returns {string[]} Absolute paths of the TypeScript files.
 */
function sourceFiles(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return entry.name.endsWith('.ts') ? [path] : [];
  });
}

/**
 * Function entriesIn
 *
 * @description
 * Names of the `@cadenway/ui` component entries a file imports.
 *
 * @param {string} text - Contents of the file.
 * @returns {string[]} Entry names, such as `toggle-group`.
 */
function entriesIn(text) {
  return Array.from(text.matchAll(UI_ENTRY), (match) => match[1]);
}

test('Tailwind scans every @cadenway/ui entry the site draws, with the entries they import', () => {
  const pending = sourceFiles(join(ROOT, 'src', 'app'))
    .filter((file) => !file.endsWith('.spec.ts'))
    .flatMap((file) => entriesIn(readFileSync(file, 'utf8')));
  const used = new Set();
  while (pending.length > 0) {
    const entry = pending.pop();
    if (used.has(entry)) continue;
    used.add(entry);
    const bundle = join(
      ROOT,
      'node_modules',
      '@cadenway',
      'ui',
      'fesm2022',
      `cadenway-ui-components-${entry}.mjs`,
    );
    pending.push(...entriesIn(readFileSync(bundle, 'utf8')));
  }
  const styles = readFileSync(join(ROOT, 'src', 'styles.css'), 'utf8');
  const missing = [...used]
    .filter((entry) => !styles.includes(`/cadenway-ui-components-${entry}.mjs'`))
    .sort();
  assert.deepEqual(missing, [], `src/styles.css has no @source line for: ${missing.join(', ')}`);
});
