import { useEffect, useState, useSyncExternalStore } from 'react'
import { ChooseScreen } from '@/components/ChooseScreen.tsx'
import { EndScreen } from '@/components/EndScreen.tsx'
import { GameScreen } from '@/components/GameScreen.tsx'
import { Layout, Main, Nav } from '@/components/Layout.tsx'
import { AboutPage, RulesPage } from '@/components/Pages.tsx'
import { getPersonFilms, loadPool } from '@/lib/api.ts'
import { de } from '@/lib/format.ts'
import { drawTarget, giveUp, newGame, pickProposals, type Game } from '@/lib/game.ts'
import type { Person } from '@/lib/types.ts'

type Phase =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'choose'; proposals: Person[] }
  | { kind: 'drawing'; start: Person }
  | { kind: 'game'; game: Game }

export function App() {
  const hash = useHash()
  const [pool, setPool] = useState<Person[]>([])
  const [phase, setPhase] = useState<Phase>({ kind: 'loading' })

  useEffect(() => {
    loadPool()
      .then((loaded) => {
        setPool(loaded)
        setPhase({ kind: 'choose', proposals: pickProposals(loaded, Math.random) })
      })
      .catch(() =>
        setPhase({ kind: 'error', message: "La liste des acteurs n'a pas pu être chargée." }),
      )
  }, [])

  if (hash === '#regles') return <RulesPage />
  if (hash === '#a-propos') return <AboutPage />

  function choose() {
    setPhase({ kind: 'choose', proposals: pickProposals(pool, Math.random) })
  }

  async function start(person: Person, proposals: Person[]) {
    setPhase({ kind: 'drawing', start: person })
    try {
      const films = await getPersonFilms(person.id)
      const target = await drawTarget(pool, films, proposals, getPersonFilms, Math.random)
      setPhase({ kind: 'game', game: newGame(person, target, Date.now()) })
    } catch {
      setPhase({
        kind: 'error',
        message: "Impossible de tirer quelqu'un à rejoindre pour l'instant.",
      })
    }
  }

  switch (phase.kind) {
    case 'game': {
      const { game } = phase
      const update = (next: Game) => setPhase({ kind: 'game', game: next })
      return game.outcome === 'playing' ? (
        <GameScreen
          game={game}
          onChange={update}
          onGiveUp={() => update(giveUp(game, Date.now()))}
        />
      ) : (
        <EndScreen game={game} onReplay={choose} />
      )
    }
    case 'choose':
      return (
        <Layout aside={<Nav />}>
          <ChooseScreen
            proposals={phase.proposals}
            fetchFilms={getPersonFilms}
            onChoose={(person) => void start(person, phase.proposals)}
            onReroll={choose}
          />
        </Layout>
      )
    default:
      return (
        <Layout aside={<Nav />}>
          <Main>
            <p role="status" className="m-0 text-lg text-muted">
              {phase.kind === 'loading' && 'Chargement...'}
              {phase.kind === 'drawing' &&
                `On cherche quelqu'un à rejoindre en partant ${de(phase.start.name)}...`}
              {phase.kind === 'error' && phase.message}
            </p>
            {phase.kind === 'error' && pool.length > 0 && (
              <button
                type="button"
                onClick={choose}
                className="cursor-pointer self-start text-start"
              >
                Recommencer
              </button>
            )}
          </Main>
        </Layout>
      )
  }
}

function useHash(): string {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener('hashchange', onChange)
      return () => window.removeEventListener('hashchange', onChange)
    },
    () => window.location.hash,
  )
}
