import type { ServiceModel } from '../../lib/content/schema'

const STYLE: Record<ServiceModel, string> = {
  run: 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200',
  change: 'bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-200',
  mixed: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
}
const LABEL: Record<ServiceModel, string> = { run: 'Run', change: 'Change', mixed: 'Mixed' }

export function ServiceModelBadge({ model }: { model: ServiceModel }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${STYLE[model]}`}>
      <span className="sr-only">Service model: </span>
      {LABEL[model]}
    </span>
  )
}

export const SERVICE_MODEL_LABEL = LABEL
