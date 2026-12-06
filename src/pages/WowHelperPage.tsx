import { ArrowRight, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui/PageHeader'
import { Snippet } from '../components/ui/Snippet'
import { docPath } from '../config/routes'
import { WOW_HELPER } from '../lib/content/load'
import { useStoredState } from '../lib/useStoredState'
import { scoreHelper } from '../lib/wowHelper'

export function WowHelperPage() {
  const [answers, setAnswers] = useStoredState<Record<string, string>>('wowHelper', {})
  if (!WOW_HELPER) return <PageHeader pageKey="wowHelper" />

  const result = scoreHelper(WOW_HELPER, answers)
  const complete = result.answered === result.total
  const maxScore = Math.max(1, ...result.ranked.map((r) => r.score))
  const top = result.ranked[0]

  return (
    <>
      <PageHeader pageKey="wowHelper" />
      <Snippet id="wow-helper-help" className="mb-8" />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <form onSubmit={(e) => e.preventDefault()} aria-label="Questions" className="space-y-5">
          {WOW_HELPER.questions.map((q, i) => (
            <fieldset key={q.id} className="rounded-lg border border-line bg-surface p-4">
              <legend className="px-1 font-semibold">
                <span className="mr-1 text-muted">{i + 1}.</span> {q.question}
              </legend>
              {q.help && <p className="mb-2 text-sm text-muted">{q.help}</p>}
              <div className="mt-2 space-y-2">
                {q.options.map((o) => (
                  <label key={o.id} className="flex cursor-pointer items-start gap-2.5 text-sm">
                    <input
                      type="radio"
                      name={q.id}
                      value={o.id}
                      checked={answers[q.id] === o.id}
                      onChange={() => setAnswers({ ...answers, [q.id]: o.id })}
                      className="mt-0.5 size-4 shrink-0 accent-[var(--c-accent)]"
                    />
                    {o.label}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <button
            type="button"
            onClick={() => setAnswers({})}
            className="inline-flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm font-medium text-muted hover:text-ink"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Clear answers
          </button>
        </form>

        <aside aria-labelledby="result-heading" className="lg:sticky lg:top-20 lg:self-start">
          <section className="rounded-lg border border-line bg-surface p-4">
            <h2 id="result-heading" className="font-semibold">
              Result
            </h2>
            <p className="mt-1 text-sm text-muted" aria-live="polite">
              {result.answered} of {result.total} questions answered
            </p>

            {result.answered > 0 && (
              <ul className="mt-4 space-y-2" aria-label="How the answers lean">
                {result.ranked.map((r) => (
                  <li key={r.id} className="text-sm">
                    <span className="flex justify-between">
                      <span>{r.label}</span>
                      <span className="tabular-nums text-muted">{r.score} pts</span>
                    </span>
                    <span aria-hidden="true" className="mt-1 block h-2 overflow-hidden rounded-full bg-surface-2">
                      <span className="block h-full rounded-full bg-accent" style={{ width: `${(r.score / maxScore) * 100}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {complete && top ? (
              <div className="mt-5 rounded-lg border-l-4 border-accent bg-accent-soft p-3">
                <p className="text-xs font-medium uppercase tracking-wide text-muted">Start with</p>
                <p className="text-lg font-semibold">{top.label}</p>
                <p className="mt-1 text-sm">{top.summary}</p>
                <Link to={docPath('waysOfWorking', top.id)} className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
                  Read about {top.label} <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            ) : (
              <p className="mt-4 text-sm text-muted">Answer every question to see a recommendation.</p>
            )}
          </section>

          {complete && result.reasons.length > 0 && (
            <section className="mt-4 rounded-lg border border-line bg-surface p-4">
              <h3 className="font-semibold">Why {top.label}</h3>
              <ul className="mt-2 space-y-1.5 text-sm">
                {result.reasons.map((r) => (
                  <li key={r.question}>
                    <span className="text-muted">{r.question}</span> <span className="font-medium">{r.answer}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {complete && result.addOns.length > 0 && (
            <section className="mt-4 rounded-lg border border-line bg-surface p-4">
              <h3 className="font-semibold">Also look at</h3>
              <ul className="mt-2 space-y-3 text-sm">
                {result.addOns.map((a) => (
                  <li key={a.id}>
                    <Link to={docPath('waysOfWorking', a.id)} className="font-medium text-accent hover:underline">
                      {a.label}
                    </Link>
                    <span className="mt-0.5 block text-muted">{a.why}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </>
  )
}
