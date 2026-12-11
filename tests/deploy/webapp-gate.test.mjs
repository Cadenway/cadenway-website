import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  declaredMinimums,
  requirementProblems,
  compareVersions,
  declaredWebappMinimum,
  readWebappVersion,
  webappProblem,
} from '../../.github/workflows/deploy-webapp-gate.mjs';

const gate = fileURLToPath(
  new URL('../../.github/workflows/deploy-webapp-gate.mjs', import.meta.url),
);
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const versions = (line) => `GHCR_OWNER=x\n${line}\nWEBSITE_VERSION=1.0.0\n`;
const compose = (declaration) => `# Header\n${declaration}\nservices:\n  website:\n    image: x\n`;
const requiring = compose('# cadenway.requires-webapp: 0.2.0');
const silent = compose('# nothing declared');

test('versions compare as semver, a prerelease being older than its release', () => {
  assert.ok(compareVersions('0.1.0', '0.2.0') < 0);
  assert.ok(compareVersions('0.10.0', '0.2.0') > 0, 'numbers, not text');
  assert.ok(compareVersions('1.0.0', '0.99.99') > 0);
  assert.equal(compareVersions('0.2.0', '0.2.0'), 0);
  assert.ok(compareVersions('0.2.0-rc.1', '0.2.0') < 0);
  assert.ok(compareVersions('0.2.0-rc.2', '0.2.0-rc.10') < 0);
  assert.ok(compareVersions('0.2.1', '0.2.0-rc.1') > 0);
  assert.throws(() => compareVersions('latest', '0.2.0'), /not a version/);
});

test('a release declares its webapp floor in its compose file, and none means no requirement', () => {
  assert.equal(declaredWebappMinimum(requiring), '0.2.0');
  assert.equal(declaredWebappMinimum(compose('#cadenway.requires-webapp:   1.4.0  ')), '1.4.0');
  assert.equal(declaredWebappMinimum(silent), null);
  assert.equal(readWebappVersion('A=1\r\nWEBAPP_VERSION=0.2.0\r\n'), '0.2.0');
});

test('a release without a declaration passes whatever the webapp version', () => {
  for (const line of ['WEBAPP_VERSION=0.1.0', 'WEBAPP_VERSION=', 'WEBAPP_VERSION=main', 'A=1']) {
    assert.equal(webappProblem(versions(line), silent), null, line);
  }
});

test('a release with a declaration passes from its floor and fails below it', () => {
  for (const line of ['WEBAPP_VERSION=0.2.0', 'WEBAPP_VERSION=0.3.1', 'WEBAPP_VERSION=1.0.0']) {
    assert.equal(webappProblem(versions(line), requiring), null, line);
  }
  assert.match(
    webappProblem(versions('WEBAPP_VERSION=0.1.0'), requiring),
    /runs cadenway-webapp 0\.1\.0.*needs 0\.2\.0/,
  );
  assert.match(
    webappProblem(versions('WEBAPP_VERSION=0.2.0-rc.1'), requiring),
    /runs cadenway-webapp/,
  );
  assert.match(webappProblem(versions('WEBAPP_VERSION='), requiring), /no WEBAPP_VERSION/);
  assert.match(webappProblem('WEBSITE_VERSION=1.0.0\n', requiring), /no WEBAPP_VERSION/);
  assert.match(webappProblem(versions('WEBAPP_VERSION=main'), requiring), /not a version/);
  // The floor is the release's own: a later release may raise it.
  const later = compose('# cadenway.requires-webapp: 0.3.0');
  assert.match(webappProblem(versions('WEBAPP_VERSION=0.2.0'), later), /needs 0\.3\.0/);
  assert.match(
    webappProblem(versions('WEBAPP_VERSION=0.2.0'), compose('# cadenway.requires-webapp: x')),
    /not a version/,
  );
});

