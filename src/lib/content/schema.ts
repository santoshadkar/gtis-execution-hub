/**
 * Content schemas. One definition gives both:
 *  - the runtime check used by `npm run validate:content` (scripts/validate-content.ts), and
 *  - the TypeScript types the app uses (`import type { Stream } from '.../schema'`).
 *
 * The app only imports *types* from this file, so zod is never shipped to the browser.
 *
 * Objects are strict: an unknown field (usually a typo such as "shortDescripton") is an error,
 * not silently ignored.
 */
import { z } from 'zod'

// ---------- building blocks ----------

const text = z.string().trim().min(1, 'must not be empty')
const nonEmptyList = z.array(text).min(1, 'needs at least one item')
const textList = z.array(text)
const slug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'must be lowercase letters, numbers and single dashes, e.g. "cloud-and-hosting"')
const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'must be a date written as YYYY-MM-DD')
  .refine((s) => !Number.isNaN(new Date(s + 'T00:00:00Z').getTime()), 'is not a real date')

export const serviceModel = z.enum(['run', 'change', 'mixed'])
export type ServiceModel = z.infer<typeof serviceModel>

/** Owner + review date. Optional on items; the loader falls back to site.defaultOwner / pages.json. */
const meta = {
  owner: text.optional(),
  lastReviewed: isoDate.optional(),
}

// ---------- site, pages, roles ----------

export const siteSchema = z.strictObject({
  name: text,
  orgName: text,
  orgFullName: text,
  footerNotice: text,
  defaultOwner: text,
  version: text,
})
export type Site = z.infer<typeof siteSchema>

export const pageMetaSchema = z.strictObject({
  title: text,
  summary: text,
  owner: text,
  lastReviewed: isoDate,
})
export const pagesSchema = z.record(z.string(), pageMetaSchema)
export type PageMeta = z.infer<typeof pageMetaSchema>

export const roleSchema = z.strictObject({
  id: slug,
  label: text,
  short: text,
  description: text,
  /** "Start here" list on Home for this role: internal paths, in reading order, each with a reason. */
  startHere: z.array(z.strictObject({ to: text, why: text })).min(3, 'give at least three starting points'),
  /** Top-level page keys to highlight in the sidebar for this role. */
  focusSections: z.array(text).min(1),
})
export const rolesSchema = z.strictObject({ roles: z.array(roleSchema).min(1) })
export type Role = z.infer<typeof roleSchema>

// ---------- streams ----------

export const streamSchema = z.strictObject({
  id: slug,
  name: text,
  shortDescription: text,
  purpose: text,
  typicalWorkTypes: nonEmptyList,
  serviceModel,
  keyStakeholders: nonEmptyList,
  /** Ids of other streams this one depends on. */
  dependenciesOn: z.array(slug),
  risksToAgility: nonEmptyList,
  recommendedWaysOfWorking: nonEmptyList,
  suggestedFirstSteps: nonEmptyList,
  coachingFocus: nonEmptyList,
  /** Metric ids from metrics.json. */
  metrics: z.array(slug),
  /** Template ids (file names in content/templates/ without .md). */
  templates: z.array(slug),
  /** What a coach and the stream lead aim to have in place by day 30, 60 and 90. */
  first90Days: z.strictObject({
    days1to30: nonEmptyList,
    days31to60: nonEmptyList,
    days61to90: nonEmptyList,
  }),
  verified: z.boolean(),
  ...meta,
})
export const streamsFileSchema = z.strictObject({
  _readme: z.string().optional(),
  streams: z.array(streamSchema).min(1, 'needs at least one stream'),
})
export type Stream = z.infer<typeof streamSchema>

// ---------- service models ----------

/** How agile fits each kind of stream: run, change or mixed. Exactly one entry per model. */
export const serviceModelInfoSchema = z.strictObject({
  id: serviceModel,
  label: text,
  summary: text,
  /** Markdown. */
  howAgileFits: text,
  cadences: nonEmptyList,
  watchOutFor: nonEmptyList,
})
export const serviceModelsFileSchema = z.strictObject({
  _readme: z.string().optional(),
  models: z.array(serviceModelInfoSchema).length(3, 'needs exactly three entries: run, change and mixed'),
})
export type ServiceModelInfo = z.infer<typeof serviceModelInfoSchema>

// ---------- transformation ----------

export const checklistItemSchema = z.strictObject({
  /** Stable id: progress is saved in the browser against it. Renaming it resets that tick. */
  id: slug,
  text,
})

