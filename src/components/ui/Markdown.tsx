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
    <div className="overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
}

/** Renders content Markdown with GitHub-flavoured extras (tables, task lists) and router-aware links. */
export function Markdown({ children, className = '' }: { children: string; className?: string }) {
  return (
    <div className={`prose max-w-none dark:prose-invert prose-a:text-accent prose-headings:scroll-mt-20 ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  )
}
