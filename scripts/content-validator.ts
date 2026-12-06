/**
 * Content validator core. Pure function over an in-memory file map so it can be run against the
 * real src/content folder (validate-content.ts) and against test fixtures (validate-content.selftest.ts).
 *
 * Checks:
 *  - every JSON file parses and matches its schema (missing fields, wrong types, typo'd field names)
 *  - every Markdown file has valid front matter for its folder
 *  - ids are unique, and cross-references point at things that exist
 *    (stream dependencies, stream metrics, stream templates, audience role ids)
 *  - every link in content resolves: internal routes, same-page and cross-page #anchors
 *  - lastReviewed dates are not in the future or more than a year old (warning)
 */
import type { z } from 'zod'
import {
  DOC_COLLECTIONS,
  EXTRA_PAGE_KEYS,
  FIXED_SUBROUTES,
  REQUIRED_SNIPPETS,
  SNIPPETS_DIR,
  STATIC_PAGES,
  STREAM_TABS,
  METRICS_BASE,
  STREAMS_BASE,
  TEMPLATES_BASE,
  TEMPLATES_DIR,
  type DocCollectionKey,
} from '../src/config/routes'
import { parseFrontMatter } from '../src/lib/content/frontmatter'
import { classifyLink, extractLinks, headingIds, routeOf } from '../src/lib/content/links'
import {
  cadencesFileSchema,
  changelogFileSchema,
  coachPlanFileSchema,
  docFrontMatterSchema,
  faqFileSchema,
  glossaryFileSchema,
  metricCategory,
  metricsFileSchema,
  pagesSchema,
  readingListFileSchema,
  rolesSchema,
  serviceModelsFileSchema,
  siteSchema,
  snippetFrontMatterSchema,
  streamsFileSchema,
  templateCategoriesFileSchema,
  templateCategory,
  templateFrontMatterSchema,
  transformationFileSchema,
  wowHelperFileSchema,
} from '../src/lib/content/schema'

export type Level = 'error' | 'warning' | 'info'
export interface Issue {
  level: Level
  file: string
  where?: string
  message: string
}
export interface Report {
  issues: Issue[]
  stats: { files: number; links: number; unverified: number }
}
/** Path relative to src/content, forward slashes -> file text. */
export type Files = Map<string, string>

interface JsonSpec {
  schema: z.ZodType
  /** Required files must exist. Optional ones belong to a later build phase. */
  required: boolean
  phase?: number
}

const JSON_SPECS: Record<string, JsonSpec> = {
  'site.json': { schema: siteSchema, required: true },
  'pages.json': { schema: pagesSchema, required: true },
  'roles.json': { schema: rolesSchema, required: true },
  'service-models.json': { schema: serviceModelsFileSchema, required: true },
  'streams.json': { schema: streamsFileSchema, required: true },
  'transformation.json': { schema: transformationFileSchema, required: true },
  'coach-plan.json': { schema: coachPlanFileSchema, required: true },
  'wow-helper.json': { schema: wowHelperFileSchema, required: true },
  'cadences.json': { schema: cadencesFileSchema, required: true },
  'template-categories.json': { schema: templateCategoriesFileSchema, required: true },
  'metrics.json': { schema: metricsFileSchema, required: true },
  'resources/glossary.json': { schema: glossaryFileSchema, required: true },
  'resources/faq.json': { schema: faqFileSchema, required: true },
  'resources/reading-list.json': { schema: readingListFileSchema, required: true },
  'resources/changelog.json': { schema: changelogFileSchema, required: true },
}

const STALE_DAYS = 365

/** Readable location for a zod issue path, e.g. `streams[2] "network".dependenciesOn[0]`. */
function describePath(data: unknown, path: readonly PropertyKey[]): string {
  let out = ''
  let cur: unknown = data
  for (const key of path) {
    if (typeof key === 'number') {
      out += `[${key}]`
      cur = Array.isArray(cur) ? cur[key] : undefined
      const id = cur && typeof cur === 'object' ? ((cur as Record<string, unknown>).id ?? (cur as Record<string, unknown>).term) : undefined
      if (typeof id === 'string') out += ` "${id}"`
    } else {
      out += (out ? '.' : '') + String(key)
      cur = cur && typeof cur === 'object' ? (cur as Record<string, unknown>)[key as string] : undefined
    }
  }
  return out || '(top level)'
}

