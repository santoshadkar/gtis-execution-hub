# GTIS Execution Hub

Static, content-driven portal for the GTIS (Global Technology Infrastructure Services) agile transformation.
Audience: agile coaches (primary), stream/tribe leads, PO/SM/squad members, senior leadership.

## Golden rules

1. **Content lives in `src/content/`, never in components.** Components read JSON/Markdown. If you are typing
   guidance prose into a `.tsx` file, it belongs in a content file instead.
2. **No invented facts about the real organisation.** Placeholder content carries `"verified": false` and renders
   the "Unverified, confirm with GTIS leadership" badge (`src/components/ui/UnverifiedBadge.tsx`).
3. **No runtime network calls.** No analytics, no CDNs, no external fonts. Everything is bundled.
   User state (role, theme, checklists, scores) goes in `localStorage` through `src/lib/storage.ts` only.
4. **Write like a practitioner.** Short concrete sentences, realistic infrastructure examples, no marketing language.
5. **Do not guess library APIs.** Check the installed package's types in `node_modules` first.

## Stack

React 18, Vite 8, TypeScript 7, Tailwind CSS 4 (`@tailwindcss/vite`, config in CSS), React Router 6 with
`HashRouter`, `react-markdown` + `remark-gfm`, `fuse.js`, `lucide-react` 1.x, `recharts` 3.
Dev-only: `zod` 4 (content schemas), `tsx` (runs the validator scripts).

Note: lucide-react 1.x renamed some icons (`Home` is `House`, `BarChart3` is `ChartBar`). Check
`node_modules/lucide-react/dist/lucide-react.d.ts` before importing a new icon.

**Deployment:** live at https://gtis-execution-hub.vercel.app/ (Vercel team golden-eagle1, project
`gtis-execution-hub`), auto-deployed from `main` on every push. Treat a push to `main` as publishing.
Run `npm run build` locally before pushing.

For the human-facing overview see `README.md`; for content owners see `docs/HOW-TO-UPDATE-CONTENT.md`.
Keep both in step when you change how content is edited or published.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on http://localhost:3022 |
| `npm run validate:content` | Check every content file: missing fields, typo'd field names, bad ids, broken links |
| `npm run test:content` | Self-test for the validator (breaks fixture content on purpose, expects each break caught) |
| `npm run build` | validate:content, test:content, type-check, then build to `dist/`. Bad content fails the build. |
| `npm run preview` | Serve the built `dist/` |

`vite.config.ts` sets `base: './'`, so `dist/` can be dropped on any static host or sub-path.

## Structure

```
src/
  content/                All editable content. The owner edits here, and only here.
    site.json             Portal name, org name, footer notice, default owner, version
    pages.json            Title, summary, owner, lastReviewed for every top-level page
    roles.json            The four role-lens audiences, each with startHere links and focusSections
    streams.json          The streams (placeholders, verified: false)
    service-models.json   How agile fits run / change / mixed streams (exactly these three)
    snippets/*.md         Short Markdown blocks pages embed (intros, help panels). Ids in REQUIRED_SNIPPETS.
    transformation.json   Intro, currentPhase (where GTIS is now), 5 phases with checklists, pilot criteria
    coach-plan.json       Plan builder: baseline steps, diagnostic questions + what each answer adds, goals, cadences
    wow-helper.json       "Which approach fits my stream?" questions, points per approach, suggested add-ons
    cadences.json         Cadence calendar views (daily, weekly, two-week, quarterly) and their events
    metrics.json          14 metric definitions + category labels (no benchmarks, by design)
    resources/*.json      glossary, faq (Markdown answers), reading-list, changelog
    transformation/*.md   Guide pages under /transformation/<file-name>
    coach/*.md            Playbook pages under /coach/<file-name>
    ways-of-working/*.md  Practice pages under /ways-of-working/<file-name>
    ai/*.md               AI in GTIS pages under /ai/<file-name>
    templates/*.md        23 templates under /templates/<file-name>
    template-categories.json  Labels and descriptions for the 8 template categories
  config/routes.ts        Route registry (plain data). Validator uses it to check links.
  config/nav.ts           Sidebar order + icons, derived from routes.ts
  lib/content/schema.ts   zod schemas = the content contract. Types for the app come from here.
  lib/content/load.ts     App loader: import.meta.glob over src/content, typed exports
                          (STREAMS, getStream, PHASES, METRICS, getDocs, getDoc, TEMPLATES, ...)
  lib/content/frontmatter.ts  Tiny front-matter parser (browser + Node, no deps)
  lib/content/links.ts    Link rules and heading-anchor ids, shared by renderer and validator
  lib/                    storage.ts (safe localStorage), theme.tsx, role.tsx, useStoredState.ts,
                          search.ts (fuse.js index over all content, built on first search)
  components/layout/      AppShell (Ctrl/Cmd+K, print handler), Header, SidebarNav, MobileDrawer, Breadcrumbs, Footer
  components/search/      CommandPalette (WAI-ARIA combobox)
  components/ui/          PageHeader, Card, Markdown, UnverifiedBadge, RecommendedTag, BuildNote (now unused)
  pages/                  One component per route
  styles/index.css        Tailwind import, design tokens (light + dark), focus ring, reduced motion, print
scripts/
  content-validator.ts    Validator core (pure function over a file map)
  validate-content.ts     CLI for npm run validate:content
  validate-content.selftest.ts
```

