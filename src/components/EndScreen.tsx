import { useState } from 'react'
import { Layout, Main, Pill } from '@/components/Layout.tsx'
import { Timeline } from '@/components/Timeline.tsx'
import { counted, deBefore, duration, plural } from '@/lib/format.ts'
import { repeats, shareText, type Game } from '@/lib/game.ts'

export function EndScreen({ game, onReplay }: { game: Game; onReplay: () => void }) {
  const [shared, setShared] = useState<string | null>(null)
  const won = game.outcome === 'won'
  const films = game.steps.length
  const doubles = repeats(game)
  const stats = [
    { label: plural(films, 'film'), value: films },
    { label: 'refus', value: game.refusals },
    { label: plural(doubles, 'doublon'), value: doubles },
    { label: 'temps', value: duration((game.endedAt ?? game.startedAt) - game.startedAt) },
  ]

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

  return (
    <Layout>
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
        <dl className="m-0 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col-reverse gap-1.5 rounded-xl border border-line bg-surface p-5"
            >
              <dt className="text-sm text-muted">{stat.label}</dt>
              <dd className="m-0 font-display text-4xl font-bold">{stat.value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap items-center gap-3">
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
              Partager le résultat
            </Pill>
          )}
          <span role="status" className="text-sm text-muted">
            {shared}
          </span>
        </div>
      </Main>
    </Layout>
  )
}

function headline(game: Game): string {
  const films = counted(game.steps.length, 'film')
  const route = `${deBefore(game.start.name, true)}${game.start.name} à ${game.target.name}`
  return game.outcome === 'won' ? `${route} en ${films}` : `${route} : abandon après ${films}`
}
