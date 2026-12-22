import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const browser = 'dist/cadenway-website/browser/';
const origin = 'https://cadenway.com';
// Paths of a page without its locale segment; each locale serves them below its own segment.
const paths = ['/', '/help', '/privacy', '/terms'];
const locales = [
  { code: 'en', prefix: '/en', home: '/en/' },
  { code: 'fr', prefix: '/fr', home: '/fr/' },
];
const addressOf = ({ prefix }, path) => `${origin}${prefix}${path}`;
const fileOf = ({ prefix }, path) =>
  `${browser}${prefix.slice(1)}${prefix ? '/' : ''}${path.slice(1)}${path === '/' ? '' : '/'}index.html`;

test('nginx permanently redirects the former root and /aide addresses below /en/', () => {
  const config = read('deploy/nginx.conf.template');
  const aide = /location ~ \^\/aide\/\?\$ \{([^}]*)\}/.exec(config)?.[1] ?? '';
  assert.match(aide, /return 301 \/en\/help\$is_args\$args;/, '/aide and /aide/ lead to /en/help');
  const legacy = /location \/ \{([^}]*)\}/.exec(config)?.[1] ?? '';
  assert.match(
    legacy,
    /return 301 \/en\$request_uri;/,
    'every other address without a segment moves below /en/, query kept',
  );
  for (const block of [aide, legacy]) {
    assert.match(
      block,
      /add_header Cache-Control 'max-age=86400' always;/,
      'a rollback is reached within a day',
    );
  }
  assert.match(config, /^ {2}absolute_redirect off;$/mu, 'redirects stay relative behind Traefik');
  for (const segment of ['en', 'fr']) {
    const block = new RegExp(`location = /${segment} \\{([^}]*)\\}`).exec(config)?.[1] ?? '';
    assert.match(block, new RegExp(`return 301 /${segment}/\\$is_args\\$args;`), `/${segment}`);
  }
});

test('nginx chooses the locale of the bare root like the web application, never cached', async () => {
  const config = read('deploy/nginx.conf.template');
  assert.match(
    config,
    /^js_import locale_redirect from \/etc\/nginx\/njs\/locale-redirect\.mjs;$/mu,
  );
  assert.match(config, /^js_set \$cw_locale_target locale_redirect\.target;$/mu);
  assert.match(config, /^js_set \$cw_locale_cookie locale_redirect\.cookie;$/mu);
  const block = /location = \/ \{([^}]*)\}/.exec(config)?.[1] ?? '';
  assert.match(block, /return 302 \$cw_locale_target;/);
  assert.match(block, /add_header Vary 'Accept-Language, Cookie' always;/);
  assert.match(block, /add_header Cache-Control 'no-store' always;/);
  assert.match(block, /add_header Set-Cookie \$cw_locale_cookie always;/);
  assert.match(read('deploy/nginx-main.conf'), /^load_module modules\/ngx_http_js_module\.so;$/mu);
  const dockerfile = read('Dockerfile');
  assert.match(dockerfile, /COPY deploy\/nginx-main\.conf \/etc\/nginx\/nginx\.conf/);
  assert.match(
    dockerfile,
    /COPY deploy\/locale-redirect\.mjs \/etc\/nginx\/njs\/locale-redirect\.mjs/,
  );

  const { default: redirect } = await import(new URL('deploy/locale-redirect.mjs', root).href);
  const request = (requestUri, cookie, language, proto) => ({
    variables: { request_uri: requestUri, cookie_cw_locale: cookie, scheme: 'http' },
    headersIn: { 'Accept-Language': language, 'X-Forwarded-Proto': proto },
  });
  for (const [requestUri, cookie, language, target] of [
    ['/', undefined, undefined, '/en/'],
    ['/', undefined, 'fr-FR,fr;q=0.9,en;q=0.8', '/fr/'],
    ['/', 'en', 'fr-FR', '/en/'],
    ['/?lang=fr&ref=mail', 'en', 'en', '/fr/?ref=mail'],
    ['/', 'de', 'de-DE', '/en/'],
  ]) {
    assert.equal(redirect.target(request(requestUri, cookie, language)), target, requestUri);
  }
  assert.equal(redirect.cookie(request('/', undefined, undefined)), '');

  const pageCookie = /map \$request_uri \$cw_page_cookie \{\s*"~([^"]+)" "([^"]+)";/.exec(config);
  assert.ok(pageCookie, 'every page remembers its locale');
  assert.equal(
    pageCookie[2],
    'cw_locale=$cw_page_locale; Path=/; Max-Age=31536000; SameSite=Lax$cw_cookie_secure',
  );
  const page = new RegExp(pageCookie[1].replace('(?<cw_page_locale>', '(?<locale>'));
  for (const [address, locale] of [
    ['/en/', 'en'],
    ['/fr/help', 'fr'],
    ['/en/privacy?ref=newsletter', 'en'],
    ['/fr/help/', 'fr'],
  ]) {
    assert.equal(page.exec(address)?.groups?.locale, locale, address);
  }
  for (const address of ['/', '/help', '/en/main-abc.js', '/fr/media/inter.woff2', '/de/']) {
    assert.equal(page.test(address), false, address);
  }
  const pages = /location ~ \^\/\(\?:en\|fr\)\/ \{([^}]*)\}/.exec(config)?.[1] ?? '';
  assert.match(pages, /add_header Set-Cookie \$cw_page_cookie;/);
  assert.equal(
    redirect.cookie(request('/?lang=fr', undefined, undefined, 'https')),
    'cw_locale=fr; Path=/; Max-Age=31536000; SameSite=Lax; Secure',
  );
});

