/**
 * npm run test:content
 * Proves the validator catches what it should: starts from a small valid content set, checks it
 * passes, then breaks it one way at a time and checks each break is reported.
 */
import assert from 'node:assert/strict'
import { EXTRA_PAGE_KEYS, REQUIRED_SNIPPETS, STATIC_PAGES } from '../src/config/routes'
import { validateContent, type Files } from './content-validator'

const TODAY = new Date('2026-12-06T00:00:00Z')
const page = { title: 'T', summary: 'S', owner: 'O', lastReviewed: '2026-12-01' }

const stream = (id: string, extra: Record<string, unknown> = {}) => ({
  id,
  name: id.toUpperCase(),
  shortDescription: 'x',
  purpose: 'x',
  typicalWorkTypes: ['x'],
  serviceModel: 'run',
  keyStakeholders: ['x'],
  dependenciesOn: [],
  risksToAgility: ['x'],
  recommendedWaysOfWorking: ['x'],
  suggestedFirstSteps: ['x'],
  coachingFocus: ['x'],
  metrics: ['lead-time'],
  templates: ['stream-charter'],
  first90Days: { days1to30: ['x'], days31to60: ['x'], days61to90: ['x'] },
  verified: false,
  ...extra,
})

function baseline(): Record<string, unknown> {
  return {
    'site.json': { name: 'N', orgName: 'O', orgFullName: 'F', footerNotice: 'n', defaultOwner: 'd', version: '1' },
    'pages.json': Object.fromEntries([...STATIC_PAGES.map((p) => p.pageKey), ...EXTRA_PAGE_KEYS].map((k) => [k, page])),
    // Every required snippet exists; the intro below overrides one with links to check.
    ...Object.fromEntries(REQUIRED_SNIPPETS.map((id) => [`snippets/${id}.md`, `---\ntitle: ${id}\n---\nText.`])),
    'roles.json': {
      roles: [
        {
          id: 'coach',
          label: 'C',
          short: 'C',
          description: 'd',
          startHere: [
            { to: '/coach/entering-a-stream', why: 'w' },
            { to: '/streams/network?tab=coaching-guide', why: 'w' },
            { to: '/streams/map', why: 'w' },
          ],
          focusSections: ['coach', 'streams'],
        },
      ],
    },
    'resources/glossary.json': {
      terms: [
        { term: 'WIP', definition: 'd', seeAlso: ['Cycle time'] },
        { term: 'Cycle time', definition: 'd' },
      ],
    },
    'resources/faq.json': { items: [{ question: 'q', answer: 'See [Kanban](/ways-of-working/kanban).', audience: ['coach'] }] },
    'resources/reading-list.json': { items: [{ title: 't', author: 'a', why: 'w' }] },
    'resources/changelog.json': { entries: [{ date: '2026-12-06', version: '0.9.0', changes: ['c'] }] },
    'streams.json': { streams: [stream('network'), stream('cloud', { dependenciesOn: ['network'], purpose: 'See [network](/streams/network).' })] },
    'service-models.json': {
      models: ['run', 'change', 'mixed'].map((id) => ({ id, label: id, summary: 's', howAgileFits: 'h', cadences: ['c'], watchOutFor: ['w'] })),
    },
    'snippets/streams-intro.md': '---\ntitle: Intro\n---\nSee the [map](/streams/map) and [metrics tab](/streams/network?tab=metrics).',
    'ways-of-working/kanban.md': '---\ntitle: Kanban\nsummary: s\norder: 1\n---\n## Start\nBody',
    'ways-of-working/scrum.md': '---\ntitle: Scrum\nsummary: s\norder: 2\n---\nBody',
    'ways-of-working/sre-practices.md': '---\ntitle: SRE\nsummary: s\norder: 3\n---\nBody',
    'wow-helper.json': {
      approaches: [
        { id: 'kanban', label: 'Kanban', summary: 's' },
        { id: 'scrum', label: 'Scrum', summary: 's' },
      ],
      addOns: [{ id: 'sre-practices', label: 'SRE', why: 'w' }],
      questions: [
        {
          id: 'mix',
          question: 'q',
          options: [
            { id: 'run', label: 'Run', scores: { kanban: 3 }, addOns: ['sre-practices'] },
            { id: 'change', label: 'Change', scores: { scrum: 3 } },
          ],
        },
      ],
    },
    'cadences.json': {
      views: [
        {
          id: 'weekly',
          label: 'Weekly',
          description: 'd',
          columns: ['Mon', 'Tue', 'Wed'],
          events: [
            { id: 'replenish', name: 'Replenishment', slot: 'Mon', duration: '30 min', attendees: ['Team'], why: 'w', models: ['run'], link: '/ways-of-working/kanban#start' },
          ],
        },
      ],
    },
    'coach-plan.json': {
      baseline: { weeks1to2: ['observe'] },
      diagnostics: [
        {
          id: 'interrupts',
          question: 'q',
          help: 'h',
          options: [
            { id: 'low', label: 'Low' },
            { id: 'high', label: 'High' },
          ],
          effects: { high: { days1to30: ['make interrupts visible'] } },
        },
      ],
      goals: [{ id: 'flow', label: 'Flow', description: 'd', adds: {} }],
      cadences: [{ id: 'weekly', label: 'Weekly', description: 'd' }],
      exitCriteria: ['x'],
    },
    'transformation.json': {
      intro: 'i',
      currentPhase: { id: 'discover', asOf: '2026-12-01', verified: false },
      phases: [
        {
          id: 'discover',
          name: 'Discover',
          goal: 'g',
          entryCriteria: ['e'],
          activities: ['a'],
          deliverables: ['d'],
          coachActions: ['c'],
          leadershipActions: ['l'],
          risks: [{ risk: 'r', mitigation: 'm' }],
          exitCriteria: ['x'],
          checklist: [{ id: 'one', text: 't' }],
          verified: true,
        },
      ],
      pilotCriteria: [{ id: 'sponsor', name: 'Sponsor', description: 'd', weight: 3 }],
    },
    'metrics.json': {
      categories: ['flow', 'delivery', 'reliability', 'people'].map((id) => ({ id, label: id, description: 'd' })),
      metrics: [
        {
          id: 'lead-time',
          name: 'Lead time',
          category: 'flow',
          definition: 'd',
          whyItMatters: 'w',
          howToCollect: 'h',
          howToRead: 'r',
          howToMisuse: ['m'],
          suits: ['run'],
          direction: 'lower-better',
        },
      ],
    },
    'templates/stream-charter.md': `---
title: Stream charter
purpose: p
whenToUse: w
category: stream-setup
audience: [coach]
streamTypes:
  - run
  - mixed
---
# Stream charter
## Purpose
Text. See the [entry guide](/coach/entering-a-stream#first-meeting).`,
    'template-categories.json': {
      categories: ['stream-setup', 'backlog', 'flow', 'planning', 'events', 'coaching', 'reporting', 'reliability'].map((id) => ({
        id,
        label: id,
        description: 'd',
      })),
    },
    'coach/entering-a-stream.md': `---
title: Entering a stream
summary: s
order: 1
audience: [coach]
---
## First meeting
Jump to [below](#after-that) or the [charter](/templates/stream-charter).
### After that
More.`,
  }
}

