import { lazy, Suspense } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { RoleProvider } from './lib/role'
import { ThemeProvider } from './lib/theme'
import { AiPage } from './pages/AiPage'
import { CadencesPage } from './pages/CadencesPage'
import { CoachPage } from './pages/CoachPage'
import { DocPage } from './pages/DocPage'
import { HomePage } from './pages/HomePage'
import { MetricDetailPage } from './pages/MetricDetailPage'
import { MetricsPage } from './pages/MetricsPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PilotScoringPage } from './pages/PilotScoringPage'
import { PlanBuilderPage } from './pages/PlanBuilderPage'
import { ResourcesPage } from './pages/ResourcesPage'
import { ChangelogPage } from './pages/resources/ChangelogPage'
import { FaqPage } from './pages/resources/FaqPage'
import { GlossaryPage } from './pages/resources/GlossaryPage'
import { ReadingListPage } from './pages/resources/ReadingListPage'
import { StreamDetailPage } from './pages/StreamDetailPage'
import { StreamMapPage } from './pages/StreamMapPage'
import { StreamsPage } from './pages/StreamsPage'
import { TemplateDetailPage } from './pages/TemplateDetailPage'
import { TemplatesPage } from './pages/TemplatesPage'
import { TransformationPage } from './pages/TransformationPage'
import { WaysOfWorkingPage } from './pages/WaysOfWorkingPage'
import { WowHelperPage } from './pages/WowHelperPage'

// The scorecard is the only page using the charting library; load it on demand so other pages stay light.
const ScorecardPage = lazy(() => import('./pages/ScorecardPage').then((m) => ({ default: m.ScorecardPage })))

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
              <Route
                path="metrics/scorecard"
                element={
                  <Suspense fallback={<p className="text-muted">Loading the scorecard…</p>}>
                    <ScorecardPage />
                  </Suspense>
                }
              />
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
