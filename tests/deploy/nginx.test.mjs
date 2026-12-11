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
  const config = read('deploy/nginx.conf.template');
  for (const location of ['/aide', '/aide/']) {
    const block = new RegExp(`location = ${location} \\{([^}]*)\\}`).exec(config)?.[1] ?? '';
    assert.match(block, /return 301 \/help;/, `${location} must return 301 to /help`);
    assert.match(block, /absolute_redirect off;/, `${location} must redirect relatively`);
  }
});

test('nginx sends /fr to /fr/ and does not redirect any address to a locale', () => {
  const config = read('deploy/nginx.conf.template');
  const block = /location = \/fr \{([^}]*)\}/.exec(config)?.[1] ?? '';
  assert.match(block, /return 301 \/fr\/;/);
  assert.match(block, /absolute_redirect off;/);
  assert.doesNotMatch(config, /return 30[12] \$/, 'no locale negotiation: English is the root');
});

test('nginx swaps the local web application origin for WEBAPP_ORIGIN in every HTML page', () => {
  const config = read('deploy/nginx.conf.template');
  const search = /sub_filter '([^']+)' '\$\{WEBAPP_ORIGIN\}';/.exec(config)?.[1];
  assert.ok(search, 'sub_filter must replace a fixed origin by ${WEBAPP_ORIGIN}');
  assert.match(config, /sub_filter_once off;/, 'every occurrence must be replaced');
  assert.doesNotMatch(config, /sub_filter_types/, 'only text/html, the default, is rewritten');

  const html = read('src/index.html');
  assert.ok(
    html.includes(`<meta name="cw-webapp-origin" content="${search}" />`),
    'index.html must carry the origin the server looks for',
  );

  const dockerfile = read('Dockerfile');
  assert.match(dockerfile, /ENV WEBAPP_ORIGIN=http:\/\/app\.cadenway\.localhost/);
  assert.match(
    dockerfile,
    /COPY deploy\/nginx\.conf\.template \/etc\/nginx\/templates\/default\.conf\.template/,
  );

  const compose = read('deploy/compose.yaml');
  assert.match(
    compose,
    /WEBAPP_ORIGIN: \$\{PUBLIC_SCHEME:-https\}:\/\/app\.\$\{DOMAIN\}\$\{TRAEFIK_HTTP_PORT:\+:\$\{TRAEFIK_HTTP_PORT\}\}/,
  );
});

test('nginx swaps the local API gateway origin for API_ORIGIN in every HTML page', () => {
  const config = read('deploy/nginx.conf.template');
  const search = /sub_filter '([^']+)' '\$\{API_ORIGIN\}';/.exec(config)?.[1];
  assert.equal(search, 'http://api.cadenway.localhost');
  assert.ok(
    read('src/index.html').includes(`<meta name="cw-api-origin" content="${search}" />`),
    'index.html must carry the gateway origin the server looks for',
  );
  assert.ok(
    read('src/app/core/api/interceptors/site-api/site-api.interceptor.ts').includes(
      `API_ORIGIN_DEFAULT: string = '${search}'`,
    ),
    'the interceptor falls back to the same local gateway',
  );
  assert.match(read('Dockerfile'), /ENV API_ORIGIN=http:\/\/api\.cadenway\.localhost/);
  assert.match(
    read('deploy/compose.yaml'),
    /API_ORIGIN: \$\{PUBLIC_SCHEME:-https\}:\/\/api\.\$\{DOMAIN\}\$\{TRAEFIK_HTTP_PORT:\+:\$\{TRAEFIK_HTTP_PORT\}\}/,
  );
});

test('the locale builds take their base href from the sub path, never from a build option', () => {
  const build = JSON.parse(read('angular.json')).projects['cadenway-website'].architect.build;
  assert.equal(build.options.baseHref, undefined);
  for (const [name, configuration] of Object.entries(build.configurations)) {
    assert.equal(
      configuration.baseHref !== undefined,
      name === 'fr-dev-server',
      `only the dev server configuration sets a base href (${name})`,
    );
  }
});
test('the French build is revalidated while the English root build stays immutable', () => {
  const config = read('deploy/nginx.conf.template');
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
      assert.ok(
        html.includes(`<base href="${locale.prefix}/">`),
        `the base href must be ${locale.prefix}/ (the sub path alone)`,
      );
      if (['/', '/help'].includes(path)) {
        assert.ok(
          html.includes('href="http://app.cadenway.localhost/'),
          'the sign-in link carries the origin nginx replaces',
        );
      }
      assert.ok(!html.includes('app.cadenway.com'), 'no production origin is built in');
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

test('every prerendered page preloads the built Latin Inter face its stylesheet declares', () => {
  for (const locale of locales) {
    const directory = `${browser}${locale.prefix ? `${locale.prefix.slice(1)}/` : ''}`;
    const home = read(`${directory}index.html`);
    const stylesheet = /<link rel="stylesheet" href="(styles-[^"]+\.css)"/.exec(home)?.[1];
    assert.ok(stylesheet, `${directory}index.html must link its stylesheet`);
    const css = read(`${directory}${stylesheet}`);
    // The stylesheet and the pages sit in the same directory, so `./media/x` and `media/x` name the
    // same file.
    const face = /src:url\("?(?:\.\/)?(media\/inter-latin-opsz-normal[^")]*\.woff2)"?\)/.exec(
      css,
    )?.[1];
    assert.ok(face, `${directory}${stylesheet} must declare the Latin Inter face`);
    assert.ok(existsSync(new URL(`${directory}${face}`, root)), `${directory}${face} must exist`);
    for (const path of paths) {
      const html = read(fileOf(locale, path));
      const preloads = [...html.matchAll(/<link rel="preload" href="([^"]+)" as="font"[^>]*>/g)];
      assert.deepEqual(
        preloads.map(([, href]) => href.replace(/^\.\//u, '')),
        [face],
        `${fileOf(locale, path)} must preload ${face} once`,
      );
      assert.match(preloads[0][0], /crossorigin/, 'a font preload is fetched in CORS mode');
    }
  }
});