### Content rules the validator enforces

- JSON objects are **strict**: an unknown field is an error (it is almost always a typo).
- Ids and Markdown file names are lowercase-with-dashes. They become URLs.
- Dates are `YYYY-MM-DD`. A `lastReviewed` older than a year is a warning, not an error.
- Cross-references must resolve: `dependenciesOn` → stream ids, stream `metrics` → metrics.json ids,
  stream `templates` → files in templates/, any `audience` → role ids in roles.json.
- Collections from later build phases may be absent; the validator lists them as "not created yet".
  Once a file exists it is fully checked.

### Links in content

Write links in Markdown, in `.md` files and inside JSON strings alike:

- Pages in the hub: root-relative path, e.g. `[Kanban](/ways-of-working/kanban)` or
  `[metrics tab](/streams/network?tab=metrics)`. The renderer turns them into router links.
- Stream detail tabs: `?tab=` one of overview, agile-approach, coaching-guide, metrics, first-90-days, templates.
  The validator rejects unknown tab names.
- Headings on the same page: `[see below](#first-meeting)`. Heading ids are the heading text,
  lowercased, with spaces as dashes (h2 and h3 only).
- Other sites: full `https://` URL. Opens in a new tab. Nothing is fetched at runtime.
- Relative links like `kanban.md` are rejected.

The validator fails on any internal link or `#anchor` that does not resolve.

### Design tokens

Use the semantic Tailwind colours, not raw palette colours, so light and dark mode both work:
`bg-canvas`, `bg-surface`, `bg-surface-2`, `border-line`, `text-ink`, `text-muted`, `text-accent`,
`bg-accent` / `text-accent-ink`, `bg-accent-soft`, `bg-warn-soft` / `text-warn-ink` / `border-warn-line`.
Values are defined once in `src/styles/index.css` for `:root` and `.dark`.

**Charts** use `--c-series-1` (blue `#257de0` light, `#338ced` dark), validated with the dataviz palette
checker (lightness, chroma, contrast >= 3:1) against the light and dark surfaces. The teal accent failed the
chroma check for data marks, so it stays a UI colour only. Recharts cannot read CSS variables, so charts get
resolved values from `useChartColors()` (`src/lib/useChartColors.ts`), which re-reads them when the `dark`
class changes. If you change a series colour, re-run the validator.

**Scrolling boxes:** give any `overflow-x-auto` wrapper `relative` as well. Without it, visually hidden
(`sr-only`) text inside a wide table is positioned against the page and makes the whole page scroll sideways.

### Page metadata

Every page renders `<PageHeader pageKey="..." />`, which reads `owner` and `lastReviewed` from
`src/content/pages.json`. Items with their own metadata (a stream, a Markdown page, a template) may set
`owner` / `lastReviewed`; when left out, the loader uses `site.defaultOwner` and the section's date from
pages.json.

