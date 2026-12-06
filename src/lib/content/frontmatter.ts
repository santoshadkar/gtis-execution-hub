/**
 * Minimal front-matter parser for content Markdown files. Runs in the browser and in Node,
 * so it has no dependencies. It understands the small YAML subset the content files use:
 *
 *   ---
 *   title: Stream charter            # plain text (quotes optional)
 *   order: 3                         # whole numbers
 *   verified: false                  # true / false
 *   audience: [coach, lead]          # inline list
 *   streamTypes:                     # block list
 *     - run
 *     - mixed
 *   ---
 *
 * Anything else (nested objects, multi-line strings) is reported as an error rather than guessed.
 */

export type FrontMatterValue = string | number | boolean | string[]

export interface ParsedDoc {
  data: Record<string, FrontMatterValue>
  body: string
  errors: string[]
}

const FENCE = /^---\s*$/

function unquote(s: string): string {
  const t = s.trim()
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) return t.slice(1, -1)
  return t
}

function parseScalar(raw: string): string | number | boolean {
  const v = raw.trim()
  if (v === 'true') return true
  if (v === 'false') return false
  if (/^-?\d+$/.test(v)) return Number(v)
  return unquote(v)
}

export function parseFrontMatter(source: string): ParsedDoc {
  // Normalise Windows line endings so files saved on any OS behave the same.
  const lines = source.replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n')
  const errors: string[] = []
  const data: Record<string, FrontMatterValue> = {}

  if (!FENCE.test(lines[0] ?? '')) {
    return { data, body: lines.join('\n'), errors: ['missing front matter: the file must start with a "---" line'] }
  }
  const end = lines.findIndex((l, i) => i > 0 && FENCE.test(l))
  if (end === -1) {
    return { data, body: '', errors: ['front matter is not closed: add a "---" line after the last field'] }
  }

  let listKey: string | null = null
  for (let i = 1; i < end; i++) {
    const line = lines[i]
    const lineNo = i + 1
    if (!line.trim() || line.trim().startsWith('#')) continue

    const item = /^\s+-\s+(.*)$/.exec(line)
    if (item) {
      if (!listKey) {
        errors.push(`line ${lineNo}: list item "${item[1]}" has no field above it`)
        continue
      }
      ;(data[listKey] as string[]).push(unquote(item[1]))
      continue
    }

    const kv = /^([A-Za-z][\w-]*):(?:\s+(.*))?$/.exec(line)
    if (!kv) {
      errors.push(`line ${lineNo}: cannot read "${line.trim()}". Expected "field: value"`)
      listKey = null
      continue
    }
    const [, key, rawValue = ''] = kv
    if (key in data) errors.push(`line ${lineNo}: field "${key}" appears twice`)
    listKey = null

    const value = rawValue.trim()
    if (value === '') {
      data[key] = []
      listKey = key
    } else if (value.startsWith('[')) {
      if (!value.endsWith(']')) {
        errors.push(`line ${lineNo}: list for "${key}" is missing its closing "]"`)
        continue
      }
      const inner = value.slice(1, -1).trim()
      data[key] = inner ? inner.split(',').map((s) => unquote(s)).filter(Boolean) : []
    } else {
      data[key] = parseScalar(value)
    }
  }

  const body = lines.slice(end + 1).join('\n').replace(/^\n+/, '')
  return { data, body, errors }
}
