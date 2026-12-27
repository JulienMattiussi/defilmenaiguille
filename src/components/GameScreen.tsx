import { useEffect, useState } from 'react'
import { Bin } from '@/components/Bin.tsx'
import { CastPanel } from '@/components/CastPanel.tsx'
import { FilmSearch } from '@/components/FilmSearch.tsx'
import { Layout, Main, Pill } from '@/components/Layout.tsx'
import { Timeline } from '@/components/Timeline.tsx'
import { getFilmCast, getPersonFilms, searchFilms } from '@/lib/api.ts'
import { deBefore, plural } from '@/lib/format.ts'
import { buyHelp, play, validFilms, type Game } from '@/lib/game.ts'
import { HELP_POINTS, score } from '@/lib/score.ts'
import { Points } from '@/components/Points.tsx'
import type { Film } from '@/lib/types.ts'

/** Length of the reject animation in index.css */
const REJECT_MS = 1600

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
  const [rejecting, setRejecting] = useState<Film | null>(null)
  const last = game.steps.at(-1)
  // The film falling from the chain reaches the bin when its animation ends
  const binned = rejecting ? game.rejected.slice(0, -1) : game.rejected
  const valid = useValidFilms(game)

  useEffect(() => {
    if (!rejecting) return
    const timer = setTimeout(() => setRejecting(null), REJECT_MS)
    return () => clearTimeout(timer)
  }, [rejecting, game.rejected.length])

  async function onPick(film: Film): Promise<boolean> {
    setBusy(true)
    setStatus(null)
    try {
      const result = play(game, await getFilmCast(film.id), Date.now())
      onChange(result.game)
      setStatus(result.refusal)
      setRejecting(result.refusal ? film : null)
      return result.refusal === null
    } catch {
      setStatus("Impossible de vérifier ce film pour l'instant. Réessaie dans un moment.")
      return false
    } finally {
      setBusy(false)
    }
  }

  return (
    <Layout mode={game.mode} aside={<Stats game={game} onGiveUp={onGiveUp} />}>
      <Main wide>
        <h1 className="m-0 font-display text-[34px] leading-tight font-bold">
          {deBefore(game.start.name, true)}
          <span className="text-start">{game.start.name}</span> à{' '}
          <span className="text-goal">{game.target.name}</span>
        </h1>
        <Timeline game={game} size="large" rejecting={rejecting} />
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
              status={
                busy ? (
                  <span className="text-muted">Vérification de la distribution...</span>
                ) : (
                  status
                )
              }
              choices={valid.films}
            />
            <div className="flex min-h-9 items-center text-sm text-muted">
              {!game.bought.includes('films') ? (
                <Pill onClick={() => onChange(buyHelp(game, 'films'))}>
                  <span>
                    Ne proposer que les films valides (
                    <Points value={HELP_POINTS.films} sign="+" />)
                  </span>
                </Pill>
              ) : valid.films ? (
                <span>Seuls les films valides sont proposés : tape pour filtrer la liste.</span>
              ) : valid.failed ? (
                <span className="text-error">
                  La liste des films valides n'a pas pu être chargée.
                </span>
              ) : (
                <span>Recherche des films valides...</span>
              )}
            </div>
            <Bin films={binned} />
          </div>
          {last && (
            <CastPanel
              step={last}
              shown={game.bought.includes('cast')}
              onBuy={() => onChange(buyHelp(game, 'cast'))}
            />
          )}
        </div>
      </Main>
    </Layout>
  )
}

/** The films that can come next, once paid for, for the current link of the chain */
function useValidFilms(game: Game): { films: Film[] | null; failed: boolean } {
  const [found, setFound] = useState<{ link: number; films: Film[] | null } | null>(null)
  const link = game.steps.length
  const hinted = game.bought.includes('films')
  const current = hinted && found?.link === link ? found : null

  useEffect(() => {
    if (!hinted) return
    let live = true
    validFilms(game, getPersonFilms)
      .then((films) => live && setFound({ link, films }))
      .catch(() => live && setFound({ link, films: null }))
    return () => {
      live = false
    }
    // Only a new link of the chain changes the valid films
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hinted, link])

  return { films: current?.films ?? null, failed: current !== null && current.films === null }
}

function Stats({ game, onGiveUp }: { game: Game; onGiveUp: () => void }) {
  const films = game.steps.length
  return (
    <div className="flex items-center gap-5 text-[15px] text-muted">
      <span>
        <strong className="text-text">{films}</strong> {plural(films, 'film')}
      </span>
      <span>
        <strong className="text-text">{game.rejected.length}</strong> refus
      </span>
      <span>
        <strong className="text-text">
          <Points value={score(game)} />
        </strong>
      </span>
      <Pill onClick={onGiveUp}>J'abandonne</Pill>
    </div>
  )
}