test('nginx compresses every kind of text file the site serves, behind any proxy', () => {
  const config = read('deploy/nginx-main.conf');
  assert.match(config, /^ {4}gzip +on;$/mu);
  assert.match(config, /^ {4}gzip_vary +on;$/mu, 'shared caches keep both versions apart');
  assert.match(config, /^ {4}gzip_proxied +any;$/mu, 'Traefik adds a Via header');
  const types = /gzip_types\s+([^;]+);/.exec(config)?.[1]?.split(/\s+/u) ?? [];
  // nginx always compresses text/html and warns when the list repeats it.
  assert.ok(!types.includes('text/html'));
  for (const type of ['text/css', 'application/javascript', 'image/svg+xml', 'text/plain']) {
    assert.ok(types.includes(type), type);
  }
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

test('nginx swaps the local desktop update feed origin for UPDATES_ORIGIN in every HTML page', () => {
  const config = read('deploy/nginx.conf.template');
  const search = /sub_filter '([^']+)' '\$\{UPDATES_ORIGIN\}';/.exec(config)?.[1];
  assert.equal(search, 'http://updates.cadenway.localhost');
  assert.ok(
    read('src/index.html').includes(`<meta name="cw-updates-origin" content="${search}" />`),
    'index.html must carry the feed origin the server looks for',
  );
  assert.ok(
    read(
      'src/app/features/home/data-access/desktop-release-feed/desktop-release-feed.service.ts',
    ).includes(`UPDATES_ORIGIN_DEFAULT: string = '${search}'`),
    'the feed reader falls back to the same local feed',
  );
  assert.match(read('Dockerfile'), /ENV UPDATES_ORIGIN=http:\/\/updates\.cadenway\.localhost/);
  assert.match(
    read('deploy/compose.yaml'),
    /UPDATES_ORIGIN: \$\{PUBLIC_SCHEME:-https\}:\/\/updates\.\$\{DOMAIN\}\$\{TRAEFIK_HTTP_PORT:\+:\$\{TRAEFIK_HTTP_PORT\}\}/,
  );
});

