# Domain and integration

[Documentation index](README.md) · [Repository instructions](../AGENTS.md)

**Status:** This page records the target design from repository instructions and skills. Its behavior has not been verified as implemented in this snapshot.

## Public-site boundaries

The public site is intended to prerender its routes and link visitors to the webapp for private workflows. It does not own sessions or private API routes. [The mockup copy](maquette/README.md) is read-only. Plan limits come from the billing catalog in cadenway-api-contracts (`components/billing-plans.yaml`): Starter (catalog key `free`) is free up to 10 members and 5 GB. Billing reads prices from the active Stripe prices; the site shows the mockup's amounts (Team €6 per member per month, or €60 per member per year, two months free), which also appear in the catalog's example. Before a release shows them, check that they match the active Billing offers of the target environment: interval, amount, currency and tax behavior. Check the Starter allowance the same way: the ten-member, 5 GB allowance applies only once that environment's billing-service runs with `BILLING_NEW_FREE_LIMITS_ENABLED` and has migrated the organizations still on five members and 2 GB (cadenway-ops `docs/service-environment.md`). The sections below are mockup-derived targets.

## Seo Basics

Source: `cw-seo-basics` ([Claude](../.claude/skills/cw-seo-basics/SKILL.md), [Codex](../.codex/skills/cw-seo-basics/SKILL.md)).

- `<title>` and `<meta name="description">` unique per page; canonical link; Open Graph title,
  description and image.
- Prerendered HTML contains the content (no client-only rendering of text).
- Sitemap and robots generated at build time.

## Website Sections

Source: `cw-website-sections` ([Claude](../.claude/skills/cw-website-sections/SKILL.md), [Codex](../.codex/skills/cw-website-sections/SKILL.md)).

| #   | Section (anchor)                | Behavior                                                                                                 |
| --- | ------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 1   | Header                          | Anchor navigation with scroll-spy, theme toggle, mobile menu, Sign in, Create a workspace                |
| 2   | Hero (`top`)                    | Live app window replaying status changes, with a pause button                                            |
| 3   | Views (`views`)                 | Tabs List, Board, Calendar, Gantt, Workload, Sheet                                                       |
| 4   | Statuses (`statuses`)           | Ten statuses in three categories update a task card                                                      |
| 5   | Keyboard (`keyboard`)           | Command palette and shortcuts                                                                            |
| 6   | Platform (`platform`)           | Index of six capabilities with snippets                                                                  |
| 7   | Import (`import`)               | Trello, Jira, CSV mapping preview                                                                        |
| 8   | Pricing (`pricing`, `security`) | Monthly or yearly, Starter, Team, Enterprise from the billing catalog, seat calculator, comparison table |
| 9   | FAQ (`faq`)                     | Accordion                                                                                                |
| 10  | Final call                      | Buttons                                                                                                  |
| 11  | Footer                          | Newsletter, Product, Resources and Legal columns                                                         |

## References

[Interactive mockup](https://claude.ai/artifact/KYRM7AnsYLiBLBLKy8i4HE), [integration guide](https://claude.ai/artifact/CpJHVCiFfF9j3KbHQ2S1Et), and [repositories and packages](https://claude.ai/artifact/BPinmYxoF3mbK8w9BMB43N). Use [AGENTS.md](../AGENTS.md) as the local source for ownership and hard limits.
