# Architecture and ownership

[Documentation index](README.md) · [Repository instructions](../AGENTS.md)

## Status

The Angular build prerenders the home, help, privacy and terms routes in English (below `/en/`) and
in French (below `/fr/`), plus the not-found page at `/404` in each locale. Privacy and
terms carry the full text of the mockup's `Legal.dc.html`, with bracketed placeholders (company
name, data protection officer, retention periods, hosting provider, processors, governing law and
the like) that approved values replace before launch. The help page holds the contact form; the
newsletter form is still pending.

## Locales

English is the source copy, written with `$localize` or `i18n` attributes and `@@feature.area.key`
ids. `src/locale/messages.json` is extracted with `pnpm i18n:extract`; `src/locale/messages.fr.json`
holds the mockup's French wording, word for word. `ng build` produces both locales in
`dist/cadenway-website/browser/en/` and `dist/cadenway-website/browser/fr/`: each locale is served
below its own segment, as in the web application. The page metadata service sets the canonical
address and the `hreflang` alternates of each locale (`x-default` is the English address), and
`public/sitemap.xml` lists every address of both locales with its alternates.

The static server (`deploy/nginx.conf.template`) serves each prerendered file as is and redirects
every address without a locale segment:

- The bare root (`/`) answers `302` to `/en/` or `/fr/`, chosen like the web application's root:
  a supported `lang` query parameter, else the `cw_locale` cookie, else the best `Accept-Language`
  language, else English. `deploy/locale-redirect.mjs` is the same njs module as the web
  application's, loaded by `deploy/nginx-main.conf`; the answer is `no-store` with
  `Vary: Accept-Language, Cookie`, and a `?lang=` choice is remembered in the cookie. Every page
  the server sends below a segment also sets the cookie to its locale, so the root reopens the
  language last read, the footer's language link included, with or without JavaScript (the web
  application writes it from its language switch instead). The browser keeps the fragment (`/#pricing` opens `/<locale>/#pricing`).
