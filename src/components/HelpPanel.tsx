import { useEffect, useState, type ReactNode } from 'react'
import { Points } from '@/components/Points.tsx'
import type { ValidFilms } from '@/components/useValidFilms.ts'
import { getPersonFilms } from '@/lib/api.ts'
import { de } from '@/lib/format.ts'
import { buyHelp, byYear, filmLabel, type Game, type Help } from '@/lib/game.ts'
import type { Film, Person } from '@/lib/types.ts'
import { HELP_POINTS } from '@/lib/score.ts'

/** The paid helps, each in its card: locked with its price, or open with what it gives */
export function HelpPanel({
  game,
  valid,
  onChange,
}: {
  game: Game
  valid: ValidFilms
  onChange: (game: Game) => void
}) {
  const last = game.steps.at(-1)
  const buy = (help: Help) => () => onChange(buyHelp(game, help))
  return (
    <aside className="flex min-w-0 flex-[2_1_340px] flex-col gap-3 self-start rounded-2xl border border-line bg-surface p-5">
      <h2 className="m-0 font-display text-xl font-bold">Coups de pouce</h2>
      <HelpCard
        title={last ? `Distribution de ${last.film.title}` : 'Distribution du dernier film'}
        cost={HELP_POINTS.cast}
        bought={game.bought.includes('cast')}
        onBuy={last ? buy('cast') : undefined}
        description={
          last
            ? 'Tous les acteurs et actrices du dernier film de la frise.'
            : 'Disponible dès ton premier film dans la frise.'
        }
      >
        <ul className="m-0 flex max-h-[220px] list-none flex-wrap gap-1.5 overflow-y-auto p-0 pr-1 text-[13px]">
          {last?.cast.map((person) => (
            <li key={person.id} className="rounded-full bg-line px-2.5 py-1">
              {person.name}
            </li>
          ))}
        </ul>
      </HelpCard>
      <HelpCard
        title="Films valides seulement"
        cost={HELP_POINTS.films}
        bought={game.bought.includes('films')}
        onBuy={buy('films')}
        description="La saisie ne propose plus que les films qui passent, rangés par année, avant même de taper."
      >
        <p className={`m-0 text-sm ${valid.failed ? 'text-error' : 'text-muted'}`}>
          {valid.films
            ? `${valid.films.length} films valides dans la saisie : choisis dans la liste ou tape pour filtrer.`
            : valid.failed
              ? "La liste des films valides n'a pas pu être chargée."
              : 'Recherche des films valides...'}
        </p>
      </HelpCard>
      <HelpCard
        title={`Films ${de(game.target.name)}`}
        cost={HELP_POINTS.target}
        bought={game.bought.includes('target')}
        onBuy={buy('target')}
        description="Sa filmographie, rangée par année, jusqu'à la fin de la partie."
      >
        <TargetFilms target={game.target} />
      </HelpCard>
    </aside>
  )
}

function HelpCard({
  title,
  cost,
  bought,
  onBuy,
  description,
  children,
}: {
  title: string
  cost: number
  bought: boolean
  /** Absent while the help has nothing to give yet */
  onBuy?: () => void
  description: string
  children: ReactNode
}) {
  return (
    <section
      aria-label={title}
      className={`flex flex-col gap-2.5 rounded-xl bg-ink p-3.5 ${bought ? 'border border-goal' : 'border border-dashed border-line-strong'}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-semibold">{title}</span>
        {bought ? (
          <span className="shrink-0 text-[13px] text-goal">Débloquée</span>
        ) : (
          onBuy && (
            <button
              type="button"
              onClick={onBuy}
              aria-label={`Débloquer : ${title} (${cost} ${cost > 1 ? 'points' : 'point'})`}
              className="flex min-h-10 shrink-0 cursor-pointer items-center rounded-full border-0 bg-start px-3.5 text-sm font-semibold text-ink hover:bg-[#ffd27a]"
            >
              Débloquer ·&nbsp;
              <Points value={cost} sign="+" iconClass="text-ink" />
            </button>
          )
        )}
      </div>
      {bought ? children : <span className="text-sm text-muted">{description}</span>}
    </section>
  )
}

/** Mounted once paid for: the filmography is fetched then, already cached by the draw */
function TargetFilms({ target }: { target: Person }) {
  const [films, setFilms] = useState<Film[] | 'failed' | null>(null)
  useEffect(() => {
    let live = true
    getPersonFilms(target.id)
      .then((found) => live && setFilms(byYear(found.films)))
      .catch(() => live && setFilms('failed'))
    return () => {
      live = false
    }
  }, [target.id])

  if (films === null) return <p className="m-0 text-sm text-muted">Chargement des films...</p>
  if (films === 'failed') {
    return <p className="m-0 text-sm text-error">Ses films n'ont pas pu être chargés.</p>
  }
  return (
    <ul className="m-0 flex max-h-[220px] list-none flex-col gap-1 overflow-y-auto p-0 pr-1 text-[13px]">
      {films.map((film) => (
        <li key={film.id}>{filmLabel(film)}</li>
      ))}
    </ul>
  )
}
