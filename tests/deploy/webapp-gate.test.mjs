import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

import {
  compareVersions,
  MINIMUM_WEBAPP_VERSION,
  readWebappVersion,
  webappProblem,
} from '../../.github/workflows/deploy-webapp-gate.mjs';

const gate = new URL('../../.github/workflows/deploy-webapp-gate.mjs', import.meta.url);
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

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

test('the gate passes from the minimum webapp version and fails below it', () => {
  const env = (line) => `GHCR_OWNER=x\n${line}\nWEBSITE_VERSION=1.0.0\n`;
  assert.equal(MINIMUM_WEBAPP_VERSION, '0.2.0');
  assert.equal(webappProblem(env('WEBAPP_VERSION=0.2.0')), null);
  assert.equal(webappProblem(env('WEBAPP_VERSION=0.3.1')), null);
  assert.equal(webappProblem(env('WEBAPP_VERSION=1.0.0')), null);
  assert.match(webappProblem(env('WEBAPP_VERSION=0.1.0')), /runs cadenway-webapp 0\.1\.0.*0\.2\.0/);
  assert.match(webappProblem(env('WEBAPP_VERSION=0.2.0-rc.1')), /runs cadenway-webapp/);
  assert.match(webappProblem(env('WEBAPP_VERSION=')), /no WEBAPP_VERSION/);
  assert.match(webappProblem('WEBSITE_VERSION=1.0.0\n'), /no WEBAPP_VERSION/);
  assert.match(webappProblem(env('WEBAPP_VERSION=main')), /not a version/);
  assert.equal(readWebappVersion('A=1\r\nWEBAPP_VERSION=0.2.0\r\n'), '0.2.0');
});

test('the command exits 1 with an error annotation below the minimum, and 0 otherwise', () => {
  const directory = mkdtempSync(join(tmpdir(), 'webapp-gate-'));
  try {
    const run = (content) => {
      const file = join(directory, 'versions.env');
      writeFileSync(file, content);
      return spawnSync(process.execPath, [fileURLToPath(gate), file], {
        encoding: 'utf8',
      });
    };
    const old = run('WEBAPP_VERSION=0.1.0\nSECRET_LIKE=hunter2\n');
    assert.equal(old.status, 1);
    assert.match(old.stderr, /^::error::the environment runs cadenway-webapp 0\.1\.0/);
    assert.ok(!old.stdout.includes('hunter2') && !old.stderr.includes('hunter2'), 'no other line');
    const current = run('WEBAPP_VERSION=0.2.0\n');
    assert.equal(current.status, 0);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('both deploy jobs run the gate on their environment before writing the version', () => {
  const workflow = read('.github/workflows/deploy.yml');
  assert.match(
    workflow,
    /ref: \$\{\{ github\.sha \}\}\n\s+sparse-checkout: \.github\/workflows\/deploy-webapp-gate\.mjs/,
  );
  const run = /run: &write-version \|\n([\s\S]*?)\n {2}production:/.exec(workflow)?.[1] ?? '';
  const gateAt = run.indexOf('deploy-webapp-gate.mjs "environments/$ENVIRONMENT/versions.env"');
  const writeAt = run.indexOf('write()');
  assert.ok(gateAt > 0 && gateAt < writeAt, 'the gate runs before anything is written');
  assert.match(workflow, /ENVIRONMENT: staging/);
  assert.match(workflow, /ENVIRONMENT: prod\n/);
  assert.equal(
    workflow.match(/\*gate-checkout/g)?.length,
    1,
    'production reuses the checkout step',
  );
});
