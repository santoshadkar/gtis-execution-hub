import Fuse, { type FuseResult } from 'fuse.js'
import { crumbLabel } from '../config/nav'
import { DOC_COLLECTIONS, docPath, EXTRA_PAGE_KEYS, FIXED_SUBROUTES, metricPath, STATIC_PAGES, streamPath, templatePath, type DocCollectionKey } from '../config/routes'
import { FAQ, getDocs, GLOSSARY, METRICS, PAGES, PHASES, READING_LIST, STREAMS, TEMPLATES } from './content/load'

/** One searchable thing in the hub. */
export interface SearchDoc {
  id: string
  title: string
  /** Section it belongs to, shown as a label in results. */
  section: string
  path: string
  summary: string
  /** Plain text body for full-text matching. */
  text: string
  audience?: string[]
}

/** Markdown to plain text, good enough for search and snippets. */
export function plainText(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, '')
    .replace(/\|/g, ' ')
    .replace(/[*_~]/g, '')
    .replace(/-{3,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const sectionOf = (path: string) => crumbLabel('/' + path.split(/[/?#]/)[1])

function buildDocs(): SearchDoc[] {
  const docs: SearchDoc[] = []
  const add = (d: Omit<SearchDoc, 'section'> & { section?: string }) => docs.push({ section: d.section ?? sectionOf(d.path), ...d })

  // Top-level pages and tools (title + summary from pages.json).
  for (const p of STATIC_PAGES) add({ id: `page:${p.pageKey}`, title: PAGES[p.pageKey].title, path: p.path, summary: PAGES[p.pageKey].summary, text: '' })
  const toolKey: Record<string, (typeof EXTRA_PAGE_KEYS)[number]> = {
    '/streams/map': 'streamMap',
    '/transformation/pilot-scoring': 'pilotScoring',
    '/coach/plan-builder': 'planBuilder',
    '/ways-of-working/which-approach': 'wowHelper',
    '/ways-of-working/cadences': 'cadences',
    '/metrics/scorecard': 'scorecard',
    '/resources/glossary': 'glossary',
    '/resources/faq': 'faq',
    '/resources/reading-list': 'readingList',
    '/resources/changelog': 'changelog',
  }
  for (const path of FIXED_SUBROUTES) {
    const key = toolKey[path]
    if (key) add({ id: `tool:${path}`, title: PAGES[key].title, path, summary: PAGES[key].summary, text: '' })
  }

  for (const s of STREAMS) {
    add({
      id: `stream:${s.id}`,
      title: s.name,
      path: streamPath(s.id),
      summary: s.shortDescription,
      text: plainText(
        [s.purpose, ...s.typicalWorkTypes, ...s.keyStakeholders, ...s.risksToAgility, ...s.recommendedWaysOfWorking, ...s.coachingFocus].join(' '),
      ),
    })
  }

  for (const key of Object.keys(DOC_COLLECTIONS) as DocCollectionKey[]) {
    for (const d of getDocs(key)) {
      add({ id: `doc:${key}:${d.slug}`, title: d.title, path: docPath(key, d.slug), summary: d.summary, text: plainText(d.body), audience: d.audience })
    }
  }

  for (const t of TEMPLATES) {
    add({ id: `template:${t.id}`, title: t.title, path: templatePath(t.id), summary: t.purpose, text: plainText(`${t.whenToUse} ${t.body}`), audience: t.audience })
  }

  for (const m of METRICS) {
    add({
      id: `metric:${m.id}`,
      title: m.name,
      path: metricPath(m.id),
      summary: m.definition,
      text: plainText([m.whyItMatters, m.howToCollect, m.howToRead, ...m.howToMisuse].join(' ')),
    })
  }

  for (const p of PHASES) {
    add({
      id: `phase:${p.id}`,
      title: `${p.name} phase`,
      path: `/transformation?phase=${p.id}`,
      summary: p.goal,
      text: plainText([...p.activities, ...p.deliverables, ...p.coachActions, ...p.leadershipActions].join(' ')),
    })
  }

  for (const g of GLOSSARY) add({ id: `term:${g.term}`, title: g.term, path: '/resources/glossary', summary: g.definition, text: '', section: PAGES.glossary.title })
  for (const f of FAQ) add({ id: `faq:${f.question}`, title: f.question, path: '/resources/faq', summary: plainText(f.answer), text: '', audience: f.audience, section: PAGES.faq.title })
  for (const b of READING_LIST) add({ id: `book:${b.title}`, title: b.title, path: '/resources/reading-list', summary: `${b.author}. ${b.why}`, text: '', audience: b.audience, section: PAGES.readingList.title })

  return docs
}

let fuse: Fuse<SearchDoc> | null = null
let allDocs: SearchDoc[] = []

/** Built on first use, so the index costs nothing until someone searches. */
function index() {
  if (!fuse) {
    allDocs = buildDocs()
    fuse = new Fuse(allDocs, {
      keys: [
        { name: 'title', weight: 0.6 },
        { name: 'summary', weight: 0.25 },
        { name: 'text', weight: 0.15 },
      ],
      threshold: 0.32,
      ignoreLocation: true,
      includeMatches: true,
      minMatchCharLength: 2,
    })
  }
  return fuse
}

export function search(query: string, limit = 12): FuseResult<SearchDoc>[] {
  const q = query.trim()
  if (q.length < 2) return []
  return index().search(q, { limit })
}

export function searchDocCount() {
  index()
  return allDocs.length
}

/** A short excerpt around the first match in the summary or body, for the result list. */
export function snippetFor(result: FuseResult<SearchDoc>, max = 140): string {
  const m = result.matches?.find((x) => x.key === 'text' && x.indices.length) ?? result.matches?.find((x) => x.key === 'summary')
  const source = m?.key === 'text' ? result.item.text : result.item.summary
  if (!m || !m.indices.length || m.key !== 'text') return source.length > max ? source.slice(0, max).trimEnd() + '…' : source
  // Longest matched span is usually the meaningful one.
  const [start, end] = [...m.indices].sort((a, b) => b[1] - b[0] - (a[1] - a[0]))[0]
  let from = Math.max(0, start - 50)
  // Start the excerpt at a word boundary rather than mid-word.
  if (from > 0) {
    const space = source.indexOf(' ', from)
    if (space !== -1 && space < start) from = space + 1
  }
  const to = Math.min(source.length, Math.max(end + 1 + 70, from + max))
  return (from > 0 ? '…' : '') + source.slice(from, to).trim() + (to < source.length ? '…' : '')
}