test('nginx swaps the expected desktop environment for DESKTOP_ENVIRONMENT in every HTML page', () => {
  const config = read('deploy/nginx.conf.template');
  const swap = /sub_filter '([^']+)' '([^']+)';/g;
  const rule = [...config.matchAll(swap)].find(([, , to]) => to.includes('${DESKTOP_ENVIRONMENT}'));
  assert.ok(rule, 'a sub_filter must write ${DESKTOP_ENVIRONMENT}');
  const [, search, replacement] = rule;
  assert.equal(search, '<meta name="cw-desktop-environment" content="production">');
  assert.equal(
    replacement,
    '<meta name="cw-desktop-environment" content="${DESKTOP_ENVIRONMENT}">',
    'only the content of the tag changes',
  );
  assert.ok(
    read('src/index.html').includes('<meta name="cw-desktop-environment" content="production" />'),
    'index.html must carry the tag the server looks for',
  );
  assert.ok(
    read(
      'src/app/features/home/data-access/desktop-release-feed/desktop-release-feed.service.ts',
    ).includes(`DESKTOP_ENVIRONMENT_DEFAULT: DesktopEnvironment = 'production'`),
    'the feed reader expects the same environment without the tag',
  );
  for (const locale of locales) {
    for (const path of paths) {
      assert.ok(
        read(fileOf(locale, path)).includes(search),
        `${fileOf(locale, path)} must carry the tag exactly as the server looks for it`,
      );
    }
  }
  assert.match(read('Dockerfile'), /^ENV DESKTOP_ENVIRONMENT=production$/mu);
  assert.match(
    read('deploy/compose.yaml'),
    /^ {6}DESKTOP_ENVIRONMENT: \$\{DESKTOP_ENVIRONMENT:-production\}$/mu,
  );
});

test('the locale builds take their base href from the sub path, never from a build option', () => {
  const build = JSON.parse(read('angular.json')).projects['cadenway-website'].architect.build;
  assert.equal(build.options.baseHref, undefined);
  for (const [name, configuration] of Object.entries(build.configurations)) {
    assert.equal(
      configuration.baseHref !== undefined,
      name.endsWith('-dev-server'),
      `only the dev server configuration sets a base href (${name})`,
    );
  }
});
test('the French build is revalidated while the English build stays immutable', () => {
  const config = read('deploy/nginx.conf.template');
  const french = config.indexOf('location ~* ^/fr/.+\\.(?:js|css)$ {');
  const english = config.indexOf('location ~* ^/en/.+\\.(?:js|css)$ {');
  assert.ok(french >= 0, 'the French JS and CSS need their own location');
  assert.ok(english > french, 'the French location must come first: the first matching regex wins');
  const frenchBlock = /\{([^}]*)\}/.exec(config.slice(french))?.[1] ?? '';
  const englishBlock = /\{([^}]*)\}/.exec(config.slice(english))?.[1] ?? '';
  assert.match(frenchBlock, /add_header Cache-Control 'no-cache';/);
  assert.doesNotMatch(frenchBlock, /immutable/);
  assert.match(englishBlock, /add_header Cache-Control 'public, max-age=31536000, immutable';/);
});
test('the unhashed lazy stylesheet is revalidated in both builds, ahead of the immutable rule', () => {
  const config = read('deploy/nginx.conf.template');
  const lazy = config.indexOf('location ~* ^/(?:en|fr)/lazy-bricks\\.css$ {');
  const english = config.indexOf('location ~* ^/en/.+\\.(?:js|css)$ {');
  assert.ok(lazy >= 0, 'lazy-bricks.css needs its own location');
  assert.ok(english > lazy, 'it must come before the immutable English location');
  const block = /\{([^}]*)\}/.exec(config.slice(lazy))?.[1] ?? '';
  assert.match(block, /add_header Cache-Control 'no-cache';/);
  assert.doesNotMatch(block, /immutable/);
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

// The not-found page of each locale, prerendered at /404 and served by nginx as the error page. The
// titles come from the catalogs, so a wording change in a catalog alone keeps this test true.
const notFoundTitle = (catalog) =>
  JSON.parse(read(catalog)).translations['not-found.page.meta-title'];
const notFound = [
  {
    ...locales[0],
    file: `${browser}en/404/index.html`,
    title: notFoundTitle('src/locale/messages.json'),
  },
  {
    ...locales[1],
    file: `${browser}fr/404/index.html`,
    title: notFoundTitle('src/locale/messages.fr.json'),
  },
];

test('nginx redirects the index.html alias of a page to its route, query kept', () => {
  const config = read('deploy/nginx.conf.template');
  const rule =
    /if \(\$request_uri ~ "([^"]+)"\) \{\s*return 301 \$alias_route\$alias_query;\s*\}/.exec(
      config,
    );
  assert.ok(rule, 'the redirect tests the address asked for, never an internal redirect');
  assert.match(
    config,
    /^ {2}absolute_redirect off;$/mu,
    'the redirect stays relative behind Traefik',
  );
  const alias = new RegExp(
    rule[1].replace('(?<alias_route>', '(?<route>').replace('(?<alias_query>', '(?<query>'),
  );
  for (const [address, route, query] of [
    ['/en/index.html', '/en/', undefined],
    ['/en/help/index.html', '/en/help/', undefined],
    ['/fr/help/index.html?source=email', '/fr/help/', '?source=email'],
  ]) {
    const groups = alias.exec(address)?.groups;
    assert.equal(groups?.route, route, address);
    assert.equal(groups?.query, query, address);
  }
  for (const address of ['/help', '/fr/', '/index.htmlx', '/help?file=index.html']) {
    assert.equal(alias.test(address), false, address);
  }
});

