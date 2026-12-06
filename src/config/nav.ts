import type { LucideIcon } from 'lucide-react'
import { Bot, ChartBar, Compass, FileText, House, Layers, Library, Route, Workflow } from 'lucide-react'
import { getDocs, getTemplate, METRICS, PAGES, STREAMS } from '../lib/content/load'
import { docPath, EXTRA_PAGE_KEYS, metricPath, STATIC_PAGES, streamPath, TEMPLATES_BASE, type DocCollectionKey } from './routes'

export type PageKey = (typeof STATIC_PAGES)[number]['pageKey'] | (typeof EXTRA_PAGE_KEYS)[number]

export interface NavChild {
  to: string
  label: string
}

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  pageKey: PageKey
  /** Sub-pages, shown in the sidebar while the reader is in this section. */
  children?: NavChild[]
}

const ICONS: Record<(typeof STATIC_PAGES)[number]['pageKey'], LucideIcon> = {
  home: House,
  streams: Layers,
  transformation: Route,
  coach: Compass,
  waysOfWorking: Workflow,
  templates: FileText,
  metrics: ChartBar,
  ai: Bot,
  resources: Library,
}

/** Sidebar navigation, in order. Paths and labels come from config/routes.ts. */
const docChildren = (c: DocCollectionKey) => getDocs(c).map((d) => ({ to: docPath(c, d.slug), label: d.title }))

const CHILDREN: Partial<Record<PageKey, NavChild[]>> = {
  streams: [{ to: '/streams/map', label: PAGES.streamMap.title }, ...STREAMS.map((st) => ({ to: streamPath(st.id), label: st.name }))],
  transformation: [...docChildren('transformation'), { to: '/transformation/pilot-scoring', label: PAGES.pilotScoring.title }],
  coach: [...docChildren('coach'), { to: '/coach/plan-builder', label: PAGES.planBuilder.title }],
  metrics: [{ to: '/metrics/scorecard', label: PAGES.scorecard.title }, ...METRICS.map((m) => ({ to: metricPath(m.id), label: m.name }))],
  ai: docChildren('ai'),
  resources: [
    { to: '/resources/glossary', label: PAGES.glossary.title },
    { to: '/resources/faq', label: PAGES.faq.title },
    { to: '/resources/reading-list', label: PAGES.readingList.title },
    { to: '/resources/changelog', label: PAGES.changelog.title },
  ],
  waysOfWorking: [
    { to: '/ways-of-working/which-approach', label: PAGES.wowHelper.title },
    { to: '/ways-of-working/cadences', label: PAGES.cadences.title },
    ...docChildren('waysOfWorking'),
  ],
}

export const NAV: NavItem[] = STATIC_PAGES.map((p) => ({
  to: p.path,
  label: p.label,
  pageKey: p.pageKey,
  icon: ICONS[p.pageKey],
  children: CHILDREN[p.pageKey],
}))

/** Breadcrumb label for any path: top-level pages, their children, then a title-cased fallback. */
export function crumbLabel(path: string): string {
  for (const item of NAV) {
    if (item.to === path) return item.label
    const child = item.children?.find((c) => c.to === path)
    if (child) return child.label
  }
  // Templates are too many for the sidebar, so look their titles up directly.
  if (path.startsWith(TEMPLATES_BASE + '/')) {
    const t = getTemplate(path.slice(TEMPLATES_BASE.length + 1))
    if (t) return t.title
  }
  const last = path.slice(path.lastIndexOf('/') + 1)
  return decodeURIComponent(last).replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase())
}
