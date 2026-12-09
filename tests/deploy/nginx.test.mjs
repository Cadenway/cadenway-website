import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const browser = 'dist/cadenway-website/browser/';
const origin = 'https://cadenway.com';
// Paths of the source locale; French serves each below /fr/ (the home page at /fr/).
const paths = ['/', '/help', '/privacy', '/terms'];
const locales = [
  { code: 'en', prefix: '', home: '/' },
  { code: 'fr', prefix: '/fr', home: '/fr/' },
];
const addressOf = ({ prefix }, path) => `${origin}${prefix}${path}`;
const fileOf = ({ prefix }, path) =>
  `${browser}${prefix.slice(1)}${prefix ? '/' : ''}${path.slice(1)}${path === '/' ? '' : '/'}index.html`;

test('nginx permanently redirects the former /aide address to /help', () => {
  const config = read('deploy/nginx.conf');
  for (const location of ['/aide', '/aide/']) {
    const block = new RegExp(`location = ${location} \\{([^}]*)\\}`).exec(config)?.[1] ?? '';
    assert.match(block, /return 301 \/help;/, `${location} must return 301 to /help`);
    assert.match(block, /absolute_redirect off;/, `${location} must redirect relatively`);
  }
});

test('nginx sends /fr to /fr/ and does not redirect any address to a locale', () => {
  const config = read('deploy/nginx.conf');
  const block = /location = \/fr \{([^}]*)\}/.exec(config)?.[1] ?? '';
  assert.match(block, /return 301 \/fr\/;/);
  assert.match(block, /absolute_redirect off;/);
  assert.doesNotMatch(config, /return 30[12] \$/, 'no locale negotiation: English is the root');
});

test('the French build is revalidated while the English root build stays immutable', () => {
  const config = read('deploy/nginx.conf');
  const french = config.indexOf('location ~* ^/fr/.+\\.(?:js|css)$ {');
  const english = config.indexOf('location ~* \\.(?:js|css)$ {');
  assert.ok(french >= 0, 'the French JS and CSS need their own location');
  assert.ok(english > french, 'the French location must come first: the first matching regex wins');
  const frenchBlock = /\{([^}]*)\}/.exec(config.slice(french))?.[1] ?? '';
  const englishBlock = /\{([^}]*)\}/.exec(config.slice(english))?.[1] ?? '';
  assert.match(frenchBlock, /add_header Cache-Control 'no-cache';/);
  assert.doesNotMatch(frenchBlock, /immutable/);
  assert.match(englishBlock, /add_header Cache-Control 'public, max-age=31536000, immutable';/);
});
for (const locale of locales) {
  for (const path of paths) {
    test(`${locale.code} prerenders ${path} with its canonical address and alternates`, () => {
      const file = new URL(fileOf(locale, path), root);
      assert.ok(existsSync(file), `${fileOf(locale, path)} must be prerendered`);
      const html = readFileSync(file, 'utf8');
      assert.match(html, new RegExp(`<html lang="${locale.code}"`));
      const canonical = addressOf(locale, path);
      assert.ok(
        html.includes(`<link rel="canonical" href="${canonical}">`),
        `canonical must be ${canonical}`,
      );
      assert.doesNotMatch(html, /ngskiphydration/i, 'the page must hydrate, not skip hydration');
      const other = locale === locales[0] ? locales[1] : locales[0];
      const languageLink =
        new RegExp(`<a[^>]*hreflang="${other.code}"[^>]*>`).exec(html)?.[0] ?? '';
      assert.ok(
        languageLink.includes(`href="${other.prefix}${path === '/' && other.prefix ? '/' : path}"`),
        `the language link must lead to ${other.prefix}${path} (found ${languageLink})`,
      );
      assert.ok(languageLink.includes(`lang="${other.code}"`));
      for (const [hreflang, target] of [
        ['en', addressOf(locales[0], path)],
        ['fr', addressOf(locales[1], path)],
        ['x-default', addressOf(locales[0], path)],
      ]) {
        assert.ok(
          html.includes(`<link rel="alternate" hreflang="${hreflang}" href="${target}">`),
          `${hreflang} alternate must be ${target}`,
        );
      }
    });
  }
}

test('the sitemap lists every prerendered address once, with both locales as alternates', () => {
  const sitemap = read('public/sitemap.xml');
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]).sort();
  const expected = locales.flatMap((locale) => paths.map((path) => addressOf(locale, path))).sort();
  assert.deepEqual(listed, expected);
  assert.equal([...sitemap.matchAll(/hreflang="x-default"/g)].length, expected.length);
});

test('the former /aide address is not prerendered in any locale', () => {
  for (const path of ['aide', 'fr/aide']) {
    assert.ok(!existsSync(new URL(`${browser}${path}`, root)), `/${path} must not be prerendered`);
  }
});
