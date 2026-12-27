import type { ReactNode } from 'react'
import { ExampleChain } from '@/components/ExampleChain.tsx'
import { LEVEL_TONES } from '@/components/levels.ts'
import { Page } from '@/components/Pages.tsx'
import { Points } from '@/components/Points.tsx'
import { MODE_LABELS, MODES, type Mode } from '@/lib/game.ts'
import { BIN_POINTS, FILM_POINTS, HELP_POINTS, REPEAT_POINTS } from '@/lib/score.ts'

const STEPS = [
  {
    title: 'Choisis ton départ',
    text: 'Un acteur ou une actrice parmi trois, au niveau de ton choix.',
  },
  { title: 'Propose un film', text: 'Un film où joue ton point de départ.' },
  {
    title: 'Recommence',
    text: "Un autre film qui partage quelqu'un avec le précédent, et ainsi de suite.",
  },
  { title: "Atteins l'arrivée", text: "Gagné dès qu'un film contient la personne tirée au sort." },
]

const LEVELS: Record<Mode, string[]> = {
  easy: [
    'Des acteurs qui ont tourné au moins 50 films',
    'Arrivée de la même nationalité que le départ (les pays anglophones comptent pour un seul : Hollywood avec Hollywood)',
  ],
  medium: [
    'Des acteurs qui ont tourné au moins 50 films',
    "Arrivée de n'importe quelle nationalité",
  ],
  hard: ['Des acteurs qui ont tourné moins de 50 films', "Arrivée de n'importe quelle nationalité"],
}

export function RulesPage() {
  return (
    <Page title="Règles" wide>
      <div className="flex flex-col gap-4">
        <p className="m-0 text-xl">Relie deux acteurs par une chaîne de films.</p>
        <ExampleChain short animated={false} />
      </div>

      <Section title="Une partie">
        <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-3 p-0">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex flex-col gap-1.5 rounded-xl bg-surface p-4">
              <span className="font-display text-3xl leading-none font-bold text-faint">
                {index + 1}
              </span>
              <strong>{step.title}</strong>
              <span className="text-[15px] leading-snug text-muted">{step.text}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Trois niveaux">
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-3 p-0">
          {MODES.map((mode) => (
            <li
              key={mode}
              className={`flex flex-col gap-2 rounded-xl border-t-4 bg-surface p-4 ${LEVEL_TONES[mode].border}`}
            >
              <strong className={`font-display text-2xl ${LEVEL_TONES[mode].text}`}>
                {MODE_LABELS[mode]}
              </strong>
              {LEVELS[mode].map((fact) => (
                <span key={fact} className="text-[15px] text-muted">
                  {fact}
                </span>
              ))}
              <span className="mt-1 text-[15px]">
                <Points value={FILM_POINTS[mode]} /> par film
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Le plus petit score gagne">
        <Costs>
          <Cost label="Chaque film de la frise" note="selon le niveau">
            <Points value={FILM_POINTS.hard} /> à <Points value={FILM_POINTS.easy} />
          </Cost>
          <Cost label="Un film rejoué (doublon)">
            <Points value={REPEAT_POINTS} sign="+" />
          </Cost>
          <Cost label="Un film refusé, à la corbeille">
            <Points value={BIN_POINTS} />
          </Cost>
        </Costs>
      </Section>

      <Section title="Les coups de pouce coûtent des points">
        <Costs>
          <Cost label="Voir la distribution du dernier film" note="à chaque film">
            <Points value={HELP_POINTS.cast} />
          </Cost>
          <Cost label="Ne proposer que les films valides" note="à chaque film">
            <Points value={HELP_POINTS.films} />
          </Cost>
          <Cost label="Voir les films de la personne à rejoindre" note="toute la partie">
            <Points value={HELP_POINTS.target} />
          </Cost>
        </Costs>
      </Section>

      <Section title="Bon à savoir">
        <ul className="m-0 flex flex-col gap-2 pl-5 text-muted">
          <li>Tous les films comptent, même les plus confidentiels.</li>
          <li>Pas de retour en arrière : pour repartir d'un film, rejoue-le (doublon).</li>
        </ul>
      </Section>
    </Page>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="m-0 font-display text-2xl font-bold">{title}</h2>
      {children}
    </section>
  )
}

function Costs({ children }: { children: ReactNode }) {
  return (
    <ul className="m-0 flex list-none flex-col divide-y divide-line rounded-xl bg-surface px-5 py-1">
      {children}
    </ul>
  )
}

function Cost({ label, note, children }: { label: string; note?: string; children: ReactNode }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
      <span>
        {label}
        {note && (
          <span className="ml-2 rounded-full bg-line px-2 py-0.5 text-xs text-muted">{note}</span>
        )}
      </span>
      <span className="font-display text-xl font-bold">{children}</span>
    </li>
  )
}