test('the command exits 1 with an error annotation below the floor, and 0 otherwise', () => {
  const directory = mkdtempSync(join(tmpdir(), 'webapp-gate-'));
  try {
    const run = (environment, release) => {
      writeFileSync(join(directory, 'versions.env'), environment);
      writeFileSync(join(directory, 'compose.yaml'), release);
      return spawnSync(
        process.execPath,
        [gate, join(directory, 'versions.env'), join(directory, 'compose.yaml')],
        { encoding: 'utf8' },
      );
    };
    const old = run('WEBAPP_VERSION=0.1.0\nSECRET_LIKE=hunter2\n', requiring);
    assert.equal(old.status, 1);
    assert.match(old.stderr, /^::error::the environment runs cadenway-webapp 0\.1\.0/);
    assert.ok(!old.stdout.includes('hunter2') && !old.stderr.includes('hunter2'), 'no other line');
    assert.equal(run('WEBAPP_VERSION=0.2.0\n', requiring).status, 0);
    assert.equal(run('WEBAPP_VERSION=0.1.0\n', silent).status, 0, 'a release that needs nothing');
    assert.equal(spawnSync(process.execPath, [gate], { encoding: 'utf8' }).status, 2);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('the real release declares 0.2.0, the floor its sign-in links need', () => {
  assert.equal(declaredWebappMinimum(read('deploy/compose.yaml')), '0.2.0');
});

test('the deploy job runs the gate inside the retry loop, on the snapshot about to be written', () => {
  const workflow = read('.github/workflows/deploy.yml');
  assert.match(
    workflow,
    /ref: \$\{\{ github\.sha \}\}\n\s+sparse-checkout: \.github\/workflows\/deploy-webapp-gate\.mjs/,
  );
  assert.equal(
    workflow.match(/sparse-checkout: \.github\/workflows\/deploy-webapp-gate\.mjs/g)?.length,
    1,
    'the single deploy job checks the gate out once',
  );
  const run =
    /name: Write the definition and version\n[\s\S]*?run: \|\n([\s\S]*)$/.exec(workflow)?.[1] ?? '';
  const loop = run.indexOf('for attempt in');
  const fetched = run.indexOf('git reset --quiet --hard origin/main', loop);
  const gateAt = run.indexOf(
    'deploy-webapp-gate.mjs "environments/$ENVIRONMENT/versions.env" ../service/deploy/compose.yaml || exit 1',
  );
  const writeAt = run.indexOf('\n            write\n');
  assert.ok(loop > 0 && fetched > loop, 'the loop fetches and resets ops');
  assert.ok(gateAt > fetched && gateAt < writeAt, 'the gate sits between the reset and write');
  assert.equal(run.match(/deploy-webapp-gate\.mjs/g)?.length, 1, 'one gate, none outside the loop');
  assert.match(
    workflow,
    /ENVIRONMENT: \$\{\{ inputs\.environment == 'production' && 'prod' \|\| 'staging' \}\}\n/,
    'production writes environments/prod, staging environments/staging',
  );
});

test('a release declares other service floors, each read against its own version line', () => {
  const compose = [
    '# cadenway.requires-webapp: 0.2.0',
    '# cadenway.requires-api-gateway: 0.4.0',
    '# cadenway.requires-notification-service: 0.4.0',
  ].join('\n');
  assert.deepEqual(
    declaredMinimums(compose).map(({ service }) => service),
    ['webapp', 'api-gateway', 'notification-service'],
  );
  const ready =
    'WEBAPP_VERSION=0.2.0\nAPI_GATEWAY_VERSION=0.4.1\nNOTIFICATION_SERVICE_VERSION=0.4.0\n';
  assert.deepEqual(requirementProblems(ready, compose), []);
  const behind = 'WEBAPP_VERSION=0.2.0\nAPI_GATEWAY_VERSION=0.1.0\n';
  const problems = requirementProblems(behind, compose);
  assert.equal(problems.length, 2);
  assert.match(problems[0], /cadenway-api-gateway 0\.1\.0, this website release needs 0\.4\.0/);
  assert.match(problems[1], /no NOTIFICATION_SERVICE_VERSION/);
});

test("the release's own compose file declares the backend of the contact form", () => {
  const compose = readFileSync(
    fileURLToPath(new URL('../../deploy/compose.yaml', import.meta.url)),
    'utf8',
  );
  assert.deepEqual(declaredMinimums(compose), [
    { service: 'webapp', minimum: '0.2.0' },
    { service: 'api-gateway', minimum: '0.4.0' },
    { service: 'notification-service', minimum: '0.4.0' },
  ]);
});