export const phaseSchema = z.strictObject({
  id: slug,
  name: text,
  goal: text,
  entryCriteria: nonEmptyList,
  activities: nonEmptyList,
  deliverables: nonEmptyList,
  coachActions: nonEmptyList,
  leadershipActions: nonEmptyList,
  risks: z.array(z.strictObject({ risk: text, mitigation: text })).min(1),
  exitCriteria: nonEmptyList,
  checklist: z.array(checklistItemSchema).min(1),
  verified: z.boolean(),
})
export const pilotCriterionSchema = z.strictObject({
  id: slug,
  name: text,
  description: text,
  /** Relative importance, 1 (nice to have) to 3 (essential). */
  weight: z.number().int().min(1).max(3),
})
export const transformationFileSchema = z.strictObject({
  _readme: z.string().optional(),
  /** Markdown shown at the top of the journey page. */
  intro: text,
  /** Where GTIS is right now. Set by the owner; shown on Home and the journey page. */
  currentPhase: z.strictObject({
    id: slug,
    asOf: isoDate,
    verified: z.boolean(),
    note: text.optional(),
  }),
  phases: z.array(phaseSchema).min(1),
  pilotCriteria: z.array(pilotCriterionSchema).min(1),
})
export type Phase = z.infer<typeof phaseSchema>
export type CurrentPhase = z.infer<typeof transformationFileSchema>['currentPhase']
export type PilotCriterion = z.infer<typeof pilotCriterionSchema>

// ---------- coaching plan builder ----------

/** Items a diagnostic answer or a goal adds to the generated 90-day plan. All lists optional. */
export const planAdditionsSchema = z.strictObject({
  weeks1to2: textList.optional(),
  days1to30: textList.optional(),
  days31to60: textList.optional(),
  days61to90: textList.optional(),
  risks: textList.optional(),
})
export type PlanAdditions = z.infer<typeof planAdditionsSchema>

export const coachPlanFileSchema = z.strictObject({
  _readme: z.string().optional(),
  /** Always in every plan. */
  baseline: planAdditionsSchema,
  /** "Reading a stream" questions. Each answer can add items to the plan. */
  diagnostics: z
    .array(
      z.strictObject({
        id: slug,
        question: text,
        help: text,
        options: z.array(z.strictObject({ id: slug, label: text })).min(2),
        /** Keyed by option id. */
        effects: z.record(slug, planAdditionsSchema),
      }),
    )
    .min(1),
  goals: z.array(z.strictObject({ id: slug, label: text, description: text, adds: planAdditionsSchema })).min(1),
  cadences: z.array(z.strictObject({ id: slug, label: text, description: text })).min(1),
  exitCriteria: nonEmptyList,
})
export type CoachPlanContent = z.infer<typeof coachPlanFileSchema>

// ---------- ways of working: decision helper ----------

export const wowHelperFileSchema = z.strictObject({
  _readme: z.string().optional(),
  /** Ways of working the helper can recommend. Each id is a page in content/ways-of-working/. */
  approaches: z.array(z.strictObject({ id: slug, label: text, summary: text })).min(2),
  /** Practices suggested alongside the main approach. Each id is a page in content/ways-of-working/. */
  addOns: z.array(z.strictObject({ id: slug, label: text, why: text })),
  questions: z
    .array(
      z.strictObject({
        id: slug,
        question: text,
        help: text.optional(),
        options: z
          .array(
            z.strictObject({
              id: slug,
              label: text,
              /** Points per approach id. */
              scores: z.record(slug, z.number().int().min(0).max(5)),
              addOns: z.array(slug).optional(),
            }),
          )
          .min(2),
      }),
    )
    .min(1),
})
export type WowHelperContent = z.infer<typeof wowHelperFileSchema>

// ---------- ways of working: cadence calendars ----------

export const cadenceEventSchema = z.strictObject({
  id: slug,
  name: text,
  /** Column label where the event starts. Must be one of the view's columns. */
  slot: text,
  /** How many columns it covers (default 1). */
  span: z.number().int().min(1).optional(),
  duration: text,
  attendees: nonEmptyList,
  why: text,
  /** Which kinds of stream use it. */
  models: z.array(serviceModel).min(1),
  /** Optional internal link, e.g. /ways-of-working/kanban */
  link: text.optional(),
})
export const cadencesFileSchema = z.strictObject({
  _readme: z.string().optional(),
  views: z
    .array(
      z.strictObject({
        id: slug,
        label: text,
        description: text,
        columns: z.array(text).min(1),
        events: z.array(cadenceEventSchema).min(1),
      }),
    )
    .min(1),
})
export type CadencesContent = z.infer<typeof cadencesFileSchema>
export type CadenceEvent = z.infer<typeof cadenceEventSchema>

