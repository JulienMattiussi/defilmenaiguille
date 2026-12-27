import { Pill } from '@/components/Layout.tsx'
import { Points } from '@/components/Points.tsx'
import { HELP_POINTS } from '@/lib/score.ts'
import type { Step } from '@/lib/game.ts'

/** The last film's cast: hidden until the player pays a point for it */
export function CastPanel({
  step,
  shown,
  onBuy,
}: {
  step: Step
  shown: boolean
  onBuy: () => void
}) {
  return (
    <aside className="flex flex-[1_1_280px] flex-col items-start gap-3 rounded-xl border border-line bg-surface p-5">
      <span className="text-[13px] font-semibold tracking-widest text-muted uppercase">
        Dans {step.film.title}
      </span>
      {shown ? (
        <ul className="m-0 flex max-h-[420px] list-none flex-wrap gap-2 overflow-y-auto p-0 pr-1 text-sm">
          {step.cast.map((person) => (
            <li key={person.id} className="rounded-full bg-line px-2.5 py-1.5">
              {person.name}
            </li>
          ))}
        </ul>
      ) : (
        <Pill onClick={onBuy}>
          <span>
            Voir la distribution (<Points value={HELP_POINTS.cast} sign="+" />)
          </span>
        </Pill>
      )}
    </aside>
  )
}
