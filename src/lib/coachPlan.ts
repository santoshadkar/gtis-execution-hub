/**
 * Builds the 90-day coaching plan as Markdown. Pure function: all wording of steps comes from
 * content (coach-plan.json and streams.json); this file only arranges it and adds dates.
 */
import type { CoachPlanContent, PlanAdditions } from './content/schema'
import type { StreamWithMeta } from './content/load'
import { humanizeId } from './labels'

export interface PlanInput {
  streamId: string
  startDate: string // YYYY-MM-DD
  cadenceId: string
  coach: string
  lead: string
  answers: Record<string, string> // diagnostic id -> option id
  goals: string[] // goal ids
  notes: string
}

type Block = keyof PlanAdditions

function addDays(iso: string, days: number) {
  const d = new Date(iso + 'T00:00:00')
  d.setDate(d.getDate() + days)
  return d
}

const fmt = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

function range(start: string, from: number, to: number) {
  return `${fmt(addDays(start, from))} to ${fmt(addDays(start, to))}`
}

function unique(items: string[]) {
  return [...new Set(items.map((s) => s.trim()).filter(Boolean))]
}

function list(items: string[], checkbox = false) {
  return items.length ? items.map((i) => (checkbox ? `- [ ] ${i}` : `- ${i}`)).join('\n') : '- (none)'
}

/** Everything the baseline, diagnostic answers and goals add to one block of the plan. */
export function collect(content: CoachPlanContent, input: PlanInput, block: Block): string[] {
  const out: string[] = [...(content.baseline[block] ?? [])]
  for (const d of content.diagnostics) {
    const answer = input.answers[d.id]
    if (answer) out.push(...(d.effects[answer]?.[block] ?? []))
  }
  for (const g of content.goals) if (input.goals.includes(g.id)) out.push(...(g.adds[block] ?? []))
  return out
}

export function buildPlanMarkdown(
  content: CoachPlanContent,
  stream: StreamWithMeta,
  input: PlanInput,
  metricName: (id: string) => string = humanizeId,
): string {
  const start = input.startDate
  const cadence = content.cadences.find((c) => c.id === input.cadenceId)
  const goals = content.goals.filter((g) => input.goals.includes(g.id))

  const diagnosticRows = content.diagnostics.map((d) => {
    const opt = d.options.find((o) => o.id === input.answers[d.id])
    return `| ${d.question} | ${opt?.label ?? 'Not assessed yet'} |`
  })

  const sections: string[] = [
    `# 90-day coaching plan: ${stream.name}`,
    '',
    `| Item | Detail |`,
    `| --- | --- |`,
    `| Stream | ${stream.name} (${stream.serviceModel}) |`,
    `| Coach | ${input.coach.trim() || '_to be filled in_'} |`,
    `| Stream lead | ${input.lead.trim() || '_to be filled in_'} |`,
    `| Period | ${range(start, 0, 89)} |`,
    `| Coaching cadence | ${cadence?.label ?? '_to be agreed_'} |`,
    '',
    '_Draft generated from the GTIS Execution Hub. Adapt it with the stream lead before agreeing it._',
    '',
    '## Context',
    '',
    stream.purpose,
    '',
    '**Typical work:** ' + stream.typicalWorkTypes.join('; ') + '.',
    '',
    '## What the diagnostic showed',
    '',
    '| Factor | Reading |',
    '| --- | --- |',
    ...diagnosticRows,
    '',
    '## Coaching goals',
    '',
    goals.length ? goals.map((g) => `- **${g.label}.** ${g.description}`).join('\n') : '- _Agree two or three goals with the stream lead._',
    '',
    `## Weeks 1 to 2: observe and contract (${range(start, 0, 13)})`,
    '',
    list(unique(collect(content, input, 'weeks1to2')), true),
    '',
    `## Days 1 to 30 (${range(start, 0, 29)})`,
    '',
    list(unique([...stream.first90Days.days1to30, ...collect(content, input, 'days1to30')]), true),
    '',
    `## Days 31 to 60 (${range(start, 30, 59)})`,
    '',
    list(unique([...stream.first90Days.days31to60, ...collect(content, input, 'days31to60')]), true),
    '',
    `## Days 61 to 90 (${range(start, 60, 89)})`,
    '',
    list(unique([...stream.first90Days.days61to90, ...collect(content, input, 'days61to90')]), true),
    '',
    '## Coaching focus for this stream',
    '',
    list(stream.coachingFocus),
    '',
    '## Risks and how we will handle them',
    '',
    list(unique([...stream.risksToAgility, ...collect(content, input, 'risks')])),
    '',
    '## Coaching cadence',
    '',
    cadence?.description ?? '_To be agreed with the stream lead._',
    '',
    '## Metrics to watch',
    '',
    stream.metrics.length ? list(stream.metrics.map(metricName)) : '- _Agree with the stream lead._',
    '',
    'Use the stream’s own baseline. Look at trends, not single numbers.',
    '',
    '## How we will know coaching can step back',
    '',
    list(content.exitCriteria, true),
  ]

  if (input.notes.trim()) sections.push('', '## Notes', '', input.notes.trim())

  return sections.join('\n') + '\n'
}
