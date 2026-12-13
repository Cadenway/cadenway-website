import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { delimiter, dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const script = fileURLToPath(new URL('deploy/check-runtime-settings.sh', root));

// The settings of a production deployment: every one is accepted.
const production = {
  WEBAPP_ORIGIN: 'https://app.cadenway.com',
  API_ORIGIN: 'https://api.cadenway.com',
  UPDATES_ORIGIN: 'https://updates.cadenway.com',
  DESKTOP_ENVIRONMENT: 'production',
};

/**
 * Function posixShell
 *
 * @description
 * Finds a POSIX shell to run the start-up check with, as the image's /bin/sh does: `sh` on the
 * path, else the one Git for Windows ships.
 *
 * @returns {string | undefined} The shell, or undefined when none is found.
 */
function posixShell() {
  const candidates = ['sh'];
  const git = spawnSync('git', ['--exec-path'], { encoding: 'utf8' });
  if (process.platform === 'win32' && git.status === 0) {
    const install = resolve(git.stdout.trim(), '../../..');
    candidates.push(join(install, 'usr', 'bin', 'sh.exe'), join(install, 'bin', 'sh.exe'));
  }
  return candidates.find((shell) => spawnSync(shell, ['-c', 'exit 0']).status === 0);
}

const shell = posixShell();
const skip = shell === undefined ? 'no POSIX shell on this machine' : false;

/**
 * Function check
 *
 * @description
 * Runs the start-up check with the production settings, some replaced or removed.
 *
 * @param {Record<string, string | undefined>} overrides - Settings to replace; undefined removes.
 * @returns {{ status: number | null, stderr: string }} Exit status and error output.
 */
function check(overrides) {
  const settings = { ...production, ...overrides };
  const env = { PATH: `${dirname(shell)}${delimiter}${process.env.PATH ?? ''}` };
  for (const [name, value] of Object.entries(settings)) {
    if (value !== undefined) env[name] = value;
  }
  const { status, stderr } = spawnSync(shell, [script], { encoding: 'utf8', env });
  return { status, stderr };
}

test('the image runs the check before it renders the nginx template', () => {
  const dockerfile = read('Dockerfile');
  const copy =
    /^COPY --chmod=0755 deploy\/check-runtime-settings\.sh \/docker-entrypoint\.d\/(\S+)$/mu.exec(
      dockerfile,
    );
  assert.ok(copy, 'the check is copied executable: the entrypoint ignores other scripts');
  assert.match(copy[1], /\.sh$/u, 'the entrypoint runs *.sh scripts');
  assert.ok(
    copy[1] < '20-envsubst-on-templates.sh',
    'the check sorts before the template rendering of nginx-unprivileged',
  );
  const text = read('deploy/check-runtime-settings.sh');
  assert.ok(text.startsWith('#!/bin/sh\n'), 'the check runs with the image shell');
  assert.ok(!text.includes('\r'), 'the check keeps LF line endings');
  for (const name of Object.keys(production)) {
    assert.match(dockerfile, new RegExp(`^ENV ${name}=`, 'mu'), `${name} has a default`);
    assert.ok(text.includes(name), `the check covers ${name}`);
  }
});

test('the defaults of the image and the settings of an environment start', { skip }, () => {
  for (const settings of [
    {
      WEBAPP_ORIGIN: 'http://app.cadenway.localhost',
      API_ORIGIN: 'http://api.cadenway.localhost',
      UPDATES_ORIGIN: 'http://updates.cadenway.localhost',
      DESKTOP_ENVIRONMENT: 'production',
    },
    production,
    {
      WEBAPP_ORIGIN: 'https://app.staging.cadenway.com',
      API_ORIGIN: 'https://api.staging.cadenway.com',
      UPDATES_ORIGIN: 'https://updates.staging.cadenway.com',
      DESKTOP_ENVIRONMENT: 'staging',
    },
    {
      WEBAPP_ORIGIN: 'http://app.cadenway.localhost:8080',
      API_ORIGIN: 'http://api.cadenway.localhost:8080',
      UPDATES_ORIGIN: 'http://updates.cadenway.localhost:65535',
      DESKTOP_ENVIRONMENT: 'staging',
    },
  ]) {
    const { status, stderr } = check(settings);
    assert.equal(status, 0, `${JSON.stringify(settings)} must start: ${stderr}`);
    assert.equal(stderr, '');
  }
});

for (const name of ['WEBAPP_ORIGIN', 'API_ORIGIN', 'UPDATES_ORIGIN']) {
  test(`${name} must be a plain origin`, { skip }, () => {
    for (const value of [
      undefined,
      '',
      "https://app.cadenway.com'",
      'https://app.cadenway.com"',
      "https://app.cadenway.com';evil",
      'https://app.cadenway.com ',
      ' https://app.cadenway.com',
      'https://app .cadenway.com',
      'https://app.cadenway.com\tx',
      'https://app.cadenway.com\n',
      'https://app.cadenway.com\nhttps://app.cadenway.com',
      'https://app.cadenway.com/',
      'https://app.cadenway.com/path',
      'https://app.cadenway.com?x=1',
      'https://app.cadenway.com#x',
      'https://user@app.cadenway.com',
      'https://app.cadenway.com:',
      'https://app.cadenway.com:0',
      'https://app.cadenway.com:65536',
      'https://app.cadenway.com:8a',
      'https://App.Cadenway.com',
      'https://app.',
      'https://-app.cadenway.com',
      'https://app..cadenway.com',
      'https://${DOMAIN}',
      'ftp://app.cadenway.com',
      'javascript:alert(1)',
      'app.cadenway.com',
      '//app.cadenway.com',
    ]) {
      const { status, stderr } = check({ [name]: value });
      assert.equal(status, 1, `${name}=${JSON.stringify(value)} must be refused`);
      assert.match(stderr, new RegExp(`${name} must`), 'the message names the setting');
      assert.match(stderr, /refusing to start/u);
    }
  });
}

test('DESKTOP_ENVIRONMENT must be staging or production', { skip }, () => {
  for (const value of [undefined, '', 'prod', 'local', 'Production', 'staging ', 'production\n']) {
    const { status, stderr } = check({ DESKTOP_ENVIRONMENT: value });
    assert.equal(status, 1, `DESKTOP_ENVIRONMENT=${JSON.stringify(value)} must be refused`);
    assert.match(stderr, /DESKTOP_ENVIRONMENT must be staging or production/u);
  }
});

test('every refused setting is reported before the container stops', { skip }, () => {
  const { status, stderr } = check({
    API_ORIGIN: 'https://api.cadenway.com/v1',
    DESKTOP_ENVIRONMENT: 'prod',
  });
  assert.equal(status, 1);
  assert.match(stderr, /API_ORIGIN must/u);
  assert.match(stderr, /DESKTOP_ENVIRONMENT must/u);
  assert.doesNotMatch(stderr, /WEBAPP_ORIGIN|UPDATES_ORIGIN/u);
});
