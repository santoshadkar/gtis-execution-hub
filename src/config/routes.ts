/**
 * Route registry: the single list of URLs the hub serves. Plain data (no React) so the
 * content validator can import it to check internal links.
 *
 * When you add a route in App.tsx, add it here too, or links to it will fail validation.
 */

/** Top-level pages. Each has an entry in content/pages.json under `pageKey`. */
export const STATIC_PAGES = [
  { path: '/', pageKey: 'home', label: 'Home' },
  { path: '/streams', pageKey: 'streams', label: 'Streams' },
  { path: '/transformation', pageKey: 'transformation', label: 'Transformation' },
  { path: '/coach', pageKey: 'coach', label: 'Coach Playbook' },
  { path: '/ways-of-working', pageKey: 'waysOfWorking', label: 'Ways of Working' },
  { path: '/templates', pageKey: 'templates', label: 'Templates' },
  { path: '/metrics', pageKey: 'metrics', label: 'Metrics' },
  { path: '/ai', pageKey: 'ai', label: 'AI in GTIS' },
  { path: '/resources', pageKey: 'resources', label: 'Resources' },
] as const

/** Page keys in pages.json that are not top-level nav entries. */
export const EXTRA_PAGE_KEYS = [
  'notFound',
  'streamMap',
  'pilotScoring',
  'planBuilder',
  'wowHelper',
  'cadences',
  'scorecard',
  'glossary',
  'faq',
  'readingList',
  'changelog',
] as const

/**
 * Folders of Markdown pages under src/content/. Every `<dir>/<slug>.md` is served at `<base>/<slug>`.
 * `phase` is the build phase that creates the folder; before then the folder may be absent.
 */
export const DOC_COLLECTIONS = {
  transformation: { dir: 'transformation', base: '/transformation', phase: 4 },
  coach: { dir: 'coach', base: '/coach', phase: 5 },
  waysOfWorking: { dir: 'ways-of-working', base: '/ways-of-working', phase: 6 },
  ai: { dir: 'ai', base: '/ai', phase: 8 },
} as const

export type DocCollectionKey = keyof typeof DOC_COLLECTIONS

/** Templates: `templates/<id>.md` is served at `/templates/<id>`. */
export const TEMPLATES_DIR = 'templates'
export const TEMPLATES_BASE = '/templates'

/** Streams: each entry in streams.json is served at `/streams/<id>`. */
export const STREAMS_BASE = '/streams'

/** Metrics: each entry in metrics.json is served at `/metrics/<id>`. */
export const METRICS_BASE = '/metrics'

/**
 * Fixed sub-routes: tools and sub-pages that are not Markdown docs, as full paths
 * (e.g. "/transformation/pilot-scoring"). A doc, template or stream may not take one of these URLs.
 * Added as each build phase creates them.
 */
export const FIXED_SUBROUTES: string[] = [
  '/streams/map',
  '/transformation/pilot-scoring',
  '/coach/plan-builder',
  '/ways-of-working/which-approach',
  '/ways-of-working/cadences',
  '/metrics/scorecard',
  '/resources/glossary',
  '/resources/faq',
  '/resources/reading-list',
  '/resources/changelog',
]

export const streamPath = (id: string) => `${STREAMS_BASE}/${id}`
export const templatePath = (id: string) => `${TEMPLATES_BASE}/${id}`
export const metricPath = (id: string) => `${METRICS_BASE}/${id}`
export const docPath = (collection: DocCollectionKey, slug: string) => `${DOC_COLLECTIONS[collection].base}/${slug}`

/** Snippets (content/snippets/<id>.md) that pages embed. The validator fails if one is missing. */
export const REQUIRED_SNIPPETS = [
  'streams-intro',
  'streams-edit-help',
  'stream-map-help',
  'pilot-scoring-help',
  'coach-intro',
  'plan-builder-help',
  'wow-intro',
  'wow-helper-help',
  'cadences-help',
  'templates-intro',
  'metrics-intro',
  'scorecard-help',
  'ai-intro',
  'home-intro',
] as const
export const SNIPPETS_DIR = 'snippets'

/** Detail-page tabs for a stream, linkable as /streams/<id>?tab=<tab>. */
export const STREAM_TABS = ['overview', 'agile-approach', 'coaching-guide', 'metrics', 'first-90-days', 'templates'] as const
