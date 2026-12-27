import { useEffect, useState } from 'react'
import { Avatar } from '@/components/Avatar.tsx'
import { Main } from '@/components/Layout.tsx'
import { reducedMotion } from '@/components/motion.ts'
import { imageUrl } from '@/lib/api.ts'
import type { Person } from '@/lib/types.ts'

const SPIN_STEP_MS = 70
/** The reel spins at least this many steps (about 1.8 s), even when the target is drawn sooner */
const MIN_SPIN_STEPS = 26
/** The reel slows down over these last steps before stopping on the target */
const LANDING_STEPS_MS = [110, 150, 200, 260, 330, 420]
const SHOW_TARGET_MS = 1100
const SIZE = 160

/**
 * The start on the left, a slot machine of faces on the right that stops on the
 * person to reach. Then `onDone` lets the two portraits glide into the timeline.
 */
export function DrawScreen({
  start,
  target,
  faces,
  onDone,
}: {
  start: Person
  target: Person | null
  faces: Person[]
  onDone: () => void
}) {
  const [step, setStep] = useState(0)
  const instant = reducedMotion()
  const landing = target !== null && (instant || step >= MIN_SPIN_STEPS)
  const [landed, setLanded] = useState(0)
  const stopped = target !== null && (instant || landed >= LANDING_STEPS_MS.length)
  const shown = stopped ? target : faces[step % Math.max(faces.length, 1)]

  useEffect(() => {
    for (const face of faces) {
      if (face.profilePath) new Image().src = imageUrl(face.profilePath, 'w185')
    }
  }, [faces])

  useEffect(() => {
    if (stopped) {
      const timer = setTimeout(onDone, instant ? 0 : SHOW_TARGET_MS)
      return () => clearTimeout(timer)
    }
    const delay = landing ? (LANDING_STEPS_MS[landed] ?? 0) : SPIN_STEP_MS
    const timer = setTimeout(() => {
      setStep((n) => n + 1)
      if (landing) setLanded((n) => n + 1)
    }, delay)
    return () => clearTimeout(timer)
  }, [step, landing, landed, stopped, instant, onDone])

  return (
    <Main wide>
      <div className="flex flex-col gap-2">
        <p className="m-0 text-sm font-semibold tracking-[0.12em] text-start uppercase">
          Tirage au sort
        </p>
        <h1 className="m-0 font-display text-4xl leading-[1.05] font-bold sm:text-[44px]">
          {stopped ? 'Ta cible est trouvée' : 'Qui vas-tu rejoindre\u00a0?'}
        </h1>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-4 py-6 md:flex-row md:justify-between md:gap-6">
        <figure className="m-0 flex flex-col items-center gap-3">
          <Avatar person={start} size={SIZE} tone="start" morphName="start-person" />
          <figcaption className="text-center">
            <span className="block text-xs font-semibold tracking-widest text-start uppercase">
              Départ
            </span>
            <span className="font-display text-2xl font-bold">{start.name}</span>
          </figcaption>
        </figure>
        <span
          aria-hidden="true"
          className="h-8 border-l-[3px] border-dashed border-line-strong md:h-0 md:flex-1 md:border-t-[3px] md:border-l-0"
        />
        <figure
          className="m-0 flex w-full max-w-[260px] flex-col items-center gap-3 md:w-[260px]"
          aria-live="polite"
        >
          {shown && (
            <Avatar
              key={stopped ? 'target' : 'reel'}
              person={shown}
              size={SIZE}
              tone={stopped ? 'goal' : 'pending'}
              morphName={stopped ? 'goal-person' : undefined}
            />
          )}
          <figcaption className="text-center">
            <span
              className={`block text-xs font-semibold tracking-widest uppercase ${stopped ? 'text-goal' : 'text-muted'}`}
            >
              {stopped ? 'À rejoindre' : 'Tirage...'}
            </span>
            <span
              className={`block truncate font-display text-2xl font-bold ${stopped ? '' : 'text-muted'}`}
            >
              {shown?.name}
            </span>
          </figcaption>
        </figure>
      </div>
    </Main>
  )
}