## How to add or change a stream

Edit `src/content/streams.json`. Adding, renaming or removing an entry updates cards, filters, the sidebar,
breadcrumbs, the stream map and (from phase 9) search. Then run `npm run validate:content`: removing or
renaming an id makes it list every stream that still depends on the old id.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | slug | URL: `/streams/<id>`. Changing it changes the URL and breaks links to it (the validator will list them). |
| `name` | text | Display name |
| `shortDescription` | text | One line for cards |
| `purpose` | text | A short paragraph |
| `typicalWorkTypes` | text[] (1+) | e.g. "Firewall rule changes", "Capacity upgrades" |
| `serviceModel` | `run` \| `change` \| `mixed` | Drives the recommended ways of working |
| `keyStakeholders` | text[] (1+) | Roles, never real names |
| `dependenciesOn` | stream id[] | May be empty |
| `risksToAgility` | text[] (1+) | |
| `recommendedWaysOfWorking` | text[] (1+) | May contain Markdown links to /ways-of-working pages |
| `suggestedFirstSteps` | text[] (1+) | |
| `coachingFocus` | text[] (1+) | |
| `metrics` | metric id[] | Ids from metrics.json |
| `templates` | template id[] | File names in templates/ without `.md` |
| `first90Days` | object | `days1to30`, `days31to60`, `days61to90`: lists, 1+ each. Shown as tick-lists. |
| `verified` | boolean | `false` shows the Unverified badge |
| `owner`, `lastReviewed` | optional | Fallbacks as above |

### Planned metric and template ids (streams.json already uses most of them)

Metrics: all 14 exist in `metrics.json` (lead-time, cycle-time, throughput, wip, flow-efficiency,
deployment-frequency, change-failure-rate, time-to-restore, incident-volume-trend, error-budget-burn,
backlog-age, predictability, team-health, engagement).

Templates: all 23 exist in `src/content/templates/`.

The validator checks every stream's `metrics` and `templates` ids against these; a mismatch fails the build.

## How to add a Markdown page (playbook, ways of working, transformation, AI)

Create `src/content/<folder>/<file-name>.md`. It appears in that section automatically at
`/<section>/<file-name>`.

```md
---
title: Reading a stream
summary: A one-line description for cards and search.
order: 4
audience: [coach, lead]
verified: true
lastReviewed: 2026-12-06
---
## First heading
Body in Markdown. Tables and task lists work.
```

`title`, `summary`, `order` are required. `audience` (role ids), `verified`, `owner`, `lastReviewed` are optional.

## Transformation: what to edit

- **Where GTIS is now:** `currentPhase` in `transformation.json`. Change `id` (one of the phase ids) and `asOf`;
  set `verified: true` once leadership confirms it. Home and the journey page update.
- **Phase content:** each phase's lists in `transformation.json`. Checklist item `id`s are stored in people's
  browsers, so renaming one resets that tick. Changing only the `text` is safe.
- **Pilot criteria:** `pilotCriteria` (weight 1 to 3). The scoring helper picks up changes automatically;
  saved scores for removed criteria are ignored.
- **Guides:** Markdown files in `src/content/transformation/`, ordered by `order`. They also appear in
  the sidebar and the "Guides and tools" cards.

Fixed routes in this section: `/transformation/pilot-scoring` (a doc may not use that file name).

## Coach Playbook: what to edit

- **Playbook pages:** Markdown in `src/content/coach/`, ordered by `order`. Add a file to add a page.
- **Plan builder** (`/coach/plan-builder`): all its wording is in `src/content/coach-plan.json`.
  - `baseline`: steps in every plan.
  - `diagnostics`: the six "reading a stream" questions. `effects` maps an option id to the steps that
    answer adds (`weeks1to2`, `days1to30`, `days31to60`, `days61to90`, `risks`). Keys must match option ids.
  - `goals`: coaching goals (up to three can be chosen) and the steps each adds.
  - `cadences`, `exitCriteria`.
  - The plan also pulls the chosen stream's `first90Days`, `coachingFocus`, `risksToAgility` and `metrics`
    from `streams.json`. Layout and dates are built in `src/lib/coachPlan.ts`.