- Every other address without a segment, from the time English was served at the root (`/help`,
  `/privacy`, `/terms`, and the web application's legal links, which carry no locale), answers a
  permanent `301` to the same address below `/en/`, query kept. The former `/aide` and `/aide/`
  answer `301` to `/en/help`. `/en` and `/fr` gain their trailing slash.

The image build moves the English build's `robots.txt` and `sitemap.xml` to the site root and drops
the other copies. The French JavaScript and CSS keep their file names when only the catalog changes,
so the server revalidates them (`no-cache`) instead of caching them as immutable like the English
build. An unknown address below a segment answers the 404 status with the prerendered not-found page
of its locale (`/fr/404/index.html` below `/fr/`, `/en/404/index.html` elsewhere) through
`error_page`, so the `sub_filter` of the web application origin applies to it too; `/en/404` and
`/fr/404` themselves answer 404 as well. The page carries `<meta name="robots" content="noindex">`,
set by the page metadata service, and stays out of the sitemap; in the browser a router wildcard
shows it for an unknown link. Every page footer carries a language link to the same page in the
other locale, named in its own language with `lang` and `hreflang` (`Français` in English, `English`
in French). The name comes from the platform (`Intl.DisplayNames`), not from a catalog or a literal.
The base href of each build is its sub path alone (`/en/`, `/fr/`): only the `en-dev-server` and
`fr-dev-server` configurations set `baseHref`, because `ng serve` has no sub path to apply, while a
build that also set it would prefix the sub path twice (`/fr/fr/`).

## Web application origin

The sign-in links open the web application of the same environment, so the origin cannot be fixed
at build time: one image serves local, staging and production. The build carries a local
placeholder origin (`http://app.cadenway.localhost`, the `cw-webapp-origin` meta tag of
`src/index.html`) and the `WebappLinks` service builds every link from that tag. At start-up the
image renders `deploy/nginx.conf.template` with the `WEBAPP_ORIGIN` environment variable
(nginx-unprivileged runs `envsubst` on `/etc/nginx/templates`), and `sub_filter` with
`sub_filter_once off` replaces the placeholder in every HTML response. The prerendered HTML is
therefore correct without JavaScript, and hydration finds the same address. `deploy/compose.yaml`
sets `WEBAPP_ORIGIN` to `${PUBLIC_SCHEME:-https}://app.${DOMAIN}`, the host the webapp is served
on in each environment, followed by `:${TRAEFIK_HTTP_PORT}` when a local stack runs Traefik on a
port other than 80 (empty in staging and production); the image defaults to the local stack.

## API gateway origin

The contact form posts to the public contact route of the API gateway of the same environment
(`api.<domain>`), on another origin than the site. The build carries the local gateway
(`http://api.cadenway.localhost`, the `cw-api-origin` meta tag of `src/index.html`);
`siteApiInterceptor` (`src/app/core/api`) sends the relative `/v1/` requests of
`@cadenway/api-client` there, without credentials, and the image swaps the tag with `API_ORIGIN`
like `WEBAPP_ORIGIN`. `deploy/compose.yaml` sets `API_ORIGIN` to
`${PUBLIC_SCHEME:-https}://api.${DOMAIN}`, with the local Traefik port when one is set; the gateway's
`ALLOWED_ORIGINS` must list the site's origin (`${PUBLIC_SCHEME:-https}://${DOMAIN}`), as the
staging definition and the local stack of cadenway-ops already do for the default ports. A local
stack on another Traefik port (`TRAEFIK_HTTP_PORT`) sends that port in the `Origin` header, which the
local allowlist of cadenway-ops does not list yet, so the form fails there until it does.

The contact form needs a backend that accepts it before the site ships to an environment: the API
gateway and the notification service at `0.4.0` or later (the first versions with the public
contact route), and `SITE_CONTACT_SUPPORT_ADDRESS` set for the notification service, which refuses
submissions without it. The release declares both floors (`# cadenway.requires-api-gateway: 0.4.0`
and `# cadenway.requires-notification-service: 0.4.0` in `deploy/compose.yaml`), which the deploy
gate below enforces like the webapp floor; it cannot read the support address, so check it and send
a test message there before the first deploy of a release with the form.

## Desktop update feed origin

The home page's Download section links the installers of the desktop application version the
environment offers. It reads that version from the feed the installed applications read,
`<updates>/desktop/update.json` (the `desktop-updates` service of cadenway-ops, `updates.<domain>`),
in the browser only, once the section comes into view: the prerendered page links every button to
the latest release on GitHub and never depends on the feed. The build carries the local feed
(`http://updates.cadenway.localhost`, the `cw-updates-origin` meta tag of `src/index.html`);
`DesktopReleaseFeed` (`src/app/features/home/data-access`) reads it, and the image swaps the tag
with `UPDATES_ORIGIN` like `WEBAPP_ORIGIN`. `deploy/compose.yaml` sets `UPDATES_ORIGIN` to
`${PUBLIC_SCHEME:-https}://updates.${DOMAIN}`, with the local Traefik port when one is set.

The request is a simple cross-origin `GET` (no credentials, no custom header, so no preflight), so
the feed must answer `Access-Control-Allow-Origin` with the site's origin
(`${PUBLIC_SCHEME:-https}://${DOMAIN}`) or `*`; the feed is public. Until it does, browsers refuse
the answer and the section keeps the links to the latest release on GitHub, as it does for no
manifest (`204`), an error status, an invalid manifest, no answer within 8 seconds or no network.
The manifest is checked strictly: a `major.minor.patch` version; the four updater platforms the
release workflow writes (`darwin-aarch64`, `darwin-x86_64`, `windows-x86_64`, `linux-x86_64`), each
with its exact package (`….app.tar.gz`, `…-setup.exe`, `….AppImage`); and every entry, a platform
the page does not know included, a signed asset of
`https://github.com/Cadenway/cadenway-desktop/releases/download/v<version>/` named
`cadenway-desktop-<environment>-<version>-…` for the environment the page expects. An extra platform
that passes is ignored, one that does not refuses the whole manifest. The installer addresses are
built from that version and environment with the release names of cadenway-desktop
(`cadenway-desktop-<environment>-<version>-<platform>.<ext>`, `PLATFORMS` of its
`.github/workflows/release-assets.mjs`), since the manifest names updater packages rather than
installers. The site sends no Content Security Policy today; one that does must allow
`updates.<domain>` in `connect-src`.

The environment the page expects never comes from the manifest, so a staging manifest served on a
production feed cannot put staging installers on the production site: the build carries
`production` (the `cw-desktop-environment` meta tag of `src/index.html`), and the image swaps the
whole tag with `DESKTOP_ENVIRONMENT` (`staging` or `production`). `deploy/compose.yaml` passes
`${DESKTOP_ENVIRONMENT:-production}`: the `ENVIRONMENT` of cadenway-ops names its environments
`staging`, `prod` and `local`, which Compose cannot map, so a staging environment sets
`DESKTOP_ENVIRONMENT=staging` itself, and the local stack, whose feed serves the staging manifest,
does too. Until it does, that site expects production builds and keeps the links to the latest
release on GitHub.

## Runtime settings check

The image writes `WEBAPP_ORIGIN`, `API_ORIGIN`, `UPDATES_ORIGIN` and `DESKTOP_ENVIRONMENT` into its
nginx configuration and, through `sub_filter`, into every HTML page, so it checks them at start-up
before rendering the template: `deploy/check-runtime-settings.sh`, copied executable into
`/docker-entrypoint.d/` under a name that runs before the `envsubst` step of nginx-unprivileged. Each
origin must be `http://` or `https://`, a host name in lowercase letters, digits, hyphens and dots,
and an optional port from 1 to 65535, with nothing else (no path, query, credentials, quote or white
space); `DESKTOP_ENVIRONMENT` must be `staging` or `production`. The script lists every refused
setting on standard error and exits with status 1, which stops the container before nginx starts.
`tests/deploy/runtime-settings.test.mjs` runs it with accepted and refused values.

## Browser storage, consent and accessibility settings

The site stores only what it needs to work, exempt from consent under CNIL guidance: the
`cw_locale` cookie (nginx), and in the local storage the theme (`cadenway-theme`), the
accessibility settings (`cadenway-accessibility`) and, once given, the cookie consent
(`cadenway-consent`). `NECESSARY_STORAGE_ITEMS` (`src/app/core/consent`) lists them for the cookie
preferences, opened by the footer's Cookies link; a new item goes there and in section 8 of the
privacy policy.

A non-essential cookie or tracker is declared in `OPTIONAL_CONSENT_CATEGORIES`, with a raised
`CONSENT_POLICY_VERSION`, and its code loads nothing until `SiteConsent.granted(id)` answers true;
it stops and clears what it set when that signal turns false. Each choice holds for six calendar
months (UTC) from the instant the visitor made it, ending on the target month's last day when it
lacks the starting day (31 August ends on 28 or 29 February) (`decidedAtBy`; a save stamps only the categories edited,
accepted or rejected, so it never extends an untouched grant), and an answer for one policy
version; once its oldest choice expires the whole answer counts as none, every category refused
and the banner back. A page left open drops it at its deadline (a timer, checked again when the
page shows), so `granted` turns false without a reload. A tab never removes a stored answer it
cannot read: it may come from a newer policy version saved by another tab, so it only counts as
no answer. A save that finds, under the lock, an answer to a later policy than its own
`CONSENT_POLICY_VERSION` writes and removes nothing: every category is refused in that tab only,
and the banner and the preferences ask the visitor to reload the page. A save records only the categories the visitor changed,
on top of the stored answer read under the lock, which is the authority for every untouched
category (no clock comparison), so a withdrawal stored by another tab survives. The read, merge and write
of a save run under the `cw-consent` Web Locks lock (`CONSENT_LOCK_NAME`), so two tabs saving at
once take turns. Every browser the site targets has offered that API since 2022; where it is
missing (an insecure context, an older browser) or the browser refuses the lock, a save could
interleave with another tab's, so the privacy-safe route applies: no save writes or removes the
consent key without the lock. `grantsStorable` is false, every optional category counts as refused,
a save applies to the tab only (a withdrawal stays pending, with the warning, until a save or an
opening of the preferences stores it under the lock), and the preferences and the banner show the
categories off with a note. When the
browser refuses to store a withdrawal, the tab applies it anyway and the stored answer is removed,
so the next page cannot grant that category again; if that fails too, the withdrawal waits in
memory (the tab stays denied and the preferences say the choice holds for this tab only) until a
later write stores it or a read shows the grant is gone. `CONSENT_BANNER_DISPLAY_POLICY` is the one switch for the banner: it shows
only while a non-essential category is declared (`optional-categories`, the owner's choice), or
to every new visitor as an information banner (`always`). An answer that removes the banner while
it holds the focus, or closes preferences opened from its Customize after a save, sends the focus
to the `main` landmark instead of the body; the footer's Cookies link gets it back as usual.

The accessibility settings (`SiteAccessibility`, `src/app/core/accessibility`) and the theme are
applied before the first paint by inline scripts of `src/index.html`, as attributes of the root
element that `src/styles.css` reads. Each change re-reads the stored settings and applies only the
changed key on top, so a setting another tab changed meanwhile survives. The change shows at once;
its read, change and write run under the `cw-accessibility` Web Locks lock
(`ACCESSIBILITY_LOCK_NAME`), so two tabs changing settings at once take turns. Without the API or
the lock they run unguarded: display preferences carry no privacy stake. The page shows the stored
settings with this tab's unsaved changes on top, an overlay keyed by setting: another tab's storage
event replaces only the stored part, and a change leaves the overlay once its write succeeds, so a
change waiting for the lock or refused by the storage stays applied for the visit. While a text size, the readable font or the text spacing is on, the header's section links
and Create a workspace leave the row for the menu below 80rem, and the page's buttons, badges and
toggle groups wrap and long words break, so the page never scrolls sideways (the root's
`data-enlarged` attribute). The header's theme toggle and the Help answer that switches the theme
reveal the new theme in a circle growing from the pressed button, the web application's animation:
`SiteTheme` goes through `cwThemeTransition` of `@cadenway/ui/core`, whose reveal styles come
with `@cadenway/tokens/theme.css`. Under reduced motion (the device preference or the site's
setting) and in browsers without View Transitions the theme switches at once; a theme chosen in
another tab or by the system always does. The site sends no Content Security Policy today; one that
does must allow these inline scripts (by hash), or they must move to a file. The settings panel
and the cookie preferences load lazily, and their sheet, switch, card and dialog bricks draw with
the lazy `views-bricks.css`, which `LazyBrickStyles` (`src/app/core/browser`) loads before either
opens, so neither adds to the initial bundle. `PanelOpening` (`src/app/core/browser`) waits for a
panel's code and that stylesheet under one deadline of 8 seconds (`LAZY_BRICK_STYLES_TIMEOUT`);
meanwhile its trigger is busy (`aria-busy`). A panel never opens without both. When its code fails
to load (a dropped connection, or a deployment that removed the chunk), or either is late, an alert
offers to reload the page and links to the privacy policy's cookies section. A failed Cookies click
never leaves the page, since the visitor may have gone back to a form meanwhile; every later click
tries again. A panel whose code and styles arrive in time opens only if the focus is still on its
trigger, or on nothing: a visitor who moved to another control meanwhile, such as a form field,
keeps the focus there, the opening is dropped without an alert, and the next press opens the
panel. Code or styles that arrive after the deadline open nothing on their own; another press
on the settings button or on Customize tries again. A route change cancels an opening still
waiting, so a panel never opens on the page the visitor went to. `views-bricks.css` has no
hashed name, so a page may receive the sheet of another deployment: the sheet declares
`--cw-lazy-bricks` on `:root`, and a value other than `LAZY_BRICK_STYLES_VERSION` counts as a
failure. Raise both whenever the sheet's `@source` lines change; the architecture test keeps them
equal. `LazyBrickStyles` is the site's only loader of the sheet: the home page's views demo asks it
too, for its board, calendar, Gantt and workload. A heavy view shows its skeleton while the sheet
loads and its error state when the loader fails or times out; opening a heavy view again retries,
and a load that succeeds for anyone (`LazyBrickStyles.ready`), such as a panel's retry, draws the
view without a reload.

## Deployment requirements

- **Requires cadenway-webapp 0.2.0 or later deployed in the same environment.** The sign-in call to
  action opens the web application at `<app>/<locale>/login` (`/en/login`, `/fr/login`), the
  localized routes that webapp 0.2.0 introduced; webapp 0.1.0, which staging and production pinned
  when this was written, has no such addresses (nor had the former `/connexion` link).
- **The deploy workflow enforces the floor a release declares.** `deploy/compose.yaml` of the
  release carries the line `# cadenway.requires-webapp: 0.2.0`. In the deploy job, for staging
  or production, inside the retry loop, after every fetch and reset of cadenway-ops and right before
  the version is written, `.github/workflows/deploy-webapp-gate.mjs` compares `WEBAPP_VERSION` of
  `environments/<env>/versions.env` in that exact snapshot with the line read from the release's
  compose file, and fails the deployment (no retry) when it is older, missing or not a version. A
  release declares other services the same way (`# cadenway.requires-<service>: <version>`, read
  against `<SERVICE>_VERSION`), and every declared floor must hold. A
  release without the line has no requirement, so a rollback to an older tag, such as one that
  predates the localized links, passes. The script is taken from the workflow's own commit, never
  from the tag, and prints versions only. `tests/deploy/webapp-gate.test.mjs` (`pnpm test:deploy`)
  covers the comparison, both kinds of release, the command and the position of the gate in the
  workflow. A later release that needs a newer webapp raises the number in its own compose file.
- **Promote and confirm the webapp first.** The gate reads the desired state in cadenway-ops (the
  pinned `WEBAPP_VERSION`), the only thing the workflow can see, not the version a host runs. Promote
  cadenway-webapp in the environment and confirm its rollout before deploying the website there.- `WEBAPP_ORIGIN` must name the webapp of that same environment (set by `deploy/compose.yaml`).
- The webapp links back to `<siteUrl>/privacy`, `/terms` and `/help`, so `siteUrl` must be set in
  the webapp's `config.json` (cadenway-webapp `deploy/compose.yaml`).

## Purpose and target structure

cadenway-website is the public site: the Vitrine artboard (marketing, pricing, FAQ) and the Legal pages (privacy, terms, help with a contact form). Angular 22 with static prerendering of every route, served as a Docker image of static files behind Traefik on the domain itself (`cadenway.com`), with `www.` redirecting there. Created after the first version of the app.

The published limits are those of the billing catalog in cadenway-api-contracts (`components/billing-plans.yaml`): the free plan holds 10 members and 5 GB. Billing reads prices from the active Stripe prices and the catalog's amounts are examples, so a release that shows prices or the Free allowance first checks them against the target environment's active Billing offers and free-plan rollout ([pricing notes](integration.md#public-site-boundaries)).

## Architectural ownership

The application profile of the [Angular architecture checker](https://github.com/Cadenway/cadenway-tooling/tree/main/packages/angular-testing) checks authored source, file names and import boundaries using the application TypeScript config. Run `pnpm test:architecture` to run it on its own. Both `pnpm quality` and the CI quality gate run it.

- `src/app/features/home/`: home page, sections and newsletter form.
- `src/app/features/legal/`: privacy, terms, help and contact form.
- `src/app/features/not-found/`: the not-found page, prerendered at `/404` and served by the static
  server for unknown addresses ([FEATURE.md](../src/app/features/not-found/FEATURE.md)).
- `src/app/core/`: application-wide infrastructure; `layouts/`: shell composition;
  `shared/`: generic non-visual primitives. Create folders only when needed.
- Features own their routes, UI, data access and public entries documented in `FEATURE.md`.
  A feature's `ui/` contains its pages, forms and compositions; `data-access/services/` calls
  the generated API client and `data-access/adapters/` maps its DTOs.
- `core` does not import features or layouts. Cross-feature dependencies use the owning feature's
  documented public entry; layouts consume public widgets and ports rather than concrete stores.
- Use the `@app`, `@core`, `@features`, `@layouts`, `@shared` and `@env` aliases across boundaries.
  Place unit tests and local test helpers beside their subject without a `testing/` directory;
  browser scenarios live in `tests/e2e/`.

## Boundaries

- No session, no private API route.
- Nothing here links to private data; "Se connecter" and "Démarrer" go to the webapp.
- No local design system; no second component library.
- `docs/maquette/` is a read-only reference.

## Cross-repository changes

Each checkout owns its implementation and release. Use published `@cadenway/*` packages instead of sibling source imports or local dependency links. For contract changes, make the contract and generated package available first, then update the producing service, gateways and listeners, and finally the webapp. Each step should remain deployable independently.
