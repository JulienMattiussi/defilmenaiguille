import { useState } from 'react'
import { FilmSearch } from '@/components/FilmSearch.tsx'
import { Layout, Main, Pill } from '@/components/Layout.tsx'
import { Timeline } from '@/components/Timeline.tsx'
import { getFilmCast, searchFilms } from '@/lib/api.ts'
import { deBefore, plural } from '@/lib/format.ts'
import { play, type Game } from '@/lib/game.ts'
import type { Film } from '@/lib/types.ts'

const SHOWN_CAST = 12

export function GameScreen({
  game,
  onChange,
  onGiveUp,
}: {
  game: Game
  onChange: (game: Game) => void
  onGiveUp: () => void
}) {
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const last = game.steps.at(-1)

  async function onPick(film: Film): Promise<boolean> {
    setBusy(true)
    setStatus(null)
    try {
      const result = play(game, await getFilmCast(film.id), Date.now())
      onChange(result.game)
      setStatus(result.refusal)
      return result.refusal === null
    } catch {
      setStatus("Impossible de vérifier ce film pour l'instant. Réessaie dans un moment.")
      return false
    } finally {
      setBusy(false)
    }
  }

  return (
    <Layout aside={<Stats game={game} onGiveUp={onGiveUp} />}>
      <Main wide>
        <h1 className="m-0 font-display text-[34px] leading-tight font-bold">
          {deBefore(game.start.name, true)}
          <span className="text-start">{game.start.name}</span> à{' '}
          <span className="text-goal">{game.target.name}</span>
        </h1>
        <Timeline game={game} size="large" />
        <div className="flex flex-wrap items-start gap-8">
          <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-2.5">
            <FilmSearch
              label={
                last ? (
                  <>
                    Un film avec au moins un acteur de{' '}
                    <strong className="text-text">{last.film.title}</strong>
                  </>
                ) : (
                  <>
                    Un film avec <strong className="text-text">{game.start.name}</strong>
                  </>
                )
              }
              search={searchFilms}
              onPick={onPick}
              busy={busy}
            />
            <p role="status" className="m-0 mt-1 min-h-5 text-sm text-error">
              {busy ? (
                <span className="text-muted">Vérification de la distribution...</span>
              ) : (
                status
              )}
            </p>
          </div>
          {last && (
            <aside className="flex flex-[1_1_280px] flex-col gap-3 rounded-xl border border-line bg-surface p-5">
              <span className="text-[13px] font-semibold tracking-widest text-muted uppercase">
                Dans {last.film.title}
              </span>
              <div className="flex flex-wrap gap-2 text-sm">
                {last.cast.slice(0, SHOWN_CAST).map((person) => (
                  <span key={person.id} className="rounded-full bg-line px-2.5 py-1.5">
                    {person.name}
                  </span>
                ))}
              </div>
              {last.cast.length > SHOWN_CAST && (
                <span className="text-[13px] text-muted">
                  Et {last.cast.length - SHOWN_CAST} autres dans la distribution.
                </span>
              )}
            </aside>
          )}
        </div>
      </Main>
    </Layout>
  )
}

function Stats({ game, onGiveUp }: { game: Game; onGiveUp: () => void }) {
  const films = game.steps.length
  return (
    <div className="flex items-center gap-5 text-[15px] text-muted">
      <span>
        <strong className="text-text">{films}</strong> {plural(films, 'film')}
      </span>
      <span>
        <strong className="text-text">{game.refusals}</strong> refus
      </span>
      <Pill onClick={onGiveUp}>J'abandonne</Pill>
    </div>
  )
}
