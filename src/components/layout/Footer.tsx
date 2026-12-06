import { ShieldCheck } from 'lucide-react'
import site from '../../content/site.json'

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line">
      <div
        role="note"
        className="flex items-start gap-2 bg-warn-soft px-4 py-3 text-sm text-warn-ink lg:px-6"
      >
        <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <p>{site.footerNotice}</p>
      </div>
      <div className="no-print flex flex-wrap justify-between gap-2 px-4 py-4 text-xs text-muted lg:px-6">
        <span>
          {site.name} v{site.version}. Static site, no tracking. Your progress is stored only in this browser.
        </span>
        <span>
          {site.orgName}: {site.orgFullName}
        </span>
      </div>
    </footer>
  )
}
