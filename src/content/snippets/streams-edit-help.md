---
title: Add or edit a stream
---
All streams come from one file: `src/content/streams.json`. Change that file and the cards, filters, sidebar, stream map and search all update. Nothing else needs editing.

**To add a stream**, copy an existing entry, give it a new `id` (lowercase, dashes, no spaces, e.g. `identity-access`) and fill in every field. Lists need at least one item, except `dependenciesOn`, `metrics` and `templates`, which may be empty.

**To rename a stream**, change `name`. Leave `id` alone unless you want the web address to change. If you change an `id`, also update any other stream that lists it in `dependenciesOn`. The validator will point them out.

**To remove a stream**, delete its entry and remove its `id` from other streams' `dependenciesOn`.

**Before publishing**, run:

```
npm run validate:content
```

It catches missing fields, misspelt field names, dependencies on streams that do not exist and broken links. `npm run build` runs it automatically and stops if anything is wrong.

| Field | What to put in it |
| --- | --- |
| `serviceModel` | `run`, `change` or `mixed` |
| `dependenciesOn` | ids of streams this one waits on or needs |
| `metrics` | metric ids, e.g. `lead-time`, `time-to-restore` |
| `templates` | template ids, e.g. `stream-charter`, `wip-policy` |
| `first90Days` | three lists: `days1to30`, `days31to60`, `days61to90` |
| `verified` | `false` until confirmed with GTIS leadership |

The full field list is in `CLAUDE.md` in the project folder.
