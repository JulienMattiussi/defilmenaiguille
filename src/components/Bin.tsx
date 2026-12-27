import { Cross, Poster } from '@/components/Poster.tsx'
import type { Film } from '@/lib/types.ts'

/** Refused films, kept in sight so the player does not try them again */
export function Bin({ films }: { films: Film[] }) {
  if (films.length === 0) return null
  return (
    <section aria-label="Corbeille" className="flex flex-col gap-3">
      <h2 className="m-0 flex items-center gap-2 text-[13px] font-semibold tracking-widest text-muted uppercase">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
        </svg>
        Corbeille · {films.length}
      </h2>
      <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
        {films.map((film, index) => (
          <li key={index} className="animate-deal w-[72px]">
            <Poster
              film={film}
              link
              titleClass="text-[11px]"
              className="h-[104px] border-line-strong p-1.5 opacity-70 grayscale"
            >
              <Cross />
            </Poster>
          </li>
        ))}
      </ul>
    </section>
  )
}
