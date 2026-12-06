/**
 * Content loader for the app. Reads every JSON and Markdown file under src/content/ at build
 * time (Vite's import.meta.glob), so adding a file needs no code change.
 *
 * Validation happens in `npm run validate:content`, which `npm run build` runs first. This file
 * trusts that check and only casts types; it never throws on missing optional collections, so
 * sections that have not been written yet simply come back empty.
 */
import { DOC_COLLECTIONS, SNIPPETS_DIR, TEMPLATES_DIR, type DocCollectionKey } from '../../config/routes'
import pages from '../../content/pages.json'
import roles from '../../content/roles.json'
import site from '../../content/site.json'
import { parseFrontMatter } from './frontmatter'
import type {
  CadencesContent,
  ChangelogEntry,
  CoachPlanContent,
  CurrentPhase,
  DocFrontMatter,
  FaqItem,
  GlossaryTerm,
  Metric,
  MetricCategoryInfo,
  Phase,
  PilotCriterion,
  ReadingItem,
  Role,
  ServiceModel,
  ServiceModelInfo,
  Site,
  Stream,
  TemplateCategoryInfo,
  TemplateFrontMatter,
  WowHelperContent,
} from './schema'

const jsonFiles = import.meta.glob('../../content/**/*.json', { eager: true, import: 'default' }) as Record<
  string,
  unknown
>
const mdFiles = import.meta.glob('../../content/**/*.md', { eager: true, query: '?raw', import: 'default' }) as Record<
  string,
  string
>

const PREFIX = '../../content/'

function json<T>(relPath: string): T | undefined {
  return jsonFiles[PREFIX + relPath] as T | undefined
}

/** Fill in owner / lastReviewed when an item leaves them out. */
function withMeta<T extends { owner?: string; lastReviewed?: string }>(item: T, fallbackDate: string) {
  return { ...item, owner: item.owner ?? site.defaultOwner, lastReviewed: item.lastReviewed ?? fallbackDate }
}

// ---------- core ----------

export const SITE: Site = site
export const ROLE_LIST: Role[] = roles.roles
export const PAGES = pages

// ---------- streams ----------

export type StreamWithMeta = Stream & { owner: string; lastReviewed: string }

export const STREAMS: StreamWithMeta[] = (json<{ streams: Stream[] }>('streams.json')?.streams ?? []).map((s) =>
  withMeta(s, pages.streams.lastReviewed),
)
export const getStream = (id: string) => STREAMS.find((s) => s.id === id)
/** Streams that list `id` in their dependenciesOn. */
export const getDependents = (id: string) => STREAMS.filter((s) => s.dependenciesOn.includes(id))

// ---------- service models ----------

export const SERVICE_MODELS: ServiceModelInfo[] = json<{ models: ServiceModelInfo[] }>('service-models.json')?.models ?? []
export const getServiceModel = (id: ServiceModel) => SERVICE_MODELS.find((m) => m.id === id)

// ---------- transformation ----------

const transformation = json<{ intro: string; currentPhase: CurrentPhase; phases: Phase[]; pilotCriteria: PilotCriterion[] }>(
  'transformation.json',
)
export const TRANSFORMATION_INTRO = transformation?.intro ?? ''
export const CURRENT_PHASE: CurrentPhase | undefined = transformation?.currentPhase
export const PHASES: Phase[] = transformation?.phases ?? []
export const PILOT_CRITERIA: PilotCriterion[] = transformation?.pilotCriteria ?? []

// ---------- coaching plan builder ----------

export const COACH_PLAN: CoachPlanContent | undefined = json<CoachPlanContent>('coach-plan.json')

// ---------- ways of working tools ----------

export const WOW_HELPER: WowHelperContent | undefined = json<WowHelperContent>('wow-helper.json')
export const CADENCES: CadencesContent | undefined = json<CadencesContent>('cadences.json')

// ---------- metrics ----------

