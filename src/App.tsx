import { HashRouter, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { RoleProvider } from './lib/role'
import { ThemeProvider } from './lib/theme'
import { AiPage } from './pages/AiPage'
import { CadencesPage } from './pages/CadencesPage'
import { CoachPage } from './pages/CoachPage'
import { DocPage } from './pages/DocPage'
import { HomePage } from './pages/HomePage'
import { MetricsPage } from './pages/MetricsPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PilotScoringPage } from './pages/PilotScoringPage'
import { PlanBuilderPage } from './pages/PlanBuilderPage'
import { ResourcesPage } from './pages/ResourcesPage'
import { StreamDetailPage } from './pages/StreamDetailPage'
import { StreamMapPage } from './pages/StreamMapPage'
import { StreamsPage } from './pages/StreamsPage'
import { TemplateDetailPage } from './pages/TemplateDetailPage'
import { TemplatesPage } from './pages/TemplatesPage'
import { TransformationPage } from './pages/TransformationPage'
import { WaysOfWorkingPage } from './pages/WaysOfWorkingPage'
import { WowHelperPage } from './pages/WowHelperPage'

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
              <Route path="ai" element={<AiPage />} />
              <Route path="resources" element={<ResourcesPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </HashRouter>
      </RoleProvider>
    </ThemeProvider>
  )
}