/**
 * Function notFoundConfig
 *
 * @description
 * Reads the parts of the nginx template that choose and serve the not-found page.
 *
 * @returns {{ config: string, map: Map<string, string>, internal: RegExp, block: string }} The
 *   template, the entries of the `$not_found_page` map, the internal location's pattern and body.
 */
function notFoundConfig() {
  const config = read('deploy/nginx.conf.template');
  const body = /map \$uri \$not_found_page \{([^}]*)\}/.exec(config)?.[1] ?? '';
  const map = new Map(
    [...body.matchAll(/^\s*(\S+)\s+(\S+);$/gmu)].map(([, key, value]) => [key, value]),
  );
  const location = /location ~ (\S+) \{([^}]*)\}/.exec(
    config.slice(config.indexOf('error_page 404')),
  );
  return {
    config,
    map,
    internal: new RegExp(location?.[1] ?? '(?!)'),
    block: location?.[2] ?? '',
  };
}

/**
 * Function notFoundPageFor
 *
 * @description
 * Resolves the `$not_found_page` map of the template for a request path, as nginx does: the first
 * matching regular expression, else the default.
 *
 * @param {Map<string, string>} map - Entries of the map.
 * @param {string} path - Normalized request path (`$uri`).
 * @returns {string | undefined} The page served for that path.
 */
function notFoundPageFor(map, path) {
  for (const [key, value] of map) {
    if (key.startsWith('~') && new RegExp(key.slice(1)).test(path)) return value;
  }
  return map.get('default');
}

