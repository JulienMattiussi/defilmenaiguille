import { useEffect, useRef } from 'react'
import { Avatar } from '@/components/Avatar.tsx'
import { Cross, Poster } from '@/components/Poster.tsx'
import { ScrollFade } from '@/components/ScrollFade.tsx'
import { personUrl } from '@/lib/api.ts'
import type { Game, Step } from '@/lib/game.ts'
import { ExternalLink } from '@/components/ExternalLink.tsx'
import type { Film, Person } from '@/lib/types.ts'

const SIZES = {
  large: {
    avatar: 120,
    node: 'w-[150px]',
    morph: true,
    card: 'w-[150px]',
    poster: 'h-[200px]',
    title: 'text-xl',
  },
  small: {
    avatar: 104,
    node: 'w-[130px]',
    morph: false,
    card: 'w-[130px]',
    poster: 'h-[172px]',
    title: 'text-lg',
  },
}

type Size = (typeof SIZES)[keyof typeof SIZES]

/** Virtual chain from the start person to the target, with the shared people between films */
export function Timeline({
  game,
  size,
  rejecting = null,
}: {
  game: Game
  size: keyof typeof SIZES
  /** A film just refused, played as an animation in the next slot */
  rejecting?: Film | null
}) {
  const s = SIZES[size]
  const scroller = useRef<HTMLDivElement>(null)
  const count = game.steps.length

  useEffect(() => {
    const element = scroller.current
    if (element) element.scrollLeft = element.scrollWidth
  }, [count])

  return (
    <ScrollFade scroller={scroller}>
      <ol
        aria-label="Frise de la partie"
        className="m-0 flex w-full min-w-max list-none items-center p-0"
      >
        <PersonNode person={game.start} tone="start" size={s} />
        {count > 0 ? <Line className="w-10 bg-start" /> : <Dashed className="w-10" />}
        {game.steps.map((step, index) => (
          <StepNodes key={index} step={step} next={game.steps[index + 1]} size={s} />
        ))}
        <Ending game={game} size={s} rejecting={rejecting} />
      </ol>
    </ScrollFade>
  )
}

function StepNodes({ step, next, size }: { step: Step; next: Step | undefined; size: Size }) {
  return (
    <>
      <FilmCard step={step} size={size} />
      {next && <LinkNode people={next.links} />}
    </>
  )
}

function Ending({ game, size, rejecting }: { game: Game; size: Size; rejecting: Film | null }) {
  if (game.outcome === 'won') {
    return (
      <>
        <Line className="min-w-7 flex-1 bg-goal" />
        <PersonNode person={game.target} tone="goal" size={size} />
      </>
    )
  }
  return (
    <>
      {game.outcome === 'playing' && (
        <>
          {game.steps.length > 0 && <Dashed className="w-10" />}
          {rejecting ? (
            <RejectedCard key={game.rejected.length} film={rejecting} size={size} />
          ) : (
            <li className={`flex flex-col gap-2.5 ${size.card}`}>
              <div
                className={`flex items-center justify-center rounded-[10px] border-2 border-dashed border-line-strong font-display text-[40px] text-faint ${size.poster}`}
              >
                ?
              </div>
              <span className="text-sm text-muted">Prochain film</span>
            </li>
          )}
        </>
      )}
      {/* Stretches so the two ends span the whole width from the start */}
      <Dashed className="min-w-[120px] flex-1" />
      <PersonNode person={game.target} tone="pending" size={size} />
    </>
  )
}

/** Where the draw screen's portraits land (motion.ts) */
const MORPH_NAMES = { start: 'start-person', goal: 'goal-person', pending: 'goal-person' }

function PersonNode({
  person,
  tone,
  size,
}: {
  person: Person
  tone: 'start' | 'goal' | 'pending'
  size: Size
}) {
  return (
    <li className={`flex flex-col items-center gap-2.5 ${size.node}`}>
      <Avatar
        person={person}
        size={size.avatar}
        tone={tone}
        morphName={size.morph ? MORPH_NAMES[tone] : undefined}
      />
      <ExternalLink
        href={personUrl(person.id)}
        className="w-full self-stretch text-center text-base font-semibold text-balance text-text no-underline hover:text-start"
      >
        {person.name}
      </ExternalLink>
    </li>
  )
}

function FilmCard({ step, size }: { step: Step; size: Size }) {
  const { film, repeat } = step
  return (
    <li className={`flex flex-col gap-2.5 ${size.card}`}>
      <Poster
        film={film}
        link
        titleClass={size.title}
        className={`${size.poster} ${repeat ? 'border-2 border-start' : 'border-line-strong'}`}
      >
        {repeat && (
          <span className="absolute top-2 left-2 rounded-full bg-start px-2 py-0.5 text-xs font-semibold text-ink">
            Doublon
          </span>
        )}
      </Poster>
      <span className="text-sm text-muted">{film.year ?? 'Année inconnue'}</span>
    </li>
  )
}

/** The refused film shows up in the next slot, gets crossed out and falls away */
function RejectedCard({ film, size }: { film: Film; size: Size }) {
  return (
    <li className={`animate-reject flex flex-col gap-2.5 ${size.card}`}>
      <Poster
        film={film}
        titleClass={size.title}
        className={`border-2 border-error ${size.poster}`}
      >
        <Cross />
      </Poster>
      <span className="text-sm font-semibold text-error">Refusé</span>
    </li>
  )
}

const SHOWN_LINKS = 2

function LinkNode({ people }: { people: Person[] }) {
  const shown = people.slice(0, SHOWN_LINKS)
  const more = people.length - shown.length
  return (
    <li
      className="flex flex-col items-center gap-2 px-1.5"
      title={people.map((p) => p.name).join(', ')}
    >
      <span className="h-[3px] w-full min-w-[120px] bg-start" />
      <span className="flex flex-col items-center rounded-2xl bg-start px-3 py-1.5 text-[13px] leading-snug font-semibold whitespace-nowrap text-ink">
        {shown.map((person) => (
          <ExternalLink
            key={person.id}
            href={personUrl(person.id)}
            className="text-ink no-underline hover:underline"
          >
            {person.name}
          </ExternalLink>
        ))}
        {more > 0 && (
          <span>
            <span aria-hidden="true">...</span>
            <span className="sr-only">et {more} autres</span>
          </span>
        )}
      </span>
    </li>
  )
}

function Line({ className }: { className: string }) {
  return <li aria-hidden="true" className={`h-[3px] ${className}`} />
}

function Dashed({ className }: { className: string }) {
  return (
    <li
      aria-hidden="true"
      className={`h-0 border-t-[3px] border-dashed border-line-strong ${className}`}
    />
  )
}
