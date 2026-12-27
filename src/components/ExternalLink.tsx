import type { ReactNode } from 'react'

/** Opens in a new tab, so a look at TMDB never ends the game in progress */
export function ExternalLink({
  href,
  className = '',
  title,
  children,
}: {
  href: string
  className?: string
  title?: string
  children: ReactNode
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" title={title} className={className}>
      {children}
    </a>
  )
}
