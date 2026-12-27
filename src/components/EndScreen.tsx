import { useCallback, useState } from 'react'
import { Layout, Main, Pill } from '@/components/Layout.tsx'
import { Timeline } from '@/components/Timeline.tsx'
import { ScoreCount } from '@/components/ScoreCount.tsx'
import { Victory } from '@/components/Victory.tsx'
import { morph, reducedMotion } from '@/components/motion.ts'
import { counted, deBefore, duration } from '@/lib/format.ts'
import type { Game } from '@/lib/game.ts'
import { score, scoreLines } from '@/lib/score.ts'
import { shareText } from '@/lib/share.ts'

export function EndScreen({ game, onReplay }: { game: Game; onReplay: () => void }) {
  const [shared, setShared] = useState<string | null>(null)
  const won = game.outcome === 'won'
  // Replay and share wait for the end of the tally
  const [actions, setActions] = useState(!won)
  const showActions = useCallback(() => setActions(true), [])
  // A won game opens on the two ends of the chain meeting, then the tally
  const [celebrating, setCelebrating] = useState(() => won && !reducedMotion())
  const showScore = useCallback(() => morph(() => setCelebrating(false)), [])

  async function share() {
    const text = shareText(game, window.location.origin)
    try {
      if (navigator.share) {
        await navigator.share({ text })
      } else {
        await navigator.clipboard.writeText(text)
        setShared('Résultat copié.')
      }
    } catch {
      // Closing the share sheet is not an error worth showing
    }
  }

  if (celebrating) {
    return (
      <Layout mode={game.mode}>
        <Victory game={game} onDone={showScore} />
      </Layout>
    )
  }

  return (
    <Layout mode={game.mode}>
      <Main wide>
        <div className="flex flex-col gap-2.5">
          <p
            className={`m-0 text-sm font-semibold tracking-[0.12em] uppercase ${won ? 'text-goal' : 'text-muted'}`}
          >
            {won ? 'Gagné' : 'Partie abandonnée'}
          </p>
          <h1 className="m-0 font-display text-3xl leading-[1.1] font-bold sm:text-[44px]">
            {headline(game)}
          </h1>
        </div>
        <Timeline game={game} size="small" />
        <p className="m-0 text-sm text-muted">
          Temps : {duration((game.endedAt ?? game.startedAt) - game.startedAt)}
        </p>
        {won ? (
          <ScoreCount lines={scoreLines(game)} total={score(game)} onDone={showActions} />
        ) : (
          <p className="m-0 text-muted">Pas de score pour une partie abandonnée.</p>
        )}
        {actions && (
          <div className="animate-deal flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onReplay}
              className="flex min-h-13 cursor-pointer items-center rounded-full border-0 bg-start px-7 text-base font-semibold text-ink hover:bg-[#ffd27a]"
            >
              Rejouer
            </button>
            {won && (
              <Pill onClick={() => void share()} className="min-h-13 px-6 text-base">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6" />
                </svg>
                Partager mon score
              </Pill>
            )}
            <span role="status" className="text-sm text-muted">
              {shared}
            </span>
          </div>
        )}
      </Main>
    </Layout>
  )
}

function headline(game: Game): string {
  const films = counted(game.steps.length, 'film')
  const route = `${deBefore(game.start.name, true)}${game.start.name} à ${game.target.name}`
  return game.outcome === 'won' ? `${route} en ${films}` : `${route} : abandon après ${films}`
}
