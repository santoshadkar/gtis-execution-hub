import { SectionPage } from './SectionPage'

export function WaysOfWorkingPage() {
  return (
    <SectionPage
      pageKey="waysOfWorking"
      collection="waysOfWorking"
      intro="wow-intro"
      tools={[
        { to: '/ways-of-working/which-approach', pageKey: 'wowHelper' },
        { to: '/ways-of-working/cadences', pageKey: 'cadences' },
      ]}
    />
  )
}
