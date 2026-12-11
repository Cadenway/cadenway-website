# Not found

## Purpose

Own the page shown for an address the site does not serve.

## Routes

- `/404` is the prerendered not-found page, inside the public site shell (`layouts/site-shell`): a
  title, one sentence saying the address does not exist or has moved, a link back to the home page
  and a link to `/help`, in the language of the build. Its metadata carries
  `<meta name="robots" content="noindex">`.
- `**` shows the same page when the browser router meets an address no other feature matches. The
  application registers these routes last; the build skips the wildcard and prerenders `/404` only.
- Both exist in each locale: English at the root (`/404/index.html`) and French below `/fr/`
  (`/fr/404/index.html`). The static server (`deploy/nginx.conf.template`) answers every unknown
  address with that file and the 404 status, the French one below `/fr/`, and answers `/404` itself
  with the 404 status too. The page is not in the sitemap.

## Public entry points

| Entry point        | Consumers |
| ------------------ | --------- |
| `not-found.routes` | app       |

## Dependencies

None yet.

## Invariants

The page is statically prerendered and calls no API.