- Reusable bits from this phase: `SectionPage` (section landing with tools and page list),
  `lib/download.ts` (download / copy), and `<Markdown demote>` for documents shown inside a page.

## Ways of Working: what to edit

- **Practice pages:** Markdown in `src/content/ways-of-working/`, ordered by `order`.
- **Decision helper** (`/ways-of-working/which-approach`): `src/content/wow-helper.json`.
  - `approaches`: what can be recommended (ties go to the one listed first).
  - `questions[].options[].scores`: points per approach id (0 to 5).
  - `options[].addOns`: extra practices to suggest. Every approach and add-on id must be a page file.
- **Cadence calendars** (`/ways-of-working/cadences`): `src/content/cadences.json`. Each view has `columns`;
  each event has a `slot` (one of the columns), optional `span`, `models` (run/change/mixed) and optional `link`.
  The validator checks slots, spans and links.
- Fixed routes in this section: `/ways-of-working/which-approach`, `/ways-of-working/cadences`.

## Metrics: what to edit

- **Metric definitions:** `src/content/metrics.json`. Each metric has `definition`, `whyItMatters`,
  `howToCollect`, `howToRead`, `howToMisuse` (list), `suits` (run/change/mixed), `direction`
  (`higher-better`, `lower-better` or `context`), optional `unit` and `related` (other metric ids).
  Each is served at `/metrics/<id>`, linkable from content.
- **Never add benchmark or target numbers.** Baselines and targets come from GTIS's own data; the pages say so.
- **Scorecard builder** (`/metrics/scorecard`): uses `direction` to label trends; `context` metrics get no
  "better/worse" label. Links: `/metrics/scorecard?stream=<id>` loads that stream's metrics,
  `?add=<metric-id>` adds one. It is lazy-loaded so the charting library only downloads on that page.

## AI in GTIS: what to edit

