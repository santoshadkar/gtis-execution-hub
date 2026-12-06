import { lazy, type ComponentType } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { RoleProvider } from './lib/role'
import { ThemeProvider } from './lib/theme'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'

/**
 * Every page except Home and Not found is loaded on demand, so the first visit only downloads what it
 * shows. AppShell wraps the routes in a single <Suspense> with a short loading message.
 */
// The type parameter keeps each page's own props (e.g. DocPage's `collection`).
function page<P extends object>(load: () => Promise<Record<string, unknown>>, name: string) {
  return lazy(async () => ({ default: (await load())[name] as ComponentType<P> }))
}

const StreamsPage = page(() => import('./pages/StreamsPage'), 'StreamsPage')
const StreamMapPage = page(() => import('./pages/StreamMapPage'), 'StreamMapPage')
const StreamDetailPage = page(() => import('./pages/StreamDetailPage'), 'StreamDetailPage')
const TransformationPage = page(() => import('./pages/TransformationPage'), 'TransformationPage')
const PilotScoringPage = page(() => import('./pages/PilotScoringPage'), 'PilotScoringPage')
const DocPage = page<{ collection: 'transformation' | 'coach' | 'waysOfWorking' | 'ai' }>(() => import('./pages/DocPage'), 'DocPage')
const CoachPage = page(() => import('./pages/CoachPage'), 'CoachPage')
const PlanBuilderPage = page(() => import('./pages/PlanBuilderPage'), 'PlanBuilderPage')
const WaysOfWorkingPage = page(() => import('./pages/WaysOfWorkingPage'), 'WaysOfWorkingPage')
const WowHelperPage = page(() => import('./pages/WowHelperPage'), 'WowHelperPage')
const CadencesPage = page(() => import('./pages/CadencesPage'), 'CadencesPage')
const TemplatesPage = page(() => import('./pages/TemplatesPage'), 'TemplatesPage')
const TemplateDetailPage = page(() => import('./pages/TemplateDetailPage'), 'TemplateDetailPage')
const MetricsPage = page(() => import('./pages/MetricsPage'), 'MetricsPage')
const MetricDetailPage = page(() => import('./pages/MetricDetailPage'), 'MetricDetailPage')
const ScorecardPage = page(() => import('./pages/ScorecardPage'), 'ScorecardPage') // also the only page using the chart library
const AiPage = page(() => import('./pages/AiPage'), 'AiPage')
const ResourcesPage = page(() => import('./pages/resources/ResourcesPage'), 'ResourcesPage')
const GlossaryPage = page(() => import('./pages/resources/GlossaryPage'), 'GlossaryPage')
const FaqPage = page(() => import('./pages/resources/FaqPage'), 'FaqPage')
const ReadingListPage = page(() => import('./pages/resources/ReadingListPage'), 'ReadingListPage')
const ChangelogPage = page(() => import('./pages/resources/ChangelogPage'), 'ChangelogPage')

export default function App() {
  return (
    <ThemeProvider>
      <RoleProvider>
        <HashRouter>
          <Routes>
            <Route element={<AppShell />}>
              <Route index element={<HomePage />} />
              <Route path="streams" element={<StreamsPage />} />
              <Route path="streams/map" element={<StreamMapPage />} />
              <Route path="streams/:id" element={<StreamDetailPage />} />
              <Route path="transformation" element={<TransformationPage />} />
              <Route path="transformation/pilot-scoring" element={<PilotScoringPage />} />
              <Route path="transformation/:slug" element={<DocPage collection="transformation" />} />
              <Route path="coach" element={<CoachPage />} />
              <Route path="coach/plan-builder" element={<PlanBuilderPage />} />
              <Route path="coach/:slug" element={<DocPage collection="coach" />} />
              <Route path="ways-of-working" element={<WaysOfWorkingPage />} />
              <Route path="ways-of-working/which-approach" element={<WowHelperPage />} />
              <Route path="ways-of-working/cadences" element={<CadencesPage />} />
              <Route path="ways-of-working/:slug" element={<DocPage collection="waysOfWorking" />} />
              <Route path="templates" element={<TemplatesPage />} />
              <Route path="templates/:id" element={<TemplateDetailPage />} />
              <Route path="metrics" element={<MetricsPage />} />
              <Route path="metrics/scorecard" element={<ScorecardPage />} />
              <Route path="metrics/:id" element={<MetricDetailPage />} />
              <Route path="ai" element={<AiPage />} />
              <Route path="ai/:slug" element={<DocPage collection="ai" />} />
              <Route path="resources" element={<ResourcesPage />} />
              <Route path="resources/glossary" element={<GlossaryPage />} />
              <Route path="resources/faq" element={<FaqPage />} />
              <Route path="resources/reading-list" element={<ReadingListPage />} />
              <Route path="resources/changelog" element={<ChangelogPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </HashRouter>
      </RoleProvider>
    </ThemeProvider>
  )
}
