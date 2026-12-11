# Legal

## Purpose

Own the privacy, terms and help pages, including the contact form.

## Routes

- `/help` publishes organization support guidance. The former `/aide` and `/aide/` answer a
  permanent redirect to it from the static server (`deploy/nginx.conf`).
- `/privacy` and `/terms` are provisional pages: a title, one sentence saying the document is being
  written and a link to `/help`, since no public contact channel exists yet. They carry no legal
  wording, so approved text replaces them before launch.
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
