# GTIS Execution Hub

A static web portal for the agile transformation of GTIS (Global Technology Infrastructure Services). It is the single place to find how the infrastructure streams are set up, how the transformation runs, and how an agile coach should approach each stream.

It is written for four audiences, each with its own "Start here" view: agile coaches, stream and tribe leads, product owners / Scrum Masters / squad members, and senior leadership.

**Live site:** <https://gtis-execution-hub.vercel.app/>, deployed by Vercel from the `main` branch. Every push to `main` publishes automatically.

> **Content is generic guidance.** The streams, the current transformation phase and the AI policy references are placeholders, marked *Unverified* in the hub until GTIS leadership confirms them. Confirm against internal policy before use.

## What is in it

| Section | What you get |
| --- | --- |
| Streams | 11 placeholder infrastructure streams, a stream map with a dependency graph, and per-stream tabs: overview, agile approach, coaching guide, metrics, first 90 days, templates |
| Transformation | Five phases (Discover, Align, Pilot, Scale, Sustain) with checklists, a pilot-stream scoring helper, and guides on resistance, leadership and 30/60/90 days |
| Coach Playbook | Eight practical pages and a 90-day coaching plan builder that downloads Markdown |
| Ways of Working | Eleven practice pages (Kanban, Scrum, Scrumban, SRE, platform as a product…), a "which approach fits my stream?" helper and cadence calendars |
| Templates | 23 Markdown templates to copy, download or print |
| Metrics | 14 flow and outcome metrics, with how to read and misuse them, and a scorecard builder with charts. No invented benchmarks |
| AI in GTIS | How the AI stream should work, and how AI assistants can help other streams within guardrails |
| Resources | Glossary, FAQ, reading list, changelog |

Search everything with **Ctrl K** (or **⌘K** on a Mac).

## Privacy

- No backend, no accounts, no analytics, no trackers, no external fonts or CDNs. Everything is bundled.
- Checklist ticks, scores, plans and the chosen role are saved only in the reader's own browser (`localStorage`).
- Nothing typed into the hub leaves the browser. Downloads are built in the browser.

## Run it locally

Requires **Node.js 20.19+ or 22.12+**.

```bash
npm install
npm run dev          # http://localhost:3022
```

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with live reload on port 3022 |
| `npm run validate:content` | Checks every content file: missing or misspelt fields, bad ids, broken links and anchors |
| `npm run test:content` | Self-test for the validator |
| `npm run build` | Validates content, runs the self-test, type-checks, then builds to `dist/`. Bad content stops the build. |
| `npm run preview` | Serves the built `dist/` locally to check it |

## Publish it

**Current setup:** the Vercel project `gtis-execution-hub` is connected to this GitHub repository. Pushing to `main` builds on Vercel and publishes `dist/` to <https://gtis-execution-hub.vercel.app/>. With Vercel's default build command (`npm run build`), the content validator runs first, so a push with broken content fails the deploy and the live site stays on the last good version. Keep that default in the Vercel project settings.

**Any other host:** `npm run build` produces a fully static site in `dist/`. Copy the contents of `dist/` to any static web host: an internal web server, SharePoint or intranet file hosting that serves HTML, GitHub Pages, Netlify, an S3 bucket, and so on.

- Paths are relative and routing uses the URL hash (`/#/streams`), so it works from any folder or sub-path with no server configuration.
- It must be **served over HTTP(S)**. Opening `dist/index.html` straight from disk (`file://`) does not work, because browsers block JavaScript modules on local files. Any static host, even `npm run preview` or `python -m http.server` in the `dist` folder, is enough.

## Updating content

All content lives in `src/content/` as JSON and Markdown. No code changes are needed to rename a stream, add a page or template, or correct guidance.

- **Content owners:** see [docs/HOW-TO-UPDATE-CONTENT.md](docs/HOW-TO-UPDATE-CONTENT.md) for step-by-step tasks.
- **Developers:** see [CLAUDE.md](CLAUDE.md) for the structure, content schema and conventions.

## Accessibility

- Semantic HTML, a skip link, visible focus, full keyboard support (including the search palette, tabs and menu), and `prefers-reduced-motion` respected.
- Light and dark themes, both checked for WCAG AA colour contrast.
- Checked with axe-core (WCAG 2.2 A/AA and best-practice rules) across 28 pages in light and dark mode, plus the open search dialog and mobile menu, with no violations, and with Lighthouse on the built site.
- Print styles for playbook, guide and template pages.

## Built with

React 18, TypeScript, Vite, Tailwind CSS, React Router (hash routing), react-markdown, fuse.js (search), lucide-react (icons), Recharts (scorecard charts). Development only: zod (content schemas), tsx, axe-core.
