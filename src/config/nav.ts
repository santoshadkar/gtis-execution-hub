import type { LucideIcon } from 'lucide-react'
import { Bot, ChartBar, Compass, FileText, House, Layers, Library, Route, Workflow } from 'lucide-react'
import { getDocs, STREAMS } from '../lib/content/load'
import { docPath, EXTRA_PAGE_KEYS, STATIC_PAGES, streamPath } from './routes'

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
const CHILDREN: Partial<Record<PageKey, NavChild[]>> = {
  streams: [{ to: '/streams/map', label: 'Stream map' }, ...STREAMS.map((st) => ({ to: streamPath(st.id), label: st.name }))],
  transformation: [
    ...getDocs('transformation').map((d) => ({ to: docPath('transformation', d.slug), label: d.title })),
    { to: '/transformation/pilot-scoring', label: 'Pilot scoring helper' },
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
  const last = path.slice(path.lastIndexOf('/') + 1)
  return decodeURIComponent(last).replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase())
}
