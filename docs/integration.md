# Domain and integration

[Documentation index](README.md) · [Repository instructions](../AGENTS.md)

**Status:** This page records the target design from repository instructions and skills. Its behavior has not been verified as implemented in this snapshot.

## Public-site boundaries

The public site is intended to prerender its routes and link visitors to the webapp for private workflows. It does not own sessions or private API routes. [The mockup copy](maquette/README.md) is read-only. Plan limits come from the billing catalog in cadenway-api-contracts (`components/billing-plans.yaml`): Free (catalog key `free`) costs nothing up to 10 members and 5 GB. Billing reads prices from the active Stripe prices; the site shows the mockup's amounts (Team €6 per member per month, or €60 per member per year, two months free), which also appear in the catalog's example. Before a release shows them, check that they match the active Billing offers of the target environment: interval, amount, currency and tax behavior. Check the Free allowance the same way: the ten-member, 5 GB allowance applies only once that environment's billing-service runs with `BILLING_NEW_FREE_LIMITS_ENABLED` and has migrated the organizations still on five members and 2 GB (cadenway-ops `docs/service-environment.md`). The sections below are mockup-derived targets.

## Seo Basics

Source: `cw-seo-basics` ([Claude](../.claude/skills/cw-seo-basics/SKILL.md), [Codex](../.codex/skills/cw-seo-basics/SKILL.md)).

- `<title>` and `<meta name="description">` unique per page; canonical link; Open Graph title,
  description and image.
- Prerendered HTML contains the content (no client-only rendering of text).
- Sitemap and robots generated at build time.

## Website Sections

Source: `cw-website-sections` ([Claude](../.claude/skills/cw-website-sections/SKILL.md), [Codex](../.codex/skills/cw-website-sections/SKILL.md)).

| #   | Section (anchor)               | Behavior                                                                                              |
| --- | ------------------------------ | ----------------------------------------------------------------------------------------------------- |
| 1   | Header                         | Section links with scroll-spy, Sign in, Download, mobile menu                                         |
| 2   | Hero (`top`)                   | Download for the visitor's system or start in the browser; the sprint board of the sample team        |
| 3   | Views (`views`)                | Tabs Development, Product and Team lead: board, Gantt, team dashboard                                 |
| 4   | Task (`task`)                  | One task from To do to Done, following the scroll on a large screen                                   |
| 5   | Platform (`platform`)          | Seven cards with one drawn detail each                                                                |
| 6   | Onboarding (`onboarding`)      | A project's onboarding journey                                                                        |
| 7   | Download (`download`)          | Desktop application for macOS, Windows and Linux, from the update feed                                |
| 8   | Import (`import`)              | Trello, Jira and CSV status mapping, then the three steps of a move                                   |
| 9   | Templates (`templates`)        | The three templates the web application offers for a new workspace                                    |
| 10  | Trust (`security`)             | Hosting, export, two-step sign-in, SSO and audit log                                                  |
| 11  | Pricing (`pricing`, `compare`) | Monthly or yearly, Free, Team, Enterprise from the billing catalog, seat calculator, comparison table |
| 12  | FAQ (`faq`)                    | Accordion                                                                                             |
| 13  | News (`news`)                  | The latest additions, by month                                                                        |
| 14  | Final call                     | The hero's two buttons                                                                                |
| 15  | Footer                         | Product, Switch from, Resources and Legal columns; language, accessibility settings, theme            |

## References

[Interactive mockup](https://claude.ai/artifact/KYRM7AnsYLiBLBLKy8i4HE), [integration guide](https://claude.ai/artifact/CpJHVCiFfF9j3KbHQ2S1Et), and [repositories and packages](https://claude.ai/artifact/BPinmYxoF3mbK8w9BMB43N). Use [AGENTS.md](../AGENTS.md) as the local source for ownership and hard limits.
