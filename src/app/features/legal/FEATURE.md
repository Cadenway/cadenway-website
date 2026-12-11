# Legal

## Purpose

Own the privacy, terms and help pages, including the contact form.

## Routes

- `/help` holds the eight questions of the mockup with a search (every word must match the
  question, the answer or its keywords, accents and case aside), then the contact form (`#contact`,
  which the privacy policy and the Business plan link to). The answers link to the web application
  through `WebappLinks` and follow the identity contract; the sender of the sign-in emails depends
  on the environment and stays the placeholder `[SENDER ADDRESS]`. The former `/aide` and `/aide/`
  answer a permanent redirect to `/en/help` from the static server (`deploy/nginx.conf.template`).
- The contact form posts to the public contact route (`submitContactForm` of `@cadenway/api-client`,
  `POST /v1/contact-submissions`) through `ContactSubmissions`, with a random `Idempotency-Key`
  kept for retries of the same message. Its checks are the route's: an address, a subject of the
  contract's list, 20 to 2,000 characters once trimmed. Errors show after a first attempt; a `429`
  and any other failure keep the message and say why. Text typed before hydration is kept.
- `/privacy` and `/terms` carry the privacy policy and the terms of use of the mockup's
  `Legal.dc.html`. Every fact the publisher has not approved yet is a bracketed placeholder, such as
  `[COMPANY NAME]` (French `[RAISON SOCIALE]`), shown in a code face; approved values replace them
  before launch. The periods and account rules they state follow the identity contract.
- The three pages share `cw-legal-layout`: links between them (the current one marked with
  `aria-current="page"`), a hosting note, and the page beside them, whose document title is its
  only `h1`.
- Every route exists in both locales, below its segment: `/en/help` and `/fr/help`. The paths are
  English in both. The former root addresses (`/help`, `/privacy`, `/terms`), which the web
  application's legal links still use, redirect permanently below `/en/`.

## Public entry points

| Entry point    | Consumers |
| -------------- | --------- |
| `legal.routes` | app       |

The pages render inside the public site shell (`layouts/site-shell`), whose header and footer link
to `/help`, `/privacy` and `/terms` in the language of the build.

## Dependencies

- `@cadenway/api-client` (`SiteService`), sent to the API gateway by `core/api`.
- `core/webapp` (`WebappLinks`) and `core/theme` (`SiteTheme`) for the answers' links and actions.

## Invariants

Each page is statically prerendered. Contact submission uses a public API route.