test('nginx answers an unknown address with the 404 status and the page of its locale', () => {
  const { config, map, internal, block } = notFoundConfig();
  const server = config.slice(config.indexOf('server {'));
  assert.match(
    server,
    /^ {2}error_page 404 \$not_found_page;$/mu,
    'error_page applies to the whole server and keeps the 404 status (no `=` code)',
  );
  assert.ok(
    config.indexOf('sub_filter ') < config.indexOf('location '),
    'the web application origin is swapped at server level, so in the not-found page too',
  );
  for (const [path, page] of [
    ['/en/unknown', '/en/404/index.html'],
    ['/en/a/b/c', '/en/404/index.html'],
    ['/en/frog', '/en/404/index.html'],
    ['/en/missing.js', '/en/404/index.html'],
    ['/fr/unknown', '/fr/404/index.html'],
    ['/fr/a/b', '/fr/404/index.html'],
    ['/fr/missing.css', '/fr/404/index.html'],
  ]) {
    assert.equal(notFoundPageFor(map, path), page, `${path} must be answered with ${page}`);
  }
  assert.match(block, /^\s*internal;$/mu, 'the not-found pages are served as error pages only');
  assert.match(
    block,
    /add_header Cache-Control 'no-cache' always;/,
    'a 404 response needs `always` to carry the header',
  );
  for (const page of map.values()) {
    assert.ok(internal.test(page), `${page} must be served by the internal location`);
  }
  for (const path of ['/en/404', '/en/404/', '/fr/404', '/fr/404/']) {
    assert.ok(internal.test(path), `a direct request to ${path} must answer 404`);
  }
  const location = /location ~ \^\/\(\?:en\|fr\)\/ \{([^}]*)\}/.exec(config)?.[1] ?? '';
  assert.match(location, /try_files \$uri \$uri\/index\.html =404;/);
});

test('nginx still answers every real page itself, never through the not-found page', () => {
  const { internal } = notFoundConfig();
  for (const locale of locales) {
    for (const path of paths) {
      const address = `${locale.prefix}${path}`;
      assert.ok(!internal.test(address), `${address} must not reach the not-found location`);
      assert.ok(existsSync(new URL(fileOf(locale, path), root)), `${address} must be a file`);
    }
  }
});

for (const page of notFound) {
  test(`${page.code} prerenders the not-found page, marked noindex, with its links`, () => {
    const file = new URL(page.file, root);
    assert.ok(existsSync(file), `${page.file} must be prerendered`);
    const html = readFileSync(file, 'utf8');
    assert.match(html, new RegExp(`<html lang="${page.code}"`));
    assert.ok(html.includes(`<title>${page.title}</title>`), `the title must be ${page.title}`);
    assert.ok(html.includes('<meta name="robots" content="noindex">'), 'the page is noindex');
    assert.ok(html.includes(`<base href="${page.prefix}/">`), 'the base href is the sub path');
    assert.equal([...html.matchAll(/<h1[\s>]/gu)].length, 1, 'the page has one h1');
    const main = /<main[^>]*>([\s\S]*)<\/main>/u.exec(html)?.[1] ?? '';
    const links = [...main.matchAll(/<a [^>]*href="([^"]+)"/gu)].map(([, href]) => href);
    assert.deepEqual(links, [page.home, `${page.prefix}/help`]);
    assert.doesNotMatch(html, /ngskiphydration/i, 'the page must hydrate, not skip hydration');
  });
}

test('the sitemap lists every prerendered address once, with both locales as alternates', () => {
  const sitemap = read('public/sitemap.xml');
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]).sort();
  const expected = locales.flatMap((locale) => paths.map((path) => addressOf(locale, path))).sort();
  assert.deepEqual(listed, expected);
  assert.equal([...sitemap.matchAll(/hreflang="x-default"/g)].length, expected.length);
});

test('the image serves robots.txt and the sitemap at the site root, from the English build', () => {
  const dockerfile = read('Dockerfile');
  assert.match(
    dockerfile,
    /mv dist\/cadenway-website\/browser\/en\/sitemap\.xml dist\/cadenway-website\/browser\/en\/robots\.txt dist\/cadenway-website\/browser\//,
  );
  assert.match(read('public/robots.txt'), /^Sitemap: https:\/\/cadenway\.com\/sitemap\.xml$/mu);
  const config = read('deploy/nginx.conf.template');
  for (const file of ['robots.txt', 'sitemap.xml']) {
    assert.match(config, new RegExp(`location = /${file.replace('.', '\\.')} \\{`), file);
  }
});

test('the former /aide address is not prerendered in any locale', () => {
  for (const path of ['aide', 'en/aide', 'fr/aide']) {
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
