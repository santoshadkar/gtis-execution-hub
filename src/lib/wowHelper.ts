import type { WowHelperContent } from './content/schema'

export interface HelperResult {
  answered: number
  total: number
  /** Approaches with totals, highest first. Ties keep the order of approaches in the content file. */
  ranked: { id: string; label: string; summary: string; score: number }[]
  /** Answers that gave points to the top approach. */
  reasons: { question: string; answer: string; points: number }[]
  /** Suggested extra practices, in content order, de-duplicated. */
  addOns: { id: string; label: string; why: string }[]
}

/** Scores the decision helper. Pure: all questions, points and add-ons come from wow-helper.json. */
export function scoreHelper(content: WowHelperContent, answers: Record<string, string>): HelperResult {
  const totals = new Map(content.approaches.map((a) => [a.id, 0]))
  const addOnIds = new Set<string>()

  for (const q of content.questions) {
    const opt = q.options.find((o) => o.id === answers[q.id])
    if (!opt) continue
    for (const [id, pts] of Object.entries(opt.scores)) totals.set(id, (totals.get(id) ?? 0) + pts)
    for (const a of opt.addOns ?? []) addOnIds.add(a)
  }

  const ranked = content.approaches
    .map((a, order) => ({ ...a, score: totals.get(a.id) ?? 0, order }))
    .sort((x, y) => y.score - x.score || x.order - y.order)
    .map(({ order: _order, ...rest }) => rest)

  const top = ranked[0]?.id
  const reasons = content.questions.flatMap((q) => {
    const opt = q.options.find((o) => o.id === answers[q.id])
    const points = opt && top ? (opt.scores[top] ?? 0) : 0
    return opt && points > 0 ? [{ question: q.question, answer: opt.label, points }] : []
  })

  return {
    answered: content.questions.filter((q) => q.options.some((o) => o.id === answers[q.id])).length,
    total: content.questions.length,
    ranked,
    reasons,
    addOns: content.addOns.filter((a) => addOnIds.has(a.id)),
  }
}
