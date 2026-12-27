import { imageUrl } from '@/lib/api.ts'
import { initials } from '@/lib/format.ts'
import type { Person } from '@/lib/types.ts'

const TONES = {
  start: 'border-start text-start',
  goal: 'border-goal text-goal',
  pending: 'border-dashed border-goal text-goal',
  none: 'border-transparent text-start',
}

/** Photo from the TMDB CDN, initials when TMDB has none */
export function Avatar({
  person,
  size,
  tone = 'none',
  morphName,
}: {
  person: Person
  size: number
  tone?: keyof typeof TONES
  /** view-transition-name, to glide between screens (see motion.ts) */
  morphName?: string
}) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full border-[3px] bg-line font-display font-bold ${TONES[tone]}`}
      style={{ width: size, height: size, fontSize: size / 3, viewTransitionName: morphName }}
    >
      {person.profilePath ? (
        <img
          src={imageUrl(person.profilePath, 'w185')}
          alt=""
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        initials(person.name)
      )}
    </div>
  )
}
