import type { LucideIcon } from 'lucide-react'
import { Bot, ChartBar, Compass, FileText, House, Layers, Library, Route, Workflow } from 'lucide-react'
import type pages from '../content/pages.json'

export type PageKey = keyof typeof pages

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  pageKey: PageKey
}

/**
 * Top-level navigation. Labels and summaries for each page live in content/pages.json;
 * this file only maps routes to icons and order. Sub-pages (streams, playbook sections...)
 * are added from their own content files in later phases.
 */
export const NAV: NavItem[] = [
  { to: '/', label: 'Home', icon: House, pageKey: 'home' },
  { to: '/streams', label: 'Streams', icon: Layers, pageKey: 'streams' },
  { to: '/transformation', label: 'Transformation', icon: Route, pageKey: 'transformation' },
  { to: '/coach', label: 'Coach Playbook', icon: Compass, pageKey: 'coach' },
  { to: '/ways-of-working', label: 'Ways of Working', icon: Workflow, pageKey: 'waysOfWorking' },
  { to: '/templates', label: 'Templates', icon: FileText, pageKey: 'templates' },
  { to: '/metrics', label: 'Metrics', icon: ChartBar, pageKey: 'metrics' },
  { to: '/ai', label: 'AI in GTIS', icon: Bot, pageKey: 'ai' },
  { to: '/resources', label: 'Resources', icon: Library, pageKey: 'resources' },
]
