import { useEffect, useRef } from 'react'
import { Avatar } from '@/components/Avatar.tsx'
import { imageUrl } from '@/lib/api.ts'
import type { Game, Step } from '@/lib/game.ts'
import type { Person } from '@/lib/types.ts'

const SIZES = {
  large: {
    avatar: 84,
    node: 'w-[120px]',
    card: 'w-[150px]',
    poster: 'h-[200px]',
    title: 'text-xl',
  },
  small: {
    avatar: 76,
    node: 'w-[110px]',
    card: 'w-[130px]',
    poster: 'h-[172px]',
    title: 'text-lg',
  },
}

type Size = (typeof SIZES)[keyof typeof SIZES]

/** Virtual chain from the start person to the target, with the shared people between films */
export function Timeline({ game, size }: { game: Game; size: keyof typeof SIZES }) {
  const s = SIZES[size]
  const scroller = useRef<HTMLDivElement>(null)
  const count = game.steps.length

  useEffect(() => {
    const element = scroller.current
    if (element) element.scrollLeft = element.scrollWidth
  }, [count])

  return (
    <div ref={scroller} className="overflow-x-auto pb-2">
      <ol aria-label="Frise de la partie" className="m-0 flex min-w-max list-none items-center p-0">
        <PersonNode person={game.start} tone="start" size={s} />
        {count > 0 ? <Line className="w-10 bg-start" /> : <Dashed className="w-10" />}
        {game.steps.map((step, index) => (
          <StepNodes key={index} step={step} next={game.steps[index + 1]} size={s} />
        ))}
        <Ending game={game} size={s} />
      </ol>
    </div>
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

function Ending({ game, size }: { game: Game; size: Size }) {
  if (game.outcome === 'won') {
    return (
      <>
        <Line className="w-7 bg-goal" />
        <PersonNode person={game.target} tone="goal" size={size} />
      </>
    )
  }
  return (
    <>
      {game.outcome === 'playing' && (
        <>
          {game.steps.length > 0 && <Dashed className="w-10" />}
          <li className={`flex flex-col gap-2.5 ${size.card}`}>
            <div
              className={`flex items-center justify-center rounded-[10px] border-2 border-dashed border-line-strong font-display text-[40px] text-faint ${size.poster}`}
            >
              ?
            </div>
            <span className="text-sm text-muted">Prochain film</span>
          </li>
        </>
      )}
      <Dashed className="w-[120px]" />
      <PersonNode person={game.target} tone="pending" size={size} />
    </>
  )
}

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
      <Avatar person={person} size={size.avatar} tone={tone} />
      <span className="text-center text-[15px] font-semibold">{person.name}</span>
    </li>
  )
}

function FilmCard({ step, size }: { step: Step; size: Size }) {
  const { film, repeat } = step
  return (
    <li className={`flex flex-col gap-2.5 ${size.card}`}>
      <div
        className={`relative flex flex-col justify-end overflow-hidden rounded-[10px] border bg-card bg-cover bg-center p-3 ${size.poster} ${repeat ? 'border-2 border-start' : 'border-line-strong'}`}
        style={
          film.posterPath
            ? { backgroundImage: `url(${imageUrl(film.posterPath, 'w342')})` }
            : undefined
        }
      >
        {film.posterPath && (
          <span className="absolute inset-0 bg-linear-to-t from-ink via-ink/40 to-transparent" />
        )}
        {repeat && (
          <span className="absolute top-2 left-2 rounded-full bg-start px-2 py-0.5 text-xs font-semibold text-ink">
            Doublon
          </span>
        )}
        <span className={`relative font-display leading-[1.15] font-bold ${size.title}`}>
          {film.title}
        </span>
      </div>
      <span className="text-sm text-muted">{film.year ?? 'Année inconnue'}</span>
    </li>
  )
}

const SHOWN_LINKS = 2

function LinkNode({ people }: { people: Person[] }) {
  const names = people.slice(0, SHOWN_LINKS).map((person) => person.name)
  const more = people.length - names.length
  return (
    <li
      className="flex flex-col items-center gap-2 px-1.5"
      title={people.map((p) => p.name).join(', ')}
    >
      <span className="h-[3px] w-full min-w-[120px] bg-start" />
      <span className="rounded-full bg-start px-3 py-1.5 text-[13px] font-semibold whitespace-nowrap text-ink">
        {names.join(', ')}
        {more > 0 && ` +${more}`}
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
