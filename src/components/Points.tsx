import { useId } from 'react'
import { plural } from '@/lib/format.ts'

/** Holes of the reel, around its hub */
const HOLES = [0, 72, 144, 216, 288].map((angle) => {
  const rad = ((angle - 90) * Math.PI) / 180
  return { cx: 12 + 6 * Math.cos(rad), cy: 12 + 6 * Math.sin(rad) }
})

/** The game's point: a film reel, cut out so the background shows through */
function PointIcon({ className }: { className: string }) {
  const mask = useId()
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`inline-block h-[0.9em] w-[0.9em] shrink-0 self-center ${className}`}
    >
      <mask id={mask}>
        <circle cx="12" cy="12" r="11" fill="white" />
        {HOLES.map((hole) => (
          <circle key={hole.cx} {...hole} r="2.7" fill="black" />
        ))}
        <circle cx="12" cy="12" r="1.4" fill="black" />
      </mask>
      <circle cx="12" cy="12" r="11" fill="currentColor" mask={`url(#${mask})`} />
    </svg>
  )
}

/** A number of points, always with the reel; screen readers hear "points" */
export function Points({
  value,
  sign = '',
  iconClass = 'text-start',
}: {
  value: number
  sign?: string
  /** The reel's color, for a background where amber does not show */
  iconClass?: string
}) {
  return (
    <span className="inline-flex items-baseline gap-[0.2em] whitespace-nowrap">
      {sign}
      {value}
      <PointIcon className={iconClass} />
      <span className="sr-only"> {plural(value, 'point')}</span>
    </span>
  )
}
