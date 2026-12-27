import { useEffect, type CSSProperties } from 'react'
import { Avatar } from '@/components/Avatar.tsx'
import { Main, Pill } from '@/components/Layout.tsx'
import { counted } from '@/lib/format.ts'
import type { Game } from '@/lib/game.ts'

/** Whole scene, keyframes in index.css: the meeting at 1.1 s, the burst right after */
const SCENE_MS = 3600
const AVATAR = 150
const CONFETTI_COLORS = ['var(--color-start)', 'var(--color-goal)', 'var(--color-text)']

/** Spread around the meeting point; fixed, so the render stays pure */
const CONFETTI = Array.from({ length: 28 }, (_, index) => {
  const angle = (index / 28) * 2 * Math.PI
  const distance = 130 + (index % 4) * 45
  return {
    dx: Math.round(Math.cos(angle) * distance),
    dy: Math.round(Math.sin(angle) * distance * 0.75),
    color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
    round: index % 3 === 0,
  }
})

/** The two ends of the chain glide along the thread, meet in the middle and celebrate */
export function Victory({ game, onDone }: { game: Game; onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDone, SCENE_MS)
    return () => clearTimeout(timer)
  }, [onDone])

  return (
    <Main wide>
      <div className="flex flex-1 flex-col items-center justify-center gap-8 py-6">
        <div
          className="relative w-full max-w-[720px]"
          style={{ height: AVATAR + 60, '--avatar': `${AVATAR}px` } as CSSProperties}
        >
          <span
            aria-hidden="true"
            className="animate-thread absolute top-[75px] right-[75px] left-[75px] h-[3px] -translate-y-1/2 rounded-full bg-linear-to-r from-start to-goal"
          />
          <span aria-hidden="true" className="absolute top-[75px] left-1/2">
            <span className="animate-ring absolute opacity-0 -top-24 -left-24 size-48 rounded-full border-4 border-goal" />
            {CONFETTI.map((piece, index) => (
              <span
                key={index}
                className={`animate-confetti absolute -top-1.5 -left-1 h-3 w-2 ${piece.round ? 'rounded-full' : 'rounded-[2px]'}`}
                style={
                  {
                    background: piece.color,
                    '--dx': `${piece.dx}px`,
                    '--dy': `${piece.dy}px`,
                    animationDelay: `${1050 + (index % 5) * 30}ms`,
                  } as CSSProperties
                }
              />
            ))}
          </span>
          <End side="left" person={game.start} />
          <End side="right" person={game.target} />
        </div>
        <div className="animate-cheer flex flex-col items-center gap-2 text-center">
          <p className="m-0 font-display text-5xl font-bold text-goal sm:text-6xl">Gagné !</p>
          <p className="m-0 text-lg text-muted">
            {game.start.name} et {game.target.name} se rejoignent en{' '}
            {counted(game.steps.length, 'film')}.
          </p>
        </div>
        <Pill onClick={onDone}>Voir le score</Pill>
      </div>
    </Main>
  )
}

function End({ side, person }: { side: 'left' | 'right'; person: Game['start'] }) {
  return (
    <div
      className={`absolute top-0 flex flex-col items-center gap-2 ${side === 'left' ? 'animate-meet-left left-0' : 'animate-meet-right right-0'}`}
      style={{ width: AVATAR }}
    >
      <div className="animate-hop">
        <Avatar person={person} size={AVATAR} tone={side === 'left' ? 'start' : 'goal'} />
      </div>
      <span className="animate-fade-out text-center font-semibold text-balance">{person.name}</span>
    </div>
  )
}
