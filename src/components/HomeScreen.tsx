import { Main } from '@/components/Layout.tsx'

/** A real chain, drawn link by link to show the idea before any rule is read */
const EXAMPLE: { kind: 'person' | 'film'; label: string; tone?: string }[] = [
  { kind: 'person', label: 'Omar Sy', tone: 'border-start text-start' },
  { kind: 'film', label: 'Intouchables' },
  { kind: 'person', label: 'François Cluzet' },
  { kind: 'film', label: 'Les Petits Mouchoirs' },
  { kind: 'person', label: 'Jean Dujardin' },
  { kind: 'film', label: 'The Artist' },
  { kind: 'person', label: 'Bérénice Bejo', tone: 'border-goal text-goal' },
]

const STEPS = [
  { title: 'Choisis', text: 'ton niveau et ton acteur ou ton actrice de départ.' },
  {
    title: 'Enchaîne',
    text: "des films : chacun doit partager quelqu'un avec le précédent.",
  },
  { title: 'Rejoins', text: 'la personne tirée au sort, avec le plus petit score.' },
]

const LINK_DELAY_MS = 180

export function HomeScreen({ onPlay }: { onPlay: () => void }) {
  return (
    <Main>
      <div className="flex flex-col items-center gap-6 pt-4 text-center">
        <img src="/logo.svg" alt="" width="112" height="112" className="animate-deal" />
        <h1 className="m-0 font-display text-5xl leading-none font-bold sm:text-[64px]">
          De film en aiguille
        </h1>
        <div className="flex flex-col items-center gap-3">
          <p className="m-0 text-lg text-muted">Relie deux acteurs par une chaîne de films.</p>
          {/* From amber to teal, like a game from its start to its goal */}
          <p className="m-0 bg-linear-to-r from-start to-goal bg-clip-text font-serif text-[34px] leading-tight text-transparent italic">
            Le monde du cinéma est plus petit qu'on ne croit.
          </p>
        </div>
      </div>

      <ol
        aria-label="Exemple de partie"
        className="m-0 flex list-none flex-wrap items-center justify-center gap-x-1.5 gap-y-3 p-0"
      >
        {EXAMPLE.map((link, index) => (
          <li
            key={link.label}
            style={{ animationDelay: `${300 + index * LINK_DELAY_MS}ms` }}
            className="animate-deal flex items-center gap-1.5"
          >
            {index > 0 && <span aria-hidden="true" className="h-[3px] w-3 bg-line-strong" />}
            {link.kind === 'person' ? (
              <span
                className={`rounded-full border-2 px-3 py-1 text-sm font-semibold whitespace-nowrap ${link.tone ?? 'border-line-strong text-text'}`}
              >
                {link.label}
              </span>
            ) : (
              <span className="rounded-md bg-card px-2.5 py-1 font-display text-sm font-bold whitespace-nowrap text-muted">
                {link.label}
              </span>
            )}
          </li>
        ))}
      </ol>

      <button
        type="button"
        onClick={onPlay}
        style={{ animationDelay: `${300 + EXAMPLE.length * LINK_DELAY_MS}ms` }}
        className="animate-deal mx-auto flex min-h-16 cursor-pointer items-center gap-3 rounded-full border-0 bg-start px-12 font-display text-2xl font-bold text-ink shadow-[0_8px_32px_-8px_var(--color-start)] hover:bg-[#ffd27a]"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" />
        </svg>
        Jouer
      </button>

      <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4 p-0">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex gap-3 rounded-xl border border-line bg-surface p-5">
            <span className="font-display text-3xl leading-none font-bold text-faint">
              {index + 1}
            </span>
            <p className="m-0 leading-snug text-muted">
              <strong className="text-text">{step.title}</strong> {step.text}
            </p>
          </li>
        ))}
      </ol>
    </Main>
  )
}
