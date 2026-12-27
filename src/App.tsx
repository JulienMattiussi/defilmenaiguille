import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { ChooseScreen } from '@/components/ChooseScreen.tsx'
import { DrawScreen } from '@/components/DrawScreen.tsx'
import { EndScreen } from '@/components/EndScreen.tsx'
import { GameScreen } from '@/components/GameScreen.tsx'
import { HomeScreen } from '@/components/HomeScreen.tsx'
import { HomeContext } from '@/components/homeContext.ts'
import { QuitDialog } from '@/components/QuitDialog.tsx'
import { ModeScreen } from '@/components/ModeScreen.tsx'
import { Layout, Main, Nav } from '@/components/Layout.tsx'
import { morph } from '@/components/motion.ts'
import { AboutPage } from '@/components/Pages.tsx'
import { RulesPage } from '@/components/RulesPage.tsx'
import { getPersonFilms, loadPool } from '@/lib/api.ts'
import {
  drawTarget,
  giveUp,
  newGame,
  MODES,
  pickProposals,
  poolFor,
  targetPool,
  type Game,
  type Mode,
} from '@/lib/game.ts'
import type { Actor, Person } from '@/lib/types.ts'

/** Faces shown by the slot machine while the target is drawn */
const DRAW_FACES = 24

type Phase =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'home' }
  | { kind: 'mode' }
  | { kind: 'choose'; proposals: Actor[] }
  | { kind: 'drawing'; start: Person; target: Person | null; faces: Person[] }
  | { kind: 'game'; game: Game }

export function App() {
  const hash = useHash()
  const [pool, setPool] = useState<Actor[]>([])
  const [mode, setMode] = useState<Mode>('easy')
  const [phase, setPhase] = useState<Phase>({ kind: 'loading' })
  const modePool = useMemo(() => poolFor(pool, mode), [pool, mode])
  const counts = useMemo(
    () =>
      Object.fromEntries(MODES.map((m) => [m, poolFor(pool, m).length])) as Record<Mode, number>,
    [pool],
  )

  useEffect(() => {
    loadPool()
      .then((loaded) => {
        setPool(loaded)
        setPhase({ kind: 'home' })
      })
      .catch(() =>
        setPhase({ kind: 'error', message: "La liste des acteurs n'a pas pu être chargée." }),
      )
  }, [])

  const [quitting, setQuitting] = useState(false)

  function choose() {
    setPhase({ kind: 'choose', proposals: pickProposals(modePool, Math.random) })
  }

  function pickMode(next: Mode) {
    setMode(next)
    setPhase({ kind: 'choose', proposals: pickProposals(poolFor(pool, next), Math.random) })
  }

  const toModes = () => setPhase({ kind: 'mode' })

  async function start(person: Actor, proposals: Actor[]) {
    const others = modePool.filter((actor) => !proposals.some((p) => p.id === actor.id))
    const faces = pickProposals(others, Math.random, DRAW_FACES)
    setPhase({ kind: 'drawing', start: person, target: null, faces })
    try {
      const films = await getPersonFilms(person.id)
      const candidates = targetPool(modePool, person, mode)
      const target = await drawTarget(candidates, films, proposals, getPersonFilms, Math.random)
      setPhase((current) =>
        current.kind === 'drawing' && current.start === person ? { ...current, target } : current,
      )
    } catch {
      setPhase({
        kind: 'error',
        message: "Impossible de tirer quelqu'un à rejoindre pour l'instant.",
      })
    }
  }

  const play = useCallback(
    (start: Person, target: Person) =>
      morph(() => setPhase({ kind: 'game', game: newGame(start, target, mode, Date.now()) })),
    [mode],
  )

  function leave() {
    setQuitting(false)
    if (window.location.hash) window.location.hash = ''
    if (pool.length > 0) setPhase({ kind: 'home' })
  }

  function goHome() {
    const playing = phase.kind === 'game' && phase.game.outcome === 'playing'
    if (playing) setQuitting(true)
    else leave()
  }

  return (
    <HomeContext value={goHome}>
      {screen()}
      {quitting && <QuitDialog onQuit={leave} onStay={() => setQuitting(false)} />}
    </HomeContext>
  )

  function screen(): ReactNode {
    if (hash === '#regles') return <RulesPage />
    if (hash === '#a-propos') return <AboutPage />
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
          <EndScreen game={game} onReplay={toModes} />
        )
      }
      case 'home':
        return (
          <Layout aside={<Nav />}>
            <HomeScreen onPlay={toModes} />
          </Layout>
        )
      case 'mode':
        return (
          <Layout aside={<Nav />}>
            <ModeScreen counts={counts} onMode={pickMode} />
          </Layout>
        )
      case 'drawing': {
        const { start, target, faces } = phase
        return (
          <Layout mode={mode} aside={<Nav />}>
            <DrawScreen
              start={start}
              target={target}
              faces={faces}
              onDone={() => target && play(start, target)}
            />
          </Layout>
        )
      }
      case 'choose':
        return (
          <Layout mode={mode} aside={<Nav />}>
            <ChooseScreen
              proposals={phase.proposals}
              onChangeMode={toModes}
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
