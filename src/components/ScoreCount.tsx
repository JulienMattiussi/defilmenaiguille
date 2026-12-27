import { useEffect, useState } from 'react'
import { reducedMotion } from '@/components/motion.ts'
import { Points } from '@/components/Points.tsx'
import type { ScoreLine } from '@/lib/score.ts'

const LINE_MS = 700
const TOTAL_MS = 900

/** End of game tally: the lines come one by one, then the total counts up */
export function ScoreCount({
  lines,
  total,
  onDone,
}: {
  lines: ScoreLine[]
  total: number
  onDone: () => void
}) {
  const instant = reducedMotion()
  const [shown, setShown] = useState(instant ? lines.length : 0)
  const [counted, setCounted] = useState(instant ? total : 0)
  const linesDone = shown >= lines.length

  useEffect(() => {
    if (linesDone) return
    const timer = setTimeout(() => setShown((n) => n + 1), LINE_MS)
    return () => clearTimeout(timer)
  }, [linesDone, shown])

  useEffect(() => {
    if (!linesDone) return
    if (instant) return onDone()
    const startedAt = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const progress = Math.min(1, (now - startedAt) / TOTAL_MS)
      setCounted(Math.round(progress * total))
      if (progress < 1) frame = requestAnimationFrame(tick)
      else onDone()
    })
    return () => cancelAnimationFrame(frame)
  }, [linesDone, instant, total, onDone])

  return (
    <section
      aria-label="Décompte des points"
      className="flex max-w-[560px] flex-col gap-1 rounded-xl border border-line bg-surface p-5"
    >
      <ul className="m-0 flex list-none flex-col p-0">
        {lines.slice(0, shown).map((line) => (
          <li
            key={line.label}
            className="animate-deal flex items-baseline justify-between gap-4 border-b border-line py-2.5"
          >
            <span>
              {line.label}
              <span className="text-sm text-muted">
                {' '}
                × <Points value={line.each} />
              </span>
            </span>
            <span className="font-display text-xl font-bold">
              <Points value={line.points} sign="+" />
            </span>
          </li>
        ))}
      </ul>
      <div
        className={`flex items-baseline justify-between pt-3 transition-opacity ${linesDone ? 'opacity-100' : 'opacity-0'}`}
      >
        <span className="text-sm font-semibold tracking-widest text-muted uppercase">Score</span>
        <span className="font-display text-5xl font-bold text-goal" aria-live="polite">
          <Points value={counted} />
        </span>
      </div>
    </section>
  )
}
