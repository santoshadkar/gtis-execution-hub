import { SectionPage } from './SectionPage'

export function CoachPage() {
  return <SectionPage pageKey="coach" collection="coach" intro="coach-intro" tools={[{ to: '/coach/plan-builder', pageKey: 'planBuilder' }]} />
}