- Pages are Markdown in `src/content/ai/`. `responsible-ai-checkpoints.md` and `guardrails.md` are
  `verified: false` because they depend on GTIS's own AI policy. When the policy is confirmed, replace
  "Link to your internal policy here" with the real link (a full https:// URL), fill in the placeholder
  table in `guardrails.md`, and set `verified: true`.

## Role lens, search and Resources: what to edit

- **Role lens** (`src/content/roles.json`): each role has `startHere` (3+ internal links with a reason; shown on
  Home and in an empty search box) and `focusSections` (top-level page keys starred in the sidebar and marked
  "Most useful for you" on Home). "Recommended for you" tags come from the `audience` field on Markdown pages,
  templates, FAQ items and reading-list items. The chosen role is saved in the browser.
- **Search** indexes everything automatically: streams, every Markdown page, templates, metrics, phases, tools,
  glossary terms, FAQ and reading list. Nothing to register. Ctrl+K / Cmd+K or the header button opens it.
  Tuning (field weights, fuzziness) is in `src/lib/search.ts`.
- **Resources:** `src/content/resources/glossary.json` (`seeAlso` must name other terms), `faq.json` (answers are
  Markdown, links validated), `reading-list.json` (optional `url` must be https), `changelog.json` (newest first;
  add an entry when you publish changes, and bump `version` in `site.json`).
- **Print:** header, sidebar and controls are hidden; page title, owner, review date and the footer notice print.
  Collapsed sections open automatically for printing, all tabs print, and external links show their address.

## How to add a template

Create `src/content/templates/<file-name>.md`. The library page picks it up automatically.

```md
---
title: Stream charter
purpose: Agree why the stream exists and how it will work, on one page.
whenToUse: In the first two weeks with a stream, and again when its scope changes.
category: stream-setup
audience: [coach, lead]
streamTypes: [run, change, mixed]
---
# Stream charter: [Stream name]

## Why we exist
...
```

- `category` is one of: `stream-setup`, `backlog`, `flow`, `planning`, `events`, `coaching`, `reporting`,
  `reliability`. Their labels live in `src/content/template-categories.json`.
- `audience` is role ids; `streamTypes` is service models. `owner` / `lastReviewed` optional.
- **The body must start with a `# Title` heading** (the validator enforces it), because Download saves only
  the body, without the front matter.
- **Do not put hub links (`/coach/...`) in a template body.** They break once the file is downloaded.
  Refer to hub pages by name in plain text instead.
- Write `[placeholders]` in square brackets, never followed directly by `(`, which Markdown would read
  as a link. Lines starting "Example:" show a filled-in answer.
- To show a template on a stream's "Templates used" tab, add its id to that stream's `templates` list.
- The library (`/templates`) filters by search, category, role and stream type, all kept in the URL.
  Each template page (`/templates/<id>`) has Preview/Markdown views, Copy, Download .md and Print.

## Adding a new kind of content

1. Add the zod schema in `src/lib/content/schema.ts`.
2. Register the file in `JSON_SPECS` (scripts/content-validator.ts) plus any cross-reference checks.
3. Export it from `src/lib/content/load.ts`.
4. Add a self-test case in `scripts/validate-content.selftest.ts`.
5. New route? Add it to `src/config/routes.ts` and `App.tsx`.

## Build phases

1. Scaffold, Tailwind, routing, layout, theme, this file. **(done)**
2. Content schema, types, loaders, `validate:content`. **(done)**
3. Streams: cards + filters, stream map (SVG dependency graph + table), detail tabs. **(done)**
4. Transformation: journey page, phase tracker (Home), checklists, pilot scoring, guide pages. **(done)**
5. Coach Playbook: 8 Markdown pages, section landing, 90-day plan builder (download .md). **(done)**
6. Ways of Working: 11 practice pages, decision helper, cadence calendars, links from streams. **(done)**
7. Templates: 23 templates, filterable library, detail pages with copy/download/print. **(done)**
8. Metrics (14 + detail pages + scorecard builder) and AI in GTIS (5 pages). **(done)**
9. Search + Ctrl/Cmd+K palette, role lens, Resources (glossary, FAQ, reading list, changelog), print. **(done)**
10. Accessibility pass, per-page titles, route code-splitting, README, docs/HOW-TO-UPDATE-CONTENT.md. **(done)**

Every section is built; no page shows a `BuildNote` any more.

## Accessibility: how it was checked, and how to re-check

Results at v1.0.0 (2026-12-06):
- **axe-core** (dev dependency), rules wcag2a/aa, wcag21a/aa, wcag22aa and best-practice: 0 violations on 28
  pages covering every page type, in light and in dark mode, plus the open search dialog and the mobile menu.
- **Lighthouse 13.7.0** on the built site (`npm run preview`): Home accessibility 100, best practices 100,
  performance 97; stream detail accessibility 100, best practices 100, performance 89.
- **Link crawl** of the built site from Home: 117 pages, none "Page not found", every page has an h1, and every
  network request stayed on the hub's own origin.

To re-run axe on a page in the dev server, in the browser console:
```js
await import('/node_modules/axe-core/axe.min.js'); (await axe.run()).violations
```
Rules to keep:
- Every `overflow-x-auto` scroll box: `relative` and `tabIndex={0}`. Give it `role="region"` + `aria-label` only if
  the label is unique on the page (Markdown tables are not named, because a page can have several).
- Tab panels carry a visually hidden h2, so headings go h1 > h2 > h3.
- Every `<aside>` has an `aria-label`; landmark names must be unique on a page.
- An icon button's accessible name must contain its visible text (WCAG 2.5.3).
- `PageHeader` sets `document.title`; every page must render a `PageHeader`.

## Performance notes

- Every page except Home and Not found is lazy-loaded (`page()` helper in `App.tsx`), behind one `<Suspense>` in
  `AppShell`. Add new pages the same way.
- The search palette (fuse.js + index) loads on first open; the scorecard page carries the chart library.
- `vite.config.ts` splits React/router and the Markdown pipeline into their own long-cached chunks.
- All content is in the initial `load` chunk on purpose: nav, breadcrumbs and links need it on every page.
  First load is about 208 KB gzipped (JS + CSS).
