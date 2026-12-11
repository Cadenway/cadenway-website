# Legal

## Purpose

Own the privacy, terms and help pages, including the contact form.

## Routes

- `/help` publishes organization support guidance. The former `/aide` and `/aide/` answer a
  permanent redirect to it from the static server (`deploy/nginx.conf`).
- `/privacy` and `/terms` carry the privacy policy and the terms of use of the mockup's
  `Legal.dc.html`. Every fact the publisher has not approved yet is a bracketed placeholder, such as
  `[COMPANY NAME]` (French `[RAISON SOCIALE]`), shown in a code face; approved values replace them
  before launch. The periods and account rules they state follow the identity contract.
- The three pages share `cw-legal-layout`: links between them (the current one marked with
  `aria-current="page"`), a hosting note, and the page beside them, whose document title is its
  only `h1`.
- Every route exists in both locales: English at the root (`/help`) and French below `/fr/`
  (`/fr/help`). The paths are English because the web application links to them.

## Public entry points

| Entry point    | Consumers |
| -------------- | --------- |
| `legal.routes` | app       |

The pages render inside the public site shell (`layouts/site-shell`), whose header and footer link
to `/help`, `/privacy` and `/terms` in the language of the build.

## Dependencies

None yet.

## Invariants

Each page is statically prerendered. Contact submission uses a public API route.
