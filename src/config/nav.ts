import type { LucideIcon } from 'lucide-react'
import { Bot, ChartBar, Compass, FileText, House, Layers, Library, Route, Workflow } from 'lucide-react'
import { STATIC_PAGES } from './routes'

export type PageKey = (typeof STATIC_PAGES)[number]['pageKey'] | 'notFound'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  pageKey: PageKey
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
export const NAV: NavItem[] = STATIC_PAGES.map((p) => ({ to: p.path, label: p.label, pageKey: p.pageKey, icon: ICONS[p.pageKey] }))
