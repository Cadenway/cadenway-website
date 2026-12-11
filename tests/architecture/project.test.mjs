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
 * Constant STYLES
 *
 * @description
 * The initial stylesheet.
 *
 * @type {string}
 */
const STYLES = join(ROOT, 'src', 'styles.css');

/**
 * Constant LAZY_STYLES
 *
 * @description
 * The stylesheet the views demo loads when a heavy view first opens, and the shell before a panel
 * drawn by the sheet, switch or dialog brick opens.
 *
 * @type {string}
 */
const LAZY_STYLES = join(ROOT, 'src', 'views-bricks.css');

/**
 * Constant LAZY_VIEWS
 *
 * @description
 * Folders of the views demo's lazily loaded views and of the shell's lazily loaded panels, which
 * open once the lazy stylesheet has loaded: the only code that may draw an entry the initial
 * stylesheet leaves to the lazy one.
 *
 * @type {string[]}
 */
const LAZY_VIEWS = [
  ...['board', 'calendar', 'gantt', 'workload'].map((view) =>
    join(ROOT, 'src', 'app', 'features', 'home', 'ui', 'sections', 'views', `views-${view}`),
  ),
  ...['accessibility-panel', 'consent-preferences'].map((panel) =>
    join(ROOT, 'src', 'app', 'layouts', 'site-shell', 'components', panel),
  ),
];

/**
 * Constant SOURCE_ENTRY
 *
 * @description
 * An `@source` line of a `@cadenway/ui` component entry; the first group is the entry's name.
 *
 * @type {RegExp}
 */
const SOURCE_ENTRY = /^@source '[^']*\/cadenway-ui-components-([a-z-]+)\.mjs';$/gm;

/**
 * Constant TYPE_IMPORT
 *
 * @description
 * A type-only import statement: it draws nothing, so it never needs an entry's styles.
 *
 * @type {RegExp}
 */
const TYPE_IMPORT = /import\s+type\s+\{[^}]*\}\s+from\s+['"][^'"]+['"];?/g;

/**
 * Function sourcedIn
 *
 * @description
 * Names of the `@cadenway/ui` component entries a stylesheet scans.
 *
 * @param {string} file - Path of the stylesheet.
 * @returns {Set<string>} Entry names, such as `toggle-group`.
 */
function sourcedIn(file) {
  return new Set(
    Array.from(readFileSync(file, 'utf8').matchAll(SOURCE_ENTRY), (match) => match[1]),
  );
}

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
  const scanned = new Set([...sourcedIn(STYLES), ...sourcedIn(LAZY_STYLES)]);
  const missing = [...used].filter((entry) => !scanned.has(entry)).sort();
  assert.deepEqual(
    missing,
    [],
    `neither src/styles.css nor src/views-bricks.css has an @source line for: ${missing.join(', ')}`,
  );
});

test('the lazy views stylesheet repeats the initial entries and adds only lazily drawn ones', () => {
  const initial = sourcedIn(STYLES);
  const lazy = sourcedIn(LAZY_STYLES);
  const dropped = [...initial].filter((entry) => !lazy.has(entry)).sort();
  assert.deepEqual(
    dropped,
    [],
    `src/views-bricks.css must repeat the @source lines of: ${dropped}`,
  );
  const lazyOnly = [...lazy].filter((entry) => !initial.has(entry));
  const eager = sourceFiles(join(ROOT, 'src', 'app'))
    .filter((file) => !file.endsWith('.spec.ts'))
    .filter((file) => !LAZY_VIEWS.some((folder) => file.startsWith(folder)))
    .flatMap((file) =>
      entriesIn(readFileSync(file, 'utf8').replaceAll(TYPE_IMPORT, ''))
        .filter((entry) => lazyOnly.includes(entry))
        .map((entry) => `${entry} in ${file}`),
    );
  assert.deepEqual(eager, [], `a lazy entry is drawn outside the lazy views: ${eager.join(', ')}`);
});

test('the lazy bricks stylesheet declares the version the shell expects', () => {
  const declared = /--cw-lazy-bricks:\s*(\d+);/u.exec(readFileSync(LAZY_STYLES, 'utf8'))?.[1];
  const expected = /LAZY_BRICK_STYLES_VERSION: number = (\d+);/u.exec(
    readFileSync(
      join(
        ROOT,
        'src',
        'app',
        'core',
        'browser',
        'constants',
        'lazy-brick-styles',
        'lazy-brick-styles.constants.ts',
      ),
      'utf8',
    ),
  )?.[1];
  assert.ok(declared !== undefined, 'src/views-bricks.css must declare --cw-lazy-bricks');
  assert.equal(
    declared,
    expected,
    'src/views-bricks.css and LAZY_BRICK_STYLES_VERSION must declare the same version',
  );
});
