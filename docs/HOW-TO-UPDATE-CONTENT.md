# How to update content

A practical guide for whoever looks after the hub's content. You do not need to know React. You will edit text files, run one check, and publish.

## The routine

1. **Open the project** in an editor such as VS Code.
2. **Start the preview:** run `npm run dev` and open <http://localhost:3022>. Pages update as you save.
3. **Edit** the file for what you are changing (see the table below).
4. **Check:** run `npm run validate:content`. It lists every problem with the file and the exact place, for example `streams "network".dependenciesOn: depends on "storage", which is not a stream id`. Fix and run it again until it says *Content validation passed*.
5. **Update the changelog** (`src/content/resources/changelog.json`) with a line about what changed, and bump `version` in `src/content/site.json` if you like.
6. **Build and publish:** run `npm run build` to make sure it passes, then commit and push to the `main` branch on GitHub. Vercel rebuilds and publishes <https://gtis-execution-hub.vercel.app/> within a minute or two. The build refuses to finish if content has errors, so a broken hub cannot be published by accident: the live site stays on the last good version. (To host somewhere else instead, copy the contents of `dist/` to that web server.)

First time only: install Node.js 20.19 or later, then run `npm install` in the project folder.

## Where things live

Everything is in `src/content/`.

| To change… | Edit |
| --- | --- |
| A stream: rename, add, remove, change its guidance | `streams.json` |
| Where GTIS is in the transformation | `transformation.json` → `currentPhase` |
| Phase activities, checklists, pilot criteria | `transformation.json` |
| Transformation guides (resistance, leadership, 30/60/90) | `transformation/*.md` |
| Coach playbook pages | `coach/*.md` |
| The coaching plan builder's steps and questions | `coach-plan.json` |
| Ways of working pages | `ways-of-working/*.md` |
| The "which approach fits?" questions and scoring | `wow-helper.json` |
| Cadence calendars | `cadences.json` |
| Templates | `templates/*.md` |
| Metric definitions | `metrics.json` |
| AI pages, including the AI guardrails | `ai/*.md` |
| "Start here" lists and highlighted sections per role | `roles.json` |
| Glossary, FAQ, reading list, changelog | `resources/*.json` |
| Page titles, summaries, owner and "Last reviewed" dates | `pages.json` |
| Short intros and help panels on pages | `snippets/*.md` |
| Site name, footer notice, default owner | `site.json` |

## Common tasks

### Confirm a placeholder

Anything marked *Unverified, confirm with GTIS leadership* has `"verified": false` (JSON) or `verified: false` (Markdown front matter). Once leadership confirms it, correct the content and change it to `true`. The badge disappears.

Places to look first:

- Every stream in `streams.json`.
- `currentPhase` in `transformation.json`.
- `ai/guardrails.md` and `ai/responsible-ai-checkpoints.md`: replace "Link to your internal policy here" with the real `https://` link and fill in the table of items to confirm.
- `ways-of-working/product-operating-model.md`.

### Rename a stream

Change its `name` in `streams.json`. Leave its `id` alone, because the `id` is its web address and other content links to it.

### Add a stream

Copy an existing stream entry in `streams.json`, give it a new `id` (lowercase letters, numbers and dashes, such as `identity-access`) and rewrite every field. Then run `npm run validate:content`: it will tell you if anything is missing or misspelt. The new stream appears on the streams page, the stream map, the sidebar, search and the tools automatically.

### Remove a stream

Delete its entry, then run the validator. It lists every other stream that still names it in `dependenciesOn`; remove it from those lists too.

### Move the transformation to the next phase

In `transformation.json`, change `currentPhase.id` to the next phase's id (`discover`, `align`, `pilot`, `scale` or `sustain`) and `asOf` to today's date (`YYYY-MM-DD`). Home and the journey page update.

### Add a page to a section

Create a new `.md` file in the section's folder, for example `coach/running-a-workshop-remotely.md`. Start it with:

```md
---
title: Running a workshop remotely
summary: One line that appears on cards and in search.
order: 9
audience: [coach, team]
---
## First heading

Your text here.
```

The file name becomes the address (`/coach/running-a-workshop-remotely`). `order` sets its position. `audience` decides who sees it as "Recommended for you" (`coach`, `lead`, `team`, `leadership`).

### Add a template

Create `templates/<name>.md`. Copy the front matter from an existing template (`title`, `purpose`, `whenToUse`, `category`, `audience`, `streamTypes`). The text must start with a `# Title` line, because downloads include only the text. Do not put links to hub pages in a template: they break once someone downloads it.

To show it on a stream's "Templates used" tab, add its file name (without `.md`) to that stream's `templates` list.

### Add a FAQ, glossary term or book

Add an entry to `resources/faq.json`, `resources/glossary.json` or `resources/reading-list.json`, following the entries already there. In the glossary, `seeAlso` must name other terms exactly as written.

## Writing tips

- Write like a practitioner talking to a colleague: short, concrete sentences and real infrastructure examples.
- Never put real names, internal numbers or confidential details in the hub. It is generic guidance.
- Do not add benchmark numbers for metrics. Baselines and targets must come from GTIS's own data.
- Link to other hub pages with a path starting with `/`, for example `[Kanban](/ways-of-working/kanban)`. To link to a heading on a page, add `#` and the heading in lowercase with dashes: `/coach/common-situations#leadership-wants-dates`. To open a stream tab: `/streams/network?tab=metrics`. The validator checks every link.
- Update `lastReviewed` (in the page's front matter or in `pages.json`) when you review a page. The validator warns when a review date is more than a year old.

## If the validator complains

| Message says | Usually means |
| --- | --- |
| `is missing (required field)` | A field was deleted or never added. Copy it from a similar entry. |
| `unknown field(s) "…"` | A field name is misspelt. Check its spelling against a similar entry. |
| `must be lowercase letters, numbers and single dashes` | An id or file name has spaces or capitals. |
| `link "…" goes to a page that does not exist` | A typo in a link, or the page was renamed. |
| `… has no heading "#…"` | The heading in a link does not match any heading on the target page. |
| `is not valid JSON` | A missing comma, quote or bracket. The message gives the position. |

Checklist ticks are saved in people's browsers against item ids. Changing the wording of a checklist item is safe; changing its `id` resets that tick for everyone.
