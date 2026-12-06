/**
 * npm run validate:content
 * Reads everything under src/content/, runs the checks in content-validator.ts, prints a report,
 * and exits with code 1 if there are any errors (warnings do not fail the run).
 * Flags: --quiet hides info lines.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { validateContent, type Files, type Issue } from './content-validator'

const root = fileURLToPath(new URL('../src/content/', import.meta.url))
const quiet = process.argv.includes('--quiet')

function readTree(dir: string, files: Files) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) readTree(full, files)
    else files.set(relative(root, full).split(sep).join('/'), readFileSync(full, 'utf8'))
  }
  return files
}

const report = validateContent(readTree(root, new Map()))
const by = (level: Issue['level']) => report.issues.filter((i) => i.level === level)
const errors = by('error')
const warnings = by('warning')

const ICON = { error: 'x', warning: '!', info: '-' } as const
const groups = new Map<string, Issue[]>()
for (const i of report.issues) {
  if (quiet && i.level === 'info') continue
  groups.set(i.file, [...(groups.get(i.file) ?? []), i])
}
for (const [file, list] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
  console.log(`\nsrc/content/${file}`)
  for (const i of list) console.log(`  ${ICON[i.level]} ${i.where ? i.where + ': ' : ''}${i.message}`)
}

console.log(
  `\nChecked ${report.stats.files} files and ${report.stats.links} links. ` +
    `${errors.length} error(s), ${warnings.length} warning(s). ${report.stats.unverified} item(s) marked unverified.`,
)
if (errors.length) {
  console.log('Content validation FAILED. Fix the errors above, then run npm run validate:content again.')
  process.exit(1)
}
console.log('Content validation passed.')
