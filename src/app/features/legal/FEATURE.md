# Legal

## Purpose

Own the privacy, terms and help pages, including the contact form.

## Routes

- `/help` publishes organization support guidance. The former `/aide` and `/aide/` answer a
  permanent redirect to it from the static server (`deploy/nginx.conf`).
- `/privacy` and `/terms` are provisional pages: a title, one sentence saying the document is being
  written and a link to `/help`, since no public contact channel exists yet. They carry no legal wording, so approved text replaces them
  before launch. The paths are English because the web application links to them.

## Public entry points

| Entry point    | Consumers |
| -------------- | --------- |
| `legal.routes` | app       |
| `.`            | home      |

`.` exports `PublicFooter`, the footer linking `/privacy`, `/terms` and `/help`, and its
`PublicFooterLabels`.

## Dependencies

None yet.

## Invariants

Each page is statically prerendered. Contact submission uses a public API route.
