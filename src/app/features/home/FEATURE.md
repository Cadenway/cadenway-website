# Home

## Purpose

Own the public home page and its sections.

## Routes

- `/` displays the public landing page inside the public site shell (`layouts/site-shell`), whose
  header links to the webapp's sign-in and to the Download section and whose footer links to the
  help, privacy and terms pages, in the language of the build.

## Public entry points

| Entry point   | Consumers |
| ------------- | --------- |
| `home.routes` | app       |

## Dependencies

- The desktop application's update feed of the same environment
  (`<cw-updates-origin>/desktop/update.json`, served by cadenway-ops on `updates.<domain>`), read
  in the browser by `DesktopReleaseFeed` (`data-access/desktop-release-feed`) for the Download
  section; it must send `Access-Control-Allow-Origin` for the site's origin. The installers it
  links are assets of the cadenway-desktop GitHub releases, of the environment the page is deployed
  for (`cw-desktop-environment`, set by `DESKTOP_ENVIRONMENT`), never the one the manifest names.

## Sections

The page follows the order of the `cw-website-sections` skill. Every section obeys these rules:

- **Prerendered content.** All text, headings and links of a section are in the prerendered HTML of
  both locales: a visitor or a crawler without JavaScript reads the whole page. No section renders
  its copy in the browser only.
- **Hydration by need.** The application uses incremental hydration
  (`provideClientHydration()`, on by default since Angular 22). An interactive part of a section (a demo, an accordion, a menu)
  sits in a `@defer` block with `hydrate on viewport`, `hydrate on interaction` or
  `hydrate on idle`, chosen by what wakes it; a purely static part uses `hydrate never`. The
  `@defer` block holds content that is prerendered, never a placeholder in place of the copy. The
  first section with a hydrate trigger adds a Playwright check that holds its deferred chunk,
  clicks the prerendered control once, releases the chunk and expects the original DOM kept and the
  click applied exactly once, in both locales. A control that must answer at once, such as the role
  tabs or the steps of the task, stays outside the `@defer` block and hydrates with its section:
  Angular replays a click on a dehydrated block only when that click starts its hydration, and drops
  one that lands while a viewport trigger's hydration is in flight.
  So does a link to another section of the page: in a `hydrate never` block the browser follows it by
  itself, before the router has stored the position the visitor comes back to.
- **Drawn screens.** The application is shown as drawings made of its own bricks, never as captures:
  they follow the theme and the language. A drawing has a fixed size and `HomeDrawing`
  (`ui/components/drawing`) scales it like a picture, hidden from assistive technologies and out of
  the keyboard's reach; the section says in words what it shows. Drawings sit in
  `@defer (hydrate never)`, so they cost HTML and no JavaScript. When a control chooses between
  several (the role tabs, the steps of the task), all of them are prerendered and the control only
  sets an attribute that CSS reads. Their data is the sample workspace of
  `constants/sample-workspace`, the same in every section.
- **Browser-only work.** A section touches `window`, `matchMedia`, `localStorage`, the scroll
  position or a timer only through `BrowserEnvironment` and `BrowserTimers` (`@core/browser`), from
  `afterNextRender` or an event handler. Prerender starts no timer and the first browser render
  matches the prerendered HTML (no `NG0500` hydration mismatch).
- **Motion.** A section is legible at rest: scroll reveals use the `site-reveal` and
  `site-reveal-stagger` classes of `styles.css`, which play only where
  `animation-timeline: view()` is supported and motion is allowed, and only move content, never
  changing its opacity. A drawing plays its animation once, when the `cwInView` directive sees it
  enter the viewport, for less than five seconds, and ends on its resting state; under reduced
  motion it stands at rest from the start. In the views section the Gantt chart and the dashboard
  draw themselves each time their role is picked, and the board's card changes column only once. The
  hero heading is the largest contentful paint and has no entrance animation.
- **One `h2`** per section, i18n ids `@@home.<section>.<key>`.
- **Runtime data.** The Download section is the only one that reads data at run time: its
  heading, intro, cards and button labels are prerendered, with every button linked to the latest
  release on GitHub, and only the button addresses and the version line change once the feed
  answers (`utils/desktop-release` checks the manifest and builds the installer addresses). Each
  state keeps the same buttons and a version line of reserved height, so nothing shifts. Its links
  block has both `hydrate on viewport` and `on viewport` on the section: a page the router renders
  in the browser (back from Help) would otherwise create the block on idle and read the feed for a
  visitor who never scrolls to it. Its placeholder keeps the height of the block meanwhile, the same
  in both languages: a history step to a position below it depends on it.
- **Arrival.** A page the router renders in the browser grows for a moment, while its deferred
  drawings load and render. `ArrivalScroll`, a host directive of the page, holds the section or the
  position the visitor came for until nothing is left to load and the page has stopped growing, or
  until the visitor scrolls, clicks or types. A section drawn after the router looked for it
  (`#compare`) takes the focus as it appears, however late the network brings it. A link followed
  within the page meanwhile keeps its smooth scroll. What the visitor unfolded must not change the height of the page they come back to: `UnfoldedParts`
  (`state/unfolded-parts`) keeps the open questions and the unfolded comparison while they visit
  another page.

## Invariants

The page is statically prerendered and sends nothing: it has no form. Its only request at run time
reads the desktop application's update feed.
