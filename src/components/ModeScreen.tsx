import { Main } from '@/components/Layout.tsx'
import { LEVEL_TONES } from '@/components/levels.ts'
import { MODE_LABELS, MODES, type Mode } from '@/lib/game.ts'

const TEXTS: Record<Mode, string> = {
  easy: "Des acteurs et actrices de 50 films et plus, et quelqu'un à rejoindre du même cinéma : Hollywood avec Hollywood, Paris avec Paris.",
  medium:
    "Des acteurs et actrices de 50 films et plus, de tous les cinémas : il faudra parfois traverser l'Atlantique.",
  hard: 'Des acteurs et actrices de moins de 50 films : peu de partenaires, il faudra ruser.',
}

/** First step of a game: the level decides who can be drawn, at the start and at the end */
export function ModeScreen({
  counts,
  onMode,
}: {
  counts: Record<Mode, number>
  onMode: (mode: Mode) => void
}) {
  return (
    <Main>
      <div className="flex max-w-[720px] flex-col gap-2">
        <p className="m-0 text-sm font-semibold tracking-[0.12em] text-start uppercase">
          Nouvelle partie
        </p>
        <h1 className="m-0 font-display text-4xl leading-[1.05] font-bold sm:text-[44px]">
          Quel niveau&nbsp;?
        </h1>
        <p className="m-0 text-[17px] leading-normal text-muted">
          Le niveau décide de qui tu pars et qui tu dois rejoindre.
        </p>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-6">
        {MODES.map((mode, index) => (
          <button
            key={mode}
            type="button"
            onClick={() => onMode(mode)}
            style={{ animationDelay: `${index * 90}ms` }}
            className="animate-deal flex cursor-pointer flex-col gap-4 rounded-2xl border border-line bg-surface p-8 text-left text-text hover:border-start focus-visible:border-start"
          >
            <span
              className={`font-display text-[40px] leading-none font-bold ${LEVEL_TONES[mode].text}`}
            >
              {MODE_LABELS[mode]}
            </span>
            <span className="text-[17px] leading-normal text-muted">{TEXTS[mode]}</span>
            <span className="mt-auto text-sm text-faint">
              {counts[mode].toLocaleString('fr-FR')} acteurs et actrices possibles
            </span>
          </button>
        ))}
      </div>
    </Main>
  )
}
