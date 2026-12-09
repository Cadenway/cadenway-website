import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const browser = 'dist/cadenway-website/browser/';

test('nginx permanently redirects the former /aide address to /help', () => {
  const config = read('deploy/nginx.conf');
  for (const location of ['/aide', '/aide/']) {
    const block = new RegExp(`location = ${location} \\{([^}]*)\\}`).exec(config)?.[1] ?? '';
    assert.match(block, /return 301 \/help;/, `${location} must return 301 to /help`);
    assert.match(block, /absolute_redirect off;/, `${location} must redirect relatively`);
  }
});

test('the build prerenders the public pages and keeps /help canonical', () => {
  for (const path of ['help', 'privacy', 'terms']) {
    const file = new URL(`${browser}${path}/index.html`, root);
    assert.ok(existsSync(file), `${fileURLToPath(file)} must be prerendered`);
    assert.match(
      readFileSync(file, 'utf8'),
      new RegExp(`<link rel="canonical" href="https://cadenway.com/${path}">`),
    );
  }
  assert.ok(!existsSync(new URL(`${browser}aide`, root)), '/aide must not be prerendered');
});