// ---------- metrics ----------

export const metricCategory = z.enum(['flow', 'delivery', 'reliability', 'people'])

export const metricSchema = z.strictObject({
  id: slug,
  name: text,
  category: metricCategory,
  definition: text,
  whyItMatters: text,
  howToCollect: text,
  /** How to interpret it: what a trend or a change usually means. */
  howToRead: text,
  howToMisuse: nonEmptyList,
  /** Which kinds of stream it suits. */
  suits: z.array(serviceModel).min(1),
  unit: text.optional(),
  /** Whether a higher value is better, for the scorecard chart. */
  direction: z.enum(['higher-better', 'lower-better', 'context']),
  /** Other metric ids to read alongside this one. */
  related: z.array(slug).optional(),
})
export const metricsFileSchema = z.strictObject({
  _readme: z.string().optional(),
  /** Labels for the metric categories. Exactly one entry per category. */
  categories: z.array(z.strictObject({ id: metricCategory, label: text, description: text })).min(1),
  metrics: z.array(metricSchema).min(1),
})
export type Metric = z.infer<typeof metricSchema>
export type MetricCategoryInfo = z.infer<typeof metricsFileSchema>['categories'][number]

// ---------- resources ----------

export const glossaryFileSchema = z.strictObject({
  terms: z.array(z.strictObject({ term: text, definition: text, seeAlso: z.array(text).optional() })).min(1),
})
export const faqFileSchema = z.strictObject({
  /** Answers are Markdown. */
  items: z.array(z.strictObject({ question: text, answer: text, audience: z.array(slug).optional() })).min(1),
})
export const readingListFileSchema = z.strictObject({
  items: z
    .array(
      z.strictObject({
        title: text,
        author: text,
        why: text,
        url: z.url().optional(),
        audience: z.array(slug).optional(),
      }),
    )
    .min(1),
})
export const changelogFileSchema = z.strictObject({
  entries: z.array(z.strictObject({ date: isoDate, version: text.optional(), changes: nonEmptyList })).min(1),
})
export type GlossaryTerm = z.infer<typeof glossaryFileSchema>['terms'][number]
export type FaqItem = z.infer<typeof faqFileSchema>['items'][number]
export type ReadingItem = z.infer<typeof readingListFileSchema>['items'][number]
export type ChangelogEntry = z.infer<typeof changelogFileSchema>['entries'][number]

// ---------- Markdown front matter ----------

/** Front matter for pages in the doc collections (coach/, ways-of-working/, transformation/, ai/). */
export const docFrontMatterSchema = z.strictObject({
  title: text,
  summary: text,
  /** Sort order within its section, lowest first. */
  order: z.number().int(),
  /** Role ids this page is especially for (drives "recommended for you"). */
  audience: z.array(slug).optional(),
  /** Set to false when the page makes claims about GTIS that need confirming. */
  verified: z.boolean().optional(),
  ...meta,
})
export type DocFrontMatter = z.infer<typeof docFrontMatterSchema>

/** Front matter for snippets/*.md: short Markdown blocks that pages embed (intros, help panels). */
export const snippetFrontMatterSchema = z.strictObject({
  title: text,
  ...meta,
})
export type SnippetFrontMatter = z.infer<typeof snippetFrontMatterSchema>

/** Front matter for templates/*.md. */
export const templateCategory = z.enum(['stream-setup', 'backlog', 'flow', 'planning', 'events', 'coaching', 'reporting', 'reliability'])
export type TemplateCategory = z.infer<typeof templateCategory>

/** Labels and descriptions for template categories. Exactly one entry per category. */
export const templateCategoriesFileSchema = z.strictObject({
  categories: z.array(z.strictObject({ id: templateCategory, label: text, description: text })).min(1),
})
export type TemplateCategoryInfo = z.infer<typeof templateCategoriesFileSchema>['categories'][number]

export const templateFrontMatterSchema = z.strictObject({
  title: text,
  purpose: text,
  whenToUse: text,
  category: templateCategory,
  audience: z.array(slug).min(1),
  streamTypes: z.array(serviceModel).min(1),
  ...meta,
})
export type TemplateFrontMatter = z.infer<typeof templateFrontMatterSchema>
