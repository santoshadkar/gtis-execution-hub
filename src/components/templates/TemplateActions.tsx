import { Check, ClipboardCopy, Download } from 'lucide-react'
import { useState } from 'react'
import type { Template } from '../../lib/content/load'
import { copyText, downloadText } from '../../lib/download'

/** Copy and Download .md buttons for one template. `compact` is for cards. */
export function TemplateActions({ template, compact = false }: { template: Template; compact?: boolean }) {
  const [copied, setCopied] = useState(false)
  const size = compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-sm'

  return (
    <div className="no-print relative z-10 flex flex-wrap gap-2">
      <button
        type="button"
        onClick={async () => {
          if (await copyText(template.body)) {
            setCopied(true)
            setTimeout(() => setCopied(false), 2500)
          }
        }}
        className={`inline-flex items-center gap-1.5 rounded-md border border-line bg-surface font-medium hover:border-accent/60 ${size}`}
      >
        {copied ? <Check aria-hidden="true" className="size-4" /> : <ClipboardCopy aria-hidden="true" className="size-4" />}
        {copied ? 'Copied' : 'Copy'}
        <span className="sr-only"> {template.title}</span>
      </button>
      <button
        type="button"
        onClick={() => downloadText(`${template.id}.md`, template.body)}
        className={`inline-flex items-center gap-1.5 rounded-md bg-accent font-medium text-accent-ink ${size}`}
      >
        <Download aria-hidden="true" className="size-4" />
        Download .md
        <span className="sr-only"> {template.title}</span>
      </button>
      <span role="status" className="sr-only">
        {copied ? `${template.title} copied to clipboard` : ''}
      </span>
    </div>
  )
}