const metricsFile = json<{ categories: MetricCategoryInfo[]; metrics: Metric[] }>('metrics.json')
export const METRICS: Metric[] = metricsFile?.metrics ?? []
export const METRIC_CATEGORIES: MetricCategoryInfo[] = metricsFile?.categories ?? []
export const getMetric = (id: string) => METRICS.find((m) => m.id === id)
/** Streams whose `metrics` list includes this metric. */
export const getStreamsUsingMetric = (id: string) => STREAMS.filter((s) => s.metrics.includes(id))

// ---------- resources ----------

export const GLOSSARY: GlossaryTerm[] = json<{ terms: GlossaryTerm[] }>('resources/glossary.json')?.terms ?? []
export const FAQ: FaqItem[] = json<{ items: FaqItem[] }>('resources/faq.json')?.items ?? []
export const READING_LIST: ReadingItem[] = json<{ items: ReadingItem[] }>('resources/reading-list.json')?.items ?? []
export const CHANGELOG: ChangelogEntry[] = json<{ entries: ChangelogEntry[] }>('resources/changelog.json')?.entries ?? []

// ---------- Markdown: docs and templates ----------

export interface Doc extends DocFrontMatter {
  slug: string
  collection: DocCollectionKey
  owner: string
  lastReviewed: string
  body: string
}

export interface Template extends TemplateFrontMatter {
  id: string
  owner: string
  lastReviewed: string
  body: string
}

function slugOf(path: string) {
  return path.slice(path.lastIndexOf('/') + 1, -'.md'.length)
}

function filesIn(dir: string) {
  const prefix = PREFIX + dir + '/'
  return Object.entries(mdFiles).filter(([p]) => p.startsWith(prefix) && !p.slice(prefix.length).includes('/'))
}

function parsed(path: string, raw: string) {
  const doc = parseFrontMatter(raw)
  if (doc.errors.length && import.meta.env.DEV) console.warn(`[content] ${path}:`, doc.errors)
  return doc
}

const docsByCollection = Object.fromEntries(
  (Object.keys(DOC_COLLECTIONS) as DocCollectionKey[]).map((key) => {
    const sectionDate = pages[key].lastReviewed
    const docs = filesIn(DOC_COLLECTIONS[key].dir)
      .map(([path, raw]) => {
        const { data, body } = parsed(path, raw)
        return withMeta({ ...(data as unknown as DocFrontMatter), slug: slugOf(path), collection: key, body }, sectionDate)
      })
      .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
    return [key, docs]
  }),
) as Record<DocCollectionKey, Doc[]>

export const getDocs = (collection: DocCollectionKey): Doc[] => docsByCollection[collection]
export const getDoc = (collection: DocCollectionKey, slug: string) => docsByCollection[collection].find((d) => d.slug === slug)

export const TEMPLATES: Template[] = filesIn(TEMPLATES_DIR)
  .map(([path, raw]) => {
    const { data, body } = parsed(path, raw)
    return withMeta({ ...(data as unknown as TemplateFrontMatter), id: slugOf(path), body }, pages.templates.lastReviewed)
  })
  .sort((a, b) => a.title.localeCompare(b.title))
export const getTemplate = (id: string) => TEMPLATES.find((t) => t.id === id)

export const TEMPLATE_CATEGORIES: TemplateCategoryInfo[] =
  json<{ categories: TemplateCategoryInfo[] }>('template-categories.json')?.categories ?? []
export const getTemplateCategory = (id: string) => TEMPLATE_CATEGORIES.find((c) => c.id === id)
/** Streams whose `templates` list includes this template. */
export const getStreamsUsingTemplate = (id: string) => STREAMS.filter((s) => s.templates.includes(id))

// ---------- snippets ----------

const SNIPPETS = Object.fromEntries(
  filesIn(SNIPPETS_DIR).map(([path, raw]) => {
    const { data, body } = parsed(path, raw)
    return [slugOf(path), { title: String(data.title ?? ''), body }]
  }),
)
/** A short Markdown block from content/snippets/<id>.md. */
export const getSnippet = (id: string): { title: string; body: string } | undefined => SNIPPETS[id]
