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

Note: lucide-react 1.x renamed some icons (`Home` is `House`, `BarChart3` is `ChartBar`). Check
`node_modules/lucide-react/dist/lucide-react.d.ts` before importing a new icon.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on http://localhost:3022 |
| `npm run build` | Type-check then build to `dist/` |
| `npm run preview` | Serve the built `dist/` |
| `npm run validate:content` | Check content files for missing fields and broken links (added in build phase 2) |

`vite.config.ts` sets `base: './'`, so `dist/` can be dropped on any static host or sub-path.

## Structure

```
src/
  content/            All editable content (JSON + Markdown). The owner edits here.
    site.json         Portal name, org name, footer notice, version
    pages.json        Title, summary, owner and lastReviewed for every top-level page
    roles.json        The four role-lens audiences
  config/nav.ts       Route -> label/icon/order for the sidebar. Labels for pages come from pages.json.
  lib/                storage.ts (safe localStorage), theme.tsx, role.tsx (role lens), hooks
  components/layout/  AppShell, Header, SidebarNav, MobileDrawer, Breadcrumbs, Footer
  components/ui/      PageHeader (shows Owner + Last reviewed), Card, UnverifiedBadge, BuildNote
  pages/              One component per route
  styles/index.css    Tailwind import, design tokens (light + dark), focus ring, reduced motion, print
```

### Design tokens

Use the semantic Tailwind colours, not raw palette colours, so light and dark mode both work:
`bg-canvas`, `bg-surface`, `bg-surface-2`, `border-line`, `text-ink`, `text-muted`, `text-accent`,
`bg-accent` / `text-accent-ink`, `bg-accent-soft`, `bg-warn-soft` / `text-warn-ink` / `border-warn-line`.
Values are defined once in `src/styles/index.css` for `:root` and `.dark`.

### Page metadata

Every page renders `<PageHeader pageKey="..." />`, which reads `owner` and `lastReviewed` from
`src/content/pages.json`. Sub-pages (a stream, a playbook section, a template) pass their own `owner` /
`lastReviewed` from their own content file's metadata.

## How to add or change a stream

Streams are defined in one file: `src/content/streams.json` (created in build phase 2/3). Adding, renaming or
removing an entry there updates cards, filters, navigation, the dependency map and search.

Each stream object:

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | URL slug, lowercase-with-dashes. Changing it changes the URL. |
| `name` | string | Display name |
| `shortDescription` | string | One line for cards |
| `purpose` | string | A short paragraph |
| `typicalWorkTypes` | string[] | e.g. "Firewall rule changes", "Capacity upgrades" |
| `serviceModel` | `"run"` \| `"change"` \| `"mixed"` | Drives the recommended ways of working |
| `keyStakeholders` | string[] | Roles, never real names |
| `dependenciesOn` | string[] | Other stream **ids**. The validator fails on an unknown id. |
| `risksToAgility` | string[] | |
| `recommendedWaysOfWorking` | string[] | |
| `suggestedFirstSteps` | string[] | |
| `coachingFocus` | string[] | |
| `metrics` | string[] | Metric ids from the metrics content |
| `verified` | boolean | `false` shows the Unverified badge |

After editing, run `npm run validate:content` then `npm run build`.

## How to add a template

Templates are Markdown files in `src/content/templates/` (created in build phase 7), one file per template,
with front-matter metadata: `title`, `purpose`, `whenToUse`, `audience`, `streamTypeFit`, `owner`,
`lastReviewed`. The library page picks up every file in that folder automatically. Exact format is documented
here once phase 7 lands.

## Build phases

1. Scaffold, Tailwind, routing, layout, theme, this file. **(done)**
2. Content schema, types, loaders, `validate:content`.
3. Streams. 4. Transformation. 5. Coach Playbook. 6. Ways of Working. 7. Templates.
8. Metrics + AI. 9. Search, command palette, role lens, print. 10. Accessibility, README, update guide.

Pages not yet built show a `BuildNote`. Remove it when the phase lands.
