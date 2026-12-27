import { Cross, Poster } from '@/components/Poster.tsx'
import type { Film } from '@/lib/types.ts'

/** Refused films, kept in sight so the player does not try them again */
export function Bin({ films }: { films: Film[] }) {
  if (films.length === 0) return null
  return (
    <section aria-label="Corbeille" className="flex flex-col gap-3">
      <h2 className="m-0 flex items-center gap-2 text-[13px] font-semibold tracking-widest text-muted uppercase">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          aria-hidden="true"
        >
          {/* A crossed-out film strip: refused films, not deleted files */}
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4" />
          <path d="M2 22L22 2" className="stroke-error" strokeWidth="2.5" />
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
