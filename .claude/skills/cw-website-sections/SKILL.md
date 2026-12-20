---
name: cw-website-sections
description: "The sections of the Vitrine artboard in order, with their behaviors and the pricing rules. Load it before building or reviewing the home page."
---

# Website sections

The home page follows `docs/maquette/source/Vitrine.dc.html` (and `VitrineMobile.dc.html` at
390 px), in this order. Anchor ids are English; the header groups several sections under one link.

| # | Section (anchor) | Behavior |
| --- | --- | --- |
| 1 | Header | Sticky, blurred canvas. Links Product (`views`, `statuses`, `keyboard`), Platform, Import, Pricing, FAQ with scroll-spy; theme toggle; Sign in; Create a workspace; menu button below 1 024 px |
| 2 | Hero (`top`) | Heading, lede, Create a free workspace and See the product, fine print with the free limit and the Team price. A live app window replays three status changes made by teammates (cursor, then the change, then the activity feed entry) every 2.2 s while visible, with a pause button; the window is decorative (`aria-hidden`) with a text caption; the settled state (every change applied, no cursor) under reduced motion |
| 3 | Views (`views`) | Tabs List, Board, Calendar, Gantt, Workload, Sheet over the same sprint tasks; arrow keys move between tabs |
| 4 | Statuses (`statuses`) | A task card beside the ten statuses in three categories; choosing a status or a priority updates the card |
| 5 | Keyboard (`keyboard`) | A static command palette (`inert`) beside the list of shortcuts |
| 6 | Platform (`platform`) | An index of six rows (Documents, Goals, Inbox, Automations, Dashboards, GitHub and GitLab), each with a static snippet |
| 7 | Download (`download`) | From `Bureau.dc.html`, screen "téléchargement" (the Vitrine artboards do not place it). macOS (Apple silicon and Intel disk images), Windows (installer, MSI) and Linux in beta (AppImage, .deb, .rpm) cards; prerendered links to the latest GitHub release, then, once in view, the installers of the version the environment's update feed offers, with the version, its notes and checksums; the visitor's system is marked and its installer drawn solid |
| 8 | Import (`import`) | Trello, Jira and CSV buttons switch the mapping preview |
| 9 | Pricing (`pricing`, comparison `compare`) | Monthly or yearly (2 months free), plans Free, Team and Enterprise in three separate cards (Team outlined in the primary color, no badge), a seat calculator on Team, then a table comparing Cadenway with Linear and ClickUp: like-for-like rows without group headers, product names as plain text, Cadenway values from the plan catalog, competitor values from their public pricing pages with the reading date and source links in a footnote |
| 10 | FAQ (`faq`) | Accordion; every answer open in the prerendered page, then, once hydrated, the first answer open plus any answer in view or named by the address |
| 11 | Final call | Create a free workspace, Compare with Linear and ClickUp |
| 12 | Footer | Logo and newsletter form (email check, confirmation message), columns Product, Resources, Legal |

There are no logos, testimonials, key figures or other social proof: do not add any.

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