function zodIssues(file: string, data: unknown, error: z.ZodError, prefix = ''): Issue[] {
  return error.issues.map((iss) => {
    let message = iss.message
    if (iss.code === 'unrecognized_keys') message = `unknown field(s) ${iss.keys.map((k) => `"${k}"`).join(', ')}. Check the spelling against CLAUDE.md`
    else if (iss.code === 'invalid_type' && iss.input === undefined) message = 'is missing (required field)'
    return { level: 'error' as const, file, where: prefix + describePath(data, iss.path), message }
  })
}

function duplicates(values: string[]): string[] {
  const seen = new Set<string>()
  const dup = new Set<string>()
  for (const v of values) (seen.has(v) ? dup : seen).add(v)
  return [...dup]
}

/** Every string inside a JSON value, with its path, for link scanning. */
function* strings(value: unknown, path: (string | number)[] = []): Generator<[string, (string | number)[]]> {
  if (typeof value === 'string') yield [value, path]
  else if (Array.isArray(value)) for (const [i, v] of value.entries()) yield* strings(v, [...path, i])
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) yield* strings(v, [...path, k])
}

export function validateContent(files: Files, today = new Date()): Report {
  const issues: Issue[] = []
  const err = (file: string, message: string, where?: string) => issues.push({ level: 'error', file, where, message })
  const warn = (file: string, message: string, where?: string) => issues.push({ level: 'warning', file, where, message })
  const info = (file: string, message: string) => issues.push({ level: 'info', file, message })
  let unverified = 0

  // ---------- 1. Parse and schema-check JSON ----------
  const data: Record<string, unknown> = {}
  const valid: Record<string, boolean> = {}
  for (const [file, spec] of Object.entries(JSON_SPECS)) {
    const raw = files.get(file)
    if (raw === undefined) {
      if (spec.required) err(file, 'file is missing')
      else info(file, `not created yet (build phase ${spec.phase})`)
      continue
    }
    try {
      data[file] = JSON.parse(raw)
    } catch (e) {
      err(file, `is not valid JSON: ${(e as Error).message}`)
      continue
    }
    const result = spec.schema.safeParse(data[file])
    valid[file] = result.success
    if (!result.success) issues.push(...zodIssues(file, data[file], result.error))
  }

  // ---------- 2. Parse Markdown ----------
  interface MdDoc {
    file: string
    route: string
    kind: 'doc' | 'template' | 'snippet'
    data: Record<string, unknown>
    body: string
    ok: boolean
  }
  const mdDocs: MdDoc[] = []
  const docDirs = new Map<string, DocCollectionKey>(
    (Object.keys(DOC_COLLECTIONS) as DocCollectionKey[]).map((k) => [DOC_COLLECTIONS[k].dir, k]),
  )
  const seenDirs = new Set<string>()

  for (const [file, raw] of files) {
    const known = file in JSON_SPECS
    const slash = file.lastIndexOf('/')
    const dir = slash === -1 ? '' : file.slice(0, slash)
    const name = file.slice(slash + 1)

    if (file.endsWith('.json')) {
      if (!known) warn(file, 'is not a known content file, so nothing reads it. Check the name or location')
      continue
    }
    if (!file.endsWith('.md')) {
      warn(file, 'unexpected file type in src/content (only .json and .md are read)')
      continue
    }
    const isTemplate = dir === TEMPLATES_DIR
    const isSnippet = dir === SNIPPETS_DIR
    const collection = docDirs.get(dir)
    if (!isTemplate && !isSnippet && !collection) {
      warn(file, `Markdown file is outside the known folders (${[TEMPLATES_DIR, SNIPPETS_DIR, ...docDirs.keys()].join(', ')}), so nothing reads it`)
      continue
    }
    seenDirs.add(dir)
    const slug = name.slice(0, -3)
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
      err(file, 'file name must be lowercase letters, numbers and single dashes, because it becomes the URL')
    }
    // Snippets are not pages; their pseudo-route only keys their anchors for link checking.
    const route = isSnippet
      ? `snippet:${slug}`
      : isTemplate
        ? `${TEMPLATES_BASE}/${slug}`
        : `${DOC_COLLECTIONS[collection!].base}/${slug}`
    if (FIXED_SUBROUTES.includes(route)) err(file, `"${route}" is already used by a built-in page. Rename the file`)

    const fm = parseFrontMatter(raw)
    for (const e of fm.errors) err(file, e, 'front matter')
    const schema = isSnippet ? snippetFrontMatterSchema : isTemplate ? templateFrontMatterSchema : docFrontMatterSchema
    const result = schema.safeParse(fm.data)
    if (!result.success) issues.push(...zodIssues(file, fm.data, result.error, 'front matter: '))
    if (!fm.body.trim()) err(file, 'has no content below the front matter')
    if (fm.data.verified === false) unverified++
    mdDocs.push({ file, route, kind: isSnippet ? 'snippet' : isTemplate ? 'template' : 'doc', data: fm.data, body: fm.body, ok: result.success && !fm.errors.length })
  }
  for (const [dir, key] of docDirs) {
    if (!seenDirs.has(dir)) info(`${dir}/`, `not created yet (build phase ${DOC_COLLECTIONS[key].phase})`)
  }
  if (!seenDirs.has(TEMPLATES_DIR)) info(`${TEMPLATES_DIR}/`, 'not created yet (build phase 7)')
  for (const id of REQUIRED_SNIPPETS) {
    if (!files.has(`${SNIPPETS_DIR}/${id}.md`)) err(`${SNIPPETS_DIR}/${id}.md`, 'file is missing (a page embeds this snippet)')
  }

  // ---------- 3. Cross-references ----------
  type Rec = Record<string, unknown>
  const roles = valid['roles.json'] ? ((data['roles.json'] as Rec).roles as Rec[]) : []
  const roleIds = new Set(roles.map((r) => r.id as string))
  for (const d of duplicates(roles.map((r) => r.id as string))) err('roles.json', `role id "${d}" is used more than once`)
  const topKeys = STATIC_PAGES.map((p) => p.pageKey as string)
  for (const r of roles) {
    for (const k of r.focusSections as string[]) {
      if (!topKeys.includes(k)) err('roles.json', `focusSections "${k}" is not a top-level page. Use one of: ${topKeys.join(', ')}`, `roles "${r.id}"`)
    }
  }

  if (valid['resources/glossary.json']) {
    const terms = ((data['resources/glossary.json'] as Rec).terms as Rec[]).map((t) => (t.term as string).toLowerCase())
    for (const d of duplicates(terms)) err('resources/glossary.json', `term "${d}" is defined twice`)
    for (const t of (data['resources/glossary.json'] as Rec).terms as Rec[]) {
      for (const s of (t.seeAlso as string[] | undefined) ?? []) {
        if (!terms.includes(s.toLowerCase())) err('resources/glossary.json', `see-also "${s}" is not a term in the glossary`, `terms "${t.term}"`)
      }
    }
  }

  if (valid['pages.json']) {
    const pages = data['pages.json'] as Rec
    for (const key of [...STATIC_PAGES.map((p) => p.pageKey), ...EXTRA_PAGE_KEYS]) {
      if (!(key in pages)) err('pages.json', `no entry for page "${key}"`)
    }
    const knownKeys = new Set<string>([...STATIC_PAGES.map((p) => p.pageKey), ...EXTRA_PAGE_KEYS])
    for (const key of Object.keys(pages)) if (!knownKeys.has(key)) warn('pages.json', `entry "${key}" does not match any page`)
  }

  const checkAudience = (file: string, where: string, audience: unknown) => {
    if (!Array.isArray(audience) || !roleIds.size) return
    for (const a of audience) if (!roleIds.has(a)) err(file, `unknown role "${a}". Known roles: ${[...roleIds].join(', ')}`, where)
  }

  const metricIds = valid['metrics.json'] ? new Set(((data['metrics.json'] as Rec).metrics as Rec[]).map((m) => m.id as string)) : null
  if (metricIds) {
    for (const d of duplicates(((data['metrics.json'] as Rec).metrics as Rec[]).map((m) => m.id as string))) err('metrics.json', `metric id "${d}" is used more than once`)
    const catIds = ((data['metrics.json'] as Rec).categories as Rec[]).map((c) => c.id as string)
    for (const id of metricCategory.options) if (!catIds.includes(id)) err('metrics.json', `no entry in categories for "${id}"`)
    for (const m of (data['metrics.json'] as Rec).metrics as Rec[]) {
      if (FIXED_SUBROUTES.includes(`${METRICS_BASE}/${m.id}`)) err('metrics.json', `id "${m.id}" clashes with a built-in page`, `metrics "${m.id}"`)
      for (const r of (m.related as string[] | undefined) ?? []) {
        if (r === m.id) err('metrics.json', 'a metric cannot be related to itself', `metrics "${m.id}".related`)
        else if (!metricIds.has(r)) err('metrics.json', `related metric "${r}" does not exist`, `metrics "${m.id}".related`)
      }
    }
  }
  const templateIds = mdDocs.some((d) => d.kind === 'template')
    ? new Set(mdDocs.filter((d) => d.kind === 'template').map((d) => d.route.slice(TEMPLATES_BASE.length + 1)))
    : null

  const streams = valid['streams.json'] ? ((data['streams.json'] as Rec).streams as Rec[]) : []
  const streamIds = new Set(streams.map((s) => s.id as string))
  for (const d of duplicates(streams.map((s) => s.id as string))) err('streams.json', `stream id "${d}" is used more than once`)
  for (const d of duplicates(streams.map((s) => (s.name as string).toLowerCase()))) warn('streams.json', `two streams are named "${d}"`)
  for (const s of streams) {
    const at = `streams "${s.id}"`
    if (FIXED_SUBROUTES.includes(`${STREAMS_BASE}/${s.id}`)) err('streams.json', `id "${s.id}" clashes with a built-in page`, at)
    if (s.verified === false) unverified++
    for (const dep of s.dependenciesOn as string[]) {
      if (dep === s.id) err('streams.json', 'a stream cannot depend on itself', `${at}.dependenciesOn`)
      else if (!streamIds.has(dep)) err('streams.json', `depends on "${dep}", which is not a stream id. Known ids: ${[...streamIds].join(', ')}`, `${at}.dependenciesOn`)
    }
    for (const d of duplicates(s.dependenciesOn as string[])) warn('streams.json', `"${d}" is listed twice`, `${at}.dependenciesOn`)
    for (const m of s.metrics as string[]) {
      if (metricIds && !metricIds.has(m)) err('streams.json', `unknown metric "${m}" (not in metrics.json)`, `${at}.metrics`)
    }
    for (const t of s.templates as string[]) {
      if (templateIds && !templateIds.has(t)) err('streams.json', `unknown template "${t}" (no templates/${t}.md)`, `${at}.templates`)
    }
  }
  if (streams.length && !metricIds) info('streams.json', 'stream metric ids are not checked until metrics.json exists (phase 8)')
  if (streams.length && !templateIds) info('streams.json', 'stream template ids are not checked until templates/ exists (phase 7)')

  if (valid['service-models.json']) {
    const ids = ((data['service-models.json'] as Rec).models as Rec[]).map((m) => m.id as string)
    for (const id of ['run', 'change', 'mixed']) if (!ids.includes(id)) err('service-models.json', `no entry for "${id}"`)
  }

  if (valid['coach-plan.json']) {
    const plan = data['coach-plan.json'] as Rec
    const diags = plan.diagnostics as Rec[]
    for (const d of duplicates(diags.map((x) => x.id as string))) err('coach-plan.json', `diagnostic id "${d}" is used more than once`)
    for (const d of diags) {
      const optionIds = (d.options as Rec[]).map((o) => o.id as string)
      for (const dup of duplicates(optionIds)) err('coach-plan.json', `option id "${dup}" is used more than once`, `diagnostics "${d.id}"`)
      for (const key of Object.keys(d.effects as Rec)) {
        if (!optionIds.includes(key)) err('coach-plan.json', `effect "${key}" does not match an option id (${optionIds.join(', ')})`, `diagnostics "${d.id}".effects`)
      }
    }
    for (const d of duplicates((plan.goals as Rec[]).map((g) => g.id as string))) err('coach-plan.json', `goal id "${d}" is used more than once`)
    for (const d of duplicates((plan.cadences as Rec[]).map((c) => c.id as string))) err('coach-plan.json', `cadence id "${d}" is used more than once`)
  }

  const wowBase = DOC_COLLECTIONS.waysOfWorking.base + '/'
  const wowSlugs = new Set(mdDocs.filter((d) => d.route.startsWith(wowBase)).map((d) => d.route.slice(wowBase.length)))

  if (valid['wow-helper.json']) {
    const h = data['wow-helper.json'] as Rec
    const approaches = (h.approaches as Rec[]).map((a) => a.id as string)
    const addOns = (h.addOns as Rec[]).map((a) => a.id as string)
    for (const id of [...approaches, ...addOns]) {
      if (!wowSlugs.has(id)) err('wow-helper.json', `"${id}" has no page (ways-of-working/${id}.md)`)
    }
    for (const d of duplicates(approaches)) err('wow-helper.json', `approach "${d}" is listed twice`)
    for (const q of h.questions as Rec[]) {
      for (const o of q.options as Rec[]) {
        const where = `questions "${q.id}".options "${o.id}"`
        for (const key of Object.keys(o.scores as Rec)) {
          if (!approaches.includes(key)) err('wow-helper.json', `scores "${key}", which is not an approach id (${approaches.join(', ')})`, where)
        }
        for (const a of (o.addOns as string[] | undefined) ?? []) {
          if (!addOns.includes(a)) err('wow-helper.json', `add-on "${a}" is not in addOns`, where)
        }
      }
    }
  }

  if (valid['template-categories.json']) {
    const ids = ((data['template-categories.json'] as Rec).categories as Rec[]).map((c) => c.id as string)
    for (const id of templateCategory.options) if (!ids.includes(id)) err('template-categories.json', `no entry for category "${id}"`)
    for (const d of duplicates(ids)) err('template-categories.json', `category "${d}" is listed twice`)
  }
  // Templates must start with a "# Title" heading so a downloaded file stands on its own.
  for (const d of mdDocs.filter((x) => x.kind === 'template')) {
    if (!/^#\s+\S/.test(d.body.trimStart())) err(d.file, 'body must start with a "# Title" heading, so the downloaded file has a title')
  }

  if (valid['cadences.json']) {
    for (const v of (data['cadences.json'] as Rec).views as Rec[]) {
      const cols = v.columns as string[]
      for (const d of duplicates((v.events as Rec[]).map((e) => e.id as string))) err('cadences.json', `event id "${d}" is used more than once`, `views "${v.id}"`)
      for (const e of v.events as Rec[]) {
        const where = `views "${v.id}".events "${e.id}"`
        const start = cols.indexOf(e.slot as string)
        if (start === -1) err('cadences.json', `slot "${e.slot}" is not one of the columns (${cols.join(', ')})`, where)
        else if (start + ((e.span as number | undefined) ?? 1) > cols.length) err('cadences.json', `span runs past the last column`, where)
      }
    }
  }

  if (valid['transformation.json']) {
    const t = data['transformation.json'] as Rec
    const phases = t.phases as Rec[]
    for (const d of duplicates(phases.map((p) => p.id as string))) err('transformation.json', `phase id "${d}" is used more than once`)
    const current = (t.currentPhase as Rec).id as string
    if (!phases.some((p) => p.id === current)) {
      err('transformation.json', `"${current}" is not a phase id. Known ids: ${phases.map((p) => p.id).join(', ')}`, 'currentPhase.id')
    }
    if ((t.currentPhase as Rec).verified === false) unverified++
    for (const p of phases) {
      if (p.verified === false) unverified++
      for (const d of duplicates((p.checklist as Rec[]).map((c) => c.id as string))) err('transformation.json', `checklist id "${d}" is used more than once`, `phases "${p.id}"`)
    }
    for (const d of duplicates((t.pilotCriteria as Rec[]).map((c) => c.id as string))) err('transformation.json', `pilot criterion id "${d}" is used more than once`)
  }

  for (const file of ['resources/faq.json', 'resources/reading-list.json']) {
    if (!valid[file]) continue
    for (const [i, item] of ((data[file] as Rec).items as Rec[]).entries()) checkAudience(file, `items[${i}].audience`, item.audience)
  }
  for (const d of mdDocs) checkAudience(d.file, 'front matter: audience', d.data.audience)

  // ---------- 4. Dates ----------
  const checkDate = (file: string, where: string, value: unknown) => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return
    const days = (today.getTime() - new Date(value + 'T00:00:00Z').getTime()) / 86_400_000
    if (days < -1) warn(file, `lastReviewed ${value} is in the future`, where)
    else if (days > STALE_DAYS) warn(file, `lastReviewed ${value} is more than a year ago. Time for a review?`, where)
  }
  if (valid['pages.json']) for (const [k, p] of Object.entries(data['pages.json'] as Rec)) checkDate('pages.json', k, (p as Rec).lastReviewed)
  for (const s of streams) checkDate('streams.json', `streams "${s.id}"`, s.lastReviewed)
  if (valid['transformation.json']) checkDate('transformation.json', 'currentPhase.asOf', ((data['transformation.json'] as Rec).currentPhase as Rec).asOf)
  for (const d of mdDocs) checkDate(d.file, 'front matter', d.data.lastReviewed)

  // ---------- 5. Links ----------
  const routes = new Set<string>([
    ...STATIC_PAGES.map((p) => p.path),
    ...FIXED_SUBROUTES,
    ...[...streamIds].map((id) => `${STREAMS_BASE}/${id}`),
    ...[...(metricIds ?? [])].map((id) => `${METRICS_BASE}/${id}`),
    ...mdDocs.filter((d) => d.kind !== 'snippet').map((d) => d.route),
  ])
  const anchorsByRoute = new Map(mdDocs.map((d) => [d.route, headingIds(d.body)]))
  let linkCount = 0

  const checkLink = (file: string, where: string, href: string, ownAnchors?: Set<string>) => {
    linkCount++
    const kind = classifyLink(href)
    if (kind === 'invalid') {
      err(file, `link "${href}" is not usable. Use /path for pages in the hub or a full https:// address for other sites`, where)
    } else if (kind === 'anchor') {
      if (ownAnchors && !ownAnchors.has(href.slice(1))) err(file, `link "${href}" points to a heading that does not exist on this page`, where)
    } else if (kind === 'internal') {
      const route = routeOf(href)
      if (!routes.has(route)) {
        err(file, `link "${href}" goes to a page that does not exist`, where)
      } else {
        const tab = /[?&]tab=([^&#]+)/.exec(href)?.[1]
        if (tab && route.startsWith(STREAMS_BASE + '/') && !(STREAM_TABS as readonly string[]).includes(tab)) {
          err(file, `link "${href}": unknown tab "${tab}". Tabs: ${STREAM_TABS.join(', ')}`, where)
        }
        const hash = href.includes('#') ? href.slice(href.indexOf('#') + 1) : ''
        const targetAnchors = anchorsByRoute.get(route)
        if (hash && targetAnchors && !targetAnchors.has(hash)) err(file, `link "${href}": page exists but has no heading "#${hash}"`, where)
      }
    } else if (kind === 'external' && href.startsWith('http://')) {
      warn(file, `link "${href}" uses http://. Prefer https://`, where)
    }
  }

  for (const [file, value] of Object.entries(data)) {
    for (const [s, path] of strings(value)) {
      for (const href of extractLinks(s)) checkLink(file, describePath(value, path), href)
    }
  }
  for (const d of mdDocs) {
    const own = anchorsByRoute.get(d.route)
    for (const href of extractLinks(d.body)) checkLink(d.file, 'body', href, own)
  }
  // Plain (non-Markdown) link fields.
  for (const r of roles) {
    for (const [i, s] of (r.startHere as Rec[]).entries()) {
      const to = s.to as string
      if (classifyLink(to) !== 'internal') err('roles.json', `"${to}" must be a page in the hub, starting with /`, `roles "${r.id}".startHere[${i}]`)
      else checkLink('roles.json', `roles "${r.id}".startHere[${i}]`, to)
    }
  }
  if (valid['cadences.json']) {
    for (const v of (data['cadences.json'] as Rec).views as Rec[]) {
      for (const e of v.events as Rec[]) if (e.link) checkLink('cadences.json', `views "${v.id}".events "${e.id}".link`, e.link as string)
    }
  }

  return { issues, stats: { files: files.size, links: linkCount, unverified } }
}
