/** A real chain, drawn link by link to show the idea before any rule is read */
const EXAMPLE: { kind: 'person' | 'film'; label: string; tone?: string }[] = [
  { kind: 'person', label: 'Omar Sy', tone: 'border-start text-start' },
  { kind: 'film', label: 'Intouchables' },
  { kind: 'person', label: 'François Cluzet' },
  { kind: 'film', label: 'Les Petits Mouchoirs' },
  { kind: 'person', label: 'Jean Dujardin' },
  { kind: 'film', label: 'The Artist' },
  { kind: 'person', label: 'Bérénice Bejo', tone: 'border-goal text-goal' },
]

const LINK_DELAY_MS = 180

/** Time for the whole chain to be dealt, from `startMs` */
export const EXAMPLE_DEAL_MS = EXAMPLE.length * LINK_DELAY_MS

/** Two films, to Jean Dujardin: short enough for one line in a narrow page */
const SHORT = EXAMPLE.slice(0, 5).map((link, index) =>
  index === 4 ? { ...link, tone: 'border-goal text-goal' } : link,
)

export function ExampleChain({
  startMs = 0,
  animated = true,
  short = false,
  className = '',
}: {
  /** Delay before the first link is dealt */
  startMs?: number
  /** Dealt link by link, or shown at once */
  animated?: boolean
  short?: boolean
  className?: string
}) {
  const links = short ? SHORT : EXAMPLE
  return (
    <ol
      aria-label="Exemple de partie"
      className={`m-0 flex list-none flex-wrap items-center gap-x-1.5 gap-y-3 p-0 ${className}`}
    >
      {links.map((link, index) => (
        <li
          key={link.label}
          style={animated ? { animationDelay: `${startMs + index * LINK_DELAY_MS}ms` } : undefined}
          className={`flex items-center gap-1.5 ${animated ? 'animate-deal' : ''}`}
        >
          {index > 0 && <span aria-hidden="true" className="h-[3px] w-3 bg-line-strong" />}
          {link.kind === 'person' ? (
            <span
              className={`rounded-full border-2 px-3 py-1 text-sm font-semibold whitespace-nowrap ${link.tone ?? 'border-line-strong text-text'}`}
            >
              {link.label}
            </span>
          ) : (
            <span className="rounded-md bg-card px-2.5 py-1 font-display text-sm font-bold whitespace-nowrap text-muted">
              {link.label}
            </span>
          )}
        </li>
      ))}
    </ol>
  )
}
