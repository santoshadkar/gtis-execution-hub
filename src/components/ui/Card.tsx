import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface Props {
  title: string
  children?: ReactNode
  to?: string
  footer?: ReactNode
}

/** Plain content card. When `to` is set the whole title becomes the link (one tab stop per card). */
export function Card({ title, children, to, footer }: Props) {
  return (
    <article className="relative flex flex-col rounded-lg border border-line bg-surface p-5 transition-colors hover:border-accent/60">
      <h3 className="font-semibold">
        {to ? (
          <Link to={to} className="after:absolute after:inset-0 after:content-[''] hover:underline">
            {title}
          </Link>
        ) : (
          title
        )}
      </h3>
      {children && <div className="mt-2 text-sm text-muted">{children}</div>}
      {footer && <div className="mt-auto pt-4">{footer}</div>}
    </article>
  )
}
