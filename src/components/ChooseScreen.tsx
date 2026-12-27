import { Avatar } from '@/components/Avatar.tsx'
import { Main, Pill } from '@/components/Layout.tsx'
import { personUrl } from '@/lib/api.ts'
import { ageFact, plural } from '@/lib/format.ts'
import { flagUrl } from '@/lib/flags.ts'
import { ExternalLink } from '@/components/ExternalLink.tsx'
import type { Actor } from '@/lib/types.ts'

export function ChooseScreen({
  proposals,
  onChangeMode,
  onChoose,
  onReroll,
}: {
  proposals: Actor[]
  onChangeMode: () => void
  onChoose: (actor: Actor) => void
  onReroll: () => void
}) {
  return (
    <Main>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex max-w-[720px] flex-col gap-2">
          <p className="m-0 text-sm font-semibold tracking-[0.12em] text-start uppercase">
            Nouvelle partie
          </p>
          <h1 className="m-0 font-display text-4xl leading-[1.05] font-bold sm:text-[44px]">
            Avec qui commences-tu&nbsp;?
          </h1>
          <p className="m-0 text-[17px] leading-normal text-muted">
            Choisis ton point de départ, le jeu te donne quelqu'un à rejoindre.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Pill onClick={onChangeMode}>Changer de niveau</Pill>
          <Pill onClick={onReroll} className="shrink-0">
            <svg
              key={proposals[0]?.id}
              className="animate-spin-once"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M4 4v6h6M20 20v-6h-6" />
              <path d="M20 10a8 8 0 0 0-14.5-4.5L4 10M4 14a8 8 0 0 0 14.5 4.5L20 14" />
            </svg>
            Trois autres
          </Pill>
        </div>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-6">
        {proposals.map((actor, index) => (
          <Card key={actor.id} actor={actor} index={index} onChoose={() => onChoose(actor)} />
        ))}
      </div>
    </Main>
  )
}

const DEAL_DELAY_MS = 90

function Card({ actor, index, onChoose }: { actor: Actor; index: number; onChoose: () => void }) {
  const age = ageFact(actor, new Date())
  return (
    <article
      style={{ animationDelay: `${index * DEAL_DELAY_MS}ms` }}
      className="animate-deal relative flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6 has-[button:hover]:border-start has-[button:focus-visible]:border-start"
    >
      <Avatar person={actor} size={160} />
      <div className="flex flex-col gap-2">
        <ExternalLink
          href={personUrl(actor.id)}
          className="relative z-10 self-start font-display text-[26px] leading-tight font-bold text-text no-underline hover:text-start"
        >
          {actor.name}
        </ExternalLink>
        {actor.countries && actor.countries.length > 0 && (
          <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-[15px] text-muted">
            {actor.countries.map((country) => (
              <li key={country.name} className="flex items-center gap-2">
                <Flag code={country.code} />
                {country.name}
              </li>
            ))}
          </ul>
        )}
      </div>
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0">
        {age && <Fact {...age} />}
        {actor.films ? (
          <Fact value={String(actor.films)} unit={plural(actor.films, 'film')} />
        ) : null}
      </ul>
      {/* The button covers the whole card; only the TMDB link sits above it */}
      <button
        type="button"
        onClick={onChoose}
        className="mt-auto flex cursor-pointer flex-col items-center justify-center rounded-2xl border-0 bg-start px-5 py-2.5 text-base leading-snug font-semibold text-ink outline-none after:absolute after:inset-0 after:rounded-2xl hover:bg-[#ffd27a] focus-visible:bg-[#ffd27a]"
      >
        <span className="text-sm font-medium">Jouer avec</span>
        <span>{actor.name}</span>
      </button>
    </article>
  )
}

function Flag({ code }: { code: string | null }) {
  const url = code ? flagUrl(code) : undefined
  if (!url) return null
  return <img src={url} alt="" className="h-[15px] w-5 rounded-[3px] object-cover" />
}

function Fact({ value, unit, note }: { value: string; unit: string; note?: string }) {
  return (
    <li className="flex flex-col gap-1 rounded-xl bg-line/60 px-4 py-3">
      <span className="flex items-baseline gap-1.5">
        <span className="font-display text-[28px] leading-none font-bold">{value}</span>
        <span className="text-sm text-muted">{unit}</span>
      </span>
      {note && <span className="text-[13px] leading-snug text-muted">{note}</span>}
    </li>
  )
}
