import type { ReactNode } from 'react'
import { ExternalLink } from '@/components/ExternalLink.tsx'
import { filmUrl, imageUrl } from '@/lib/api.ts'
import { filmLabel } from '@/lib/game.ts'
import type { Film } from '@/lib/types.ts'

/** A film card: its TMDB poster, darkened at the bottom under the title */
export function Poster({
  film,
  className,
  titleClass,
  link = false,
  children,
}: {
  film: Film
  className: string
  titleClass: string
  /** The card opens the film's TMDB page */
  link?: boolean
  /** Overlays: badges, strike lines */
  children?: ReactNode
}) {
  const card = (
    <div
      className={`relative flex flex-col justify-end overflow-hidden rounded-[10px] border bg-card bg-cover bg-center p-3 ${className}`}
      style={
        film.posterPath
          ? { backgroundImage: `url(${imageUrl(film.posterPath, 'w342')})` }
          : undefined
      }
    >
      {film.posterPath && (
        <span className="absolute inset-0 bg-linear-to-t from-ink via-ink/40 to-transparent" />
      )}
      <span className={`relative font-display leading-[1.15] font-bold ${titleClass}`}>
        {film.title}
      </span>
      {children}
    </div>
  )
  if (!link) return card
  return (
    <ExternalLink
      href={filmUrl(film.id)}
      title={`${filmLabel(film)} sur TMDB`}
      className="block rounded-[10px] text-text no-underline outline-offset-2 transition-transform hover:-translate-y-0.5"
    >
      {card}
    </ExternalLink>
  )
}

/** Two red strokes drawn across a refused film */
export function Cross() {
  return (
    <span aria-hidden="true" className="absolute inset-0">
      <span className="animate-strike absolute top-1/2 left-1/2 h-1 w-[170%] -translate-1/2 rotate-[53deg] rounded-full bg-error" />
      <span className="animate-strike absolute top-1/2 left-1/2 h-1 w-[170%] -translate-1/2 -rotate-[53deg] rounded-full bg-error" />
    </span>
  )
}
