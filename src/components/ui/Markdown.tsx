import { Children, isValidElement, type ReactNode } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import { Link } from 'react-router-dom'
import remarkGfm from 'remark-gfm'
import { classifyLink, headingId } from '../../lib/content/links'

function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : isValidElement<{ children?: ReactNode }>(c) ? textOf(c.props.children) : ''))
    .join('')
}

const components: Components = {
  a({ href = '', children }) {
    const kind = classifyLink(href)
    if (kind === 'internal') return <Link to={href}>{children}</Link>
    if (kind === 'anchor')
      return (
        <a
          href={href}
          onClick={(e) => {
            // HashRouter owns the URL hash, so scroll to the target instead of changing it.
            e.preventDefault()
            document.getElementById(href.slice(1))?.scrollIntoView()
          }}
        >
          {children}
        </a>
      )
    if (kind === 'external')
      return (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {children}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )
    return <a href={href}>{children}</a>
  },
  h2: ({ children }) => <h2 id={headingId(textOf(children))}>{children}</h2>,
  h3: ({ children }) => <h3 id={headingId(textOf(children))}>{children}</h3>,
  // Wide tables scroll inside their own box instead of widening the page on phones.
  table: ({ children }) => (
    <div className="relative overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
}

/**
 * For documents shown inside a page (plan previews, template previews): every heading moves down one
 * level so the page keeps a single h1. Visual sizes follow the original level.
 */
const demoted: Components = {
  ...components,
  h1: ({ children }) => <h2 className="!mt-0 text-2xl">{children}</h2>,
  h2: ({ children }) => <h3 id={headingId(textOf(children))} className="text-xl">{children}</h3>,
  h3: ({ children }) => <h4 id={headingId(textOf(children))} className="text-lg">{children}</h4>,
}

/** Renders content Markdown with GitHub-flavoured extras (tables, task lists) and router-aware links. */
export function Markdown({ children, className = '', demote = false }: { children: string; className?: string; demote?: boolean }) {
  return (
    <div className={`prose max-w-none dark:prose-invert prose-a:text-accent prose-headings:scroll-mt-20 ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={demote ? demoted : components}>
        {children}
      </ReactMarkdown>
    </div>
  )
}