function toFiles(content: Record<string, unknown>): Files {
  return new Map(Object.entries(content).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]))
}

function errorsFor(content: Record<string, unknown>) {
  return validateContent(toFiles(content), TODAY).issues.filter((i) => i.level === 'error')
}

// 1. Baseline is clean.
const clean = errorsFor(baseline())
assert.deepEqual(clean, [], 'baseline should have no errors:\n' + JSON.stringify(clean, null, 2))

// 2. Each break is reported with a recognisable message.
type Case = [name: string, mutate: (c: Record<string, any>) => void, expect: RegExp]
const cases: Case[] = [
  ['missing required field', (c) => delete c['streams.json'].streams[0].purpose, /purpose: is missing/],
  ['typo in field name', (c) => (c['streams.json'].streams[0].purpse = 'x'), /unknown field\(s\) "purpse"/],
  ['empty required list', (c) => (c['streams.json'].streams[0].coachingFocus = []), /needs at least one item/],
  ['bad serviceModel', (c) => (c['streams.json'].streams[0].serviceModel = 'ops'), /serviceModel/],
  ['unknown dependency', (c) => (c['streams.json'].streams[1].dependenciesOn = ['storage']), /depends on "storage"/],
  ['self dependency', (c) => (c['streams.json'].streams[0].dependenciesOn = ['network']), /cannot depend on itself/],
  ['duplicate stream id', (c) => (c['streams.json'].streams[1].id = 'network'), /stream id "network" is used more than once/],
  ['bad id format', (c) => (c['streams.json'].streams[0].id = 'Network Team'), /lowercase letters/],
  ['unknown metric', (c) => (c['streams.json'].streams[0].metrics = ['mttr']), /unknown metric "mttr"/],
  ['missing metric category label', (c) => c['metrics.json'].categories.pop(), /no entry in categories for "people"/],
  ['unknown related metric', (c) => (c['metrics.json'].metrics[0].related = ['cycle-time']), /related metric "cycle-time" does not exist/],
  ['link to missing metric page', (c) => (c['streams.json'].streams[1].purpose = 'See [x](/metrics/mttr)'), /does not exist/],
  ['unknown template', (c) => (c['streams.json'].streams[0].templates = ['nope']), /unknown template "nope"/],
  ['broken internal link in JSON', (c) => (c['streams.json'].streams[1].purpose = 'See [x](/streams/storage)'), /does not exist/],
  ['relative link', (c) => (c['streams.json'].streams[1].purpose = 'See [x](kanban.md)'), /is not usable/],
  ['broken same-page anchor', (c) => (c['coach/entering-a-stream.md'] = (c['coach/entering-a-stream.md'] as string).replace('#after-that', '#later')), /heading that does not exist/],
  ['broken cross-page anchor', (c) => (c['templates/stream-charter.md'] = (c['templates/stream-charter.md'] as string).replace('#first-meeting', '#kickoff')), /no heading "#kickoff"/],
  ['broken link in markdown', (c) => (c['coach/entering-a-stream.md'] = (c['coach/entering-a-stream.md'] as string).replace('/templates/stream-charter', '/templates/charter')), /does not exist/],
  ['unknown audience role', (c) => (c['coach/entering-a-stream.md'] = (c['coach/entering-a-stream.md'] as string).replace('[coach]', '[coach, cto]')), /unknown role "cto"/],
  ['missing front matter field', (c) => (c['coach/entering-a-stream.md'] = (c['coach/entering-a-stream.md'] as string).replace('order: 1\n', '')), /order: is missing/],
  ['unclosed front matter', (c) => (c['templates/stream-charter.md'] = '---\ntitle: x\n## body'), /not closed/],
  ['bad date', (c) => (c['pages.json'].home = { ...page, lastReviewed: '06/12/2026' }), /YYYY-MM-DD/],
  ['missing page entry', (c) => delete c['pages.json'].metrics, /no entry for page "metrics"/],
  ['invalid JSON', (c) => (c['roles.json'] = '{ "roles": [ }'), /not valid JSON/],
  ['missing required file', (c) => delete c['site.json'], /file is missing/],
  ['missing first90Days stage', (c) => delete c['streams.json'].streams[0].first90Days.days31to60, /days31to60: is missing/],
  ['service model missing', (c) => (c['service-models.json'].models[2].id = 'run'), /no entry for "mixed"/],
  ['missing required snippet', (c) => delete c['snippets/stream-map-help.md'], /stream-map-help.md: file is missing|file is missing/],
  ['unknown stream tab in link', (c) => (c['snippets/streams-intro.md'] = (c['snippets/streams-intro.md'] as string).replace('tab=metrics', 'tab=kpis')), /unknown tab "kpis"/],
  ['unknown current phase', (c) => (c['transformation.json'].currentPhase.id = 'scale'), /"scale" is not a phase id/],
  ['duplicate checklist id', (c) => c['transformation.json'].phases[0].checklist.push({ id: 'one', text: 'again' }), /checklist id "one"/],
  ['pilot weight out of range', (c) => (c['transformation.json'].pilotCriteria[0].weight = 5), /weight/],
  ['doc slug clashes with tool route', (c) => (c['transformation/pilot-scoring.md'] = '---\ntitle: x\nsummary: s\norder: 1\n---\nBody'), /already used by a built-in page/],
  ['plan effect for unknown option', (c) => (c['coach-plan.json'].diagnostics[0].effects = { medium: {} }), /effect "medium" does not match/],
  ['plan additions typo', (c) => (c['coach-plan.json'].baseline = { week1to2: ['x'] }), /unknown field\(s\) "week1to2"/],
  ['helper approach without a page', (c) => c['wow-helper.json'].approaches.push({ id: 'safe', label: 'S', summary: 's' }), /"safe" has no page/],
  ['helper scores unknown approach', (c) => (c['wow-helper.json'].questions[0].options[0].scores = { kanbn: 2 }), /scores "kanbn"/],
  ['helper unknown add-on', (c) => (c['wow-helper.json'].questions[0].options[0].addOns = ['devops']), /add-on "devops"/],
  ['cadence slot not a column', (c) => (c['cadences.json'].views[0].events[0].slot = 'Fri'), /slot "Fri" is not one of the columns/],
  ['cadence span too long', (c) => Object.assign(c['cadences.json'].views[0].events[0], { slot: 'Tue', span: 3 }), /span runs past/],
  ['cadence broken link', (c) => (c['cadences.json'].views[0].events[0].link = '/ways-of-working/xp'), /does not exist/],
  ['template without title heading', (c) => (c['templates/stream-charter.md'] = (c['templates/stream-charter.md'] as string).replace('# Stream charter\n', '')), /must start with a "# Title"/],
  ['missing category label', (c) => c['template-categories.json'].categories.pop(), /no entry for category "reliability"/],
  ['start-here link to missing page', (c) => (c['roles.json'].roles[0].startHere[0].to = '/coach/nope'), /does not exist/],
  ['start-here external link', (c) => (c['roles.json'].roles[0].startHere[0].to = 'https://example.com'), /must be a page in the hub/],
  ['unknown focus section', (c) => (c['roles.json'].roles[0].focusSections = ['playbook']), /focusSections "playbook"/],
  ['glossary see-also unknown term', (c) => (c['resources/glossary.json'].terms[0].seeAlso = ['Lead time']), /see-also "Lead time"/],
  ['broken link in FAQ answer', (c) => (c['resources/faq.json'].items[0].answer = 'See [x](/ways-of-working/xp).'), /does not exist/],
  ['bad template category', (c) => (c['templates/stream-charter.md'] = (c['templates/stream-charter.md'] as string).replace('stream-setup', 'misc')), /category/],
]

let failed = 0
for (const [name, mutate, expect] of cases) {
  const content = structuredClone(baseline())
  mutate(content)
  const errors = errorsFor(content)
  const hit = errors.some((e) => expect.test(`${e.where ?? ''}: ${e.message}`))
  if (!hit) {
    failed++
    console.log(`FAIL  ${name}\n      expected ${expect}, got:\n      ${errors.map((e) => `${e.where}: ${e.message}`).join('\n      ') || '(no errors)'}`)
  } else console.log(`ok    ${name}`)
}

// 3. Warnings, not errors.
{
  const content = structuredClone(baseline()) as Record<string, any>
  content['pages.json'].home = { ...page, lastReviewed: '2024-01-01' }
  const r = validateContent(toFiles(content), TODAY)
  assert.ok(r.issues.some((i) => i.level === 'warning' && /more than a year ago/.test(i.message)), 'stale date should warn')
  assert.ok(!r.issues.some((i) => i.level === 'error'), 'stale date should not be an error')
  console.log('ok    stale review date is a warning only')
}

if (failed) {
  console.log(`\n${failed} of ${cases.length} validator checks did not behave as expected.`)
  process.exit(1)
}
console.log(`\nAll ${cases.length + 2} validator self-tests passed.`)
