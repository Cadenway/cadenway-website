---
name: cw-website-sections
description: "The sections of the Vitrine artboard in order, with their behaviors and the pricing rules. Load it before building or reviewing the home page."
---

# Website sections

The home page follows `Vitrine.dc.html` of the mockup (`docs/maquette/source/`, which
`VitrineMobile.dc.html` shows at 390 px), in this order. Anchor ids are English; the header groups several sections under one link.

| # | Section (anchor) | Behavior |
| --- | --- | --- |
| 1 | Header | Sticky, blurred canvas. Links Product (`views`, `task`, `platform`), Onboarding (`onboarding`), Desktop app (`download`, `import`, `templates`), Pricing (`security`, `pricing`), FAQ (`faq`, `news`) with scroll-spy; Sign in; Download, which leads to `download`; menu button below 1,000 px |
| 2 | Hero (`top`) | A pill that leads to Import, heading, lede, the download button named after the visitor's system, Start in the browser (sign-up), the free limit. Below, the sprint board of the sample team at rest, tilted in perspective from 760 px and straightened by the scroll |
| 3 | Views (`views`) | One large application window; the tabs Development, Product and Team lead show the board, where one card moves from In progress to In review once, the Gantt and the team dashboard; arrow keys move between tabs |
| 4 | Task (`task`) | One task from To do to Done while its branch, pull request and checks advance. On a large screen the panel stays in place and follows the scroll; elsewhere, and under reduced motion or a larger text size, the steps are buttons |
| 5 | Platform (`platform`) | Seven cards, one drawn detail each: dependencies, goals, mentions, workload, column limit, automation rules, documents; a link to the comparison |
| 6 | Onboarding (`onboarding`) | A project's onboarding journey, drawn as the application's checklist |
| 7 | Download (`download`) | Three reasons for the desktop application, then macOS (Apple silicon and Intel disk images), Windows (installer, MSI) and Linux in beta (AppImage, .deb, .rpm); prerendered links to the latest GitHub release, then, once in view, the installers of the version the environment's update feed offers, with the version, its notes and checksums; the visitor's system is marked and its installer drawn solid |
| 8 | Import (`import`) | The statuses of the old tool joined to Cadenway's, then the three steps of a move from Trello, Jira or a CSV file |
| 9 | Templates (`templates`) | Three cards, the templates the web application offers when a workspace is created: Software development, Marketing, Agency and clients |
| 10 | Trust (`security`) | Four columns: hosting, export, enforced two-step sign-in, SAML SSO and audit log |
| 11 | Pricing (`pricing`, comparison `compare`) | Monthly or yearly (2 months free), plans Free, Team and Enterprise in three separate cards (Team outlined in the primary color, no badge), a seat calculator on Team, then a table comparing Cadenway with Linear and ClickUp: like-for-like rows without group headers, Cadenway values from the plan catalog, competitor values from their public pages, whose addresses and reading date stay in the constants |
| 12 | FAQ (`faq`) | One centred column; every answer open in the prerendered page, then, once hydrated, the first answer open plus any answer in view or named by the address |
| 13 | News (`news`) | The latest additions, with the month each one shipped |
| 14 | Final call | The hero's two buttons |
| 15 | Footer | Columns Product, Switch from, Resources, Legal; language, accessibility settings, theme |

There are no logos, testimonials, key figures or other social proof: do not add any.

The application is drawn with its own bricks, real status icons and neutral avatars. Section titles
are centred above their description, grids are symmetric, and no section has a number or a small
title above its heading.

## Pricing rules

- Limits come from the billing catalog of cadenway-api-contracts
  (`components/billing-plans.yaml`), never from the mockup alone. Billing reads prices from the
  active Stripe prices and the catalog's amounts are examples: the site shows the mockup's amounts
  below, and a release that shows them first checks they match the target environment's active
  Billing offers (interval, amount, currency, tax behavior), and that the environment already
  enforces the ten-member, 5 GB Free allowance (`BILLING_NEW_FREE_LIMITS_ENABLED` in
  cadenway-ops, existing organizations migrated). The catalog keys are `free`,
  `team` and `enterprise`; the displayed names (Free, Team, Enterprise, translated like the web application's)
  live in one source of the pricing feature.
- Free (`free`): 10 members, 5 GB of storage, 10,000 API calls a month, without time limit or card.
- Team (`team`): €6 per member per month billed monthly, or €60 per member per year (€5 a month, two months
  free); seats on demand, free guests; 100 GB; 500,000 API calls a month.
- Enterprise (`enterprise`): on quote, annual contract.
- Seat calculator: 1 to 5,000 members, buttons and arrow keys ±1, totals in whole euros excluding
  tax.
