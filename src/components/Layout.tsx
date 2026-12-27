import { LEVEL_TONES } from '@/components/levels.ts'
import { MODE_LABELS, type Mode } from '@/lib/game.ts'
import { useContext, type ReactNode } from 'react'
import { ExternalLink } from '@/components/ExternalLink.tsx'
import { HomeContext } from '@/components/homeContext.ts'

export function Layout({
  aside,
  mode,
  children,
}: {
  aside?: ReactNode
  /** The level of the game under way, shown next to the title from start to end */
  mode?: Mode
  children: ReactNode
}) {
  const goHome = useContext(HomeContext)
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-4 sm:gap-4 sm:px-10">
        <a
          href="#"
          onClick={(event) => {
            event.preventDefault()
            goHome()
          }}
          className="flex items-center gap-2 text-text no-underline hover:text-text sm:gap-3"
        >
          <img src="/logo.svg" width="36" height="36" alt="" />
          {/* On a phone, the level badge and the game stats need the room: the logo stands alone */}
          <span
            className={`font-display font-bold sm:text-xl ${mode ? 'max-sm:sr-only' : 'text-base'}`}
          >
            De film en aiguille
          </span>
        </a>
        {mode && (
          <span
            className={`mr-auto rounded-full border-2 px-3 py-0.5 text-[13px] font-semibold tracking-wider uppercase ${LEVEL_TONES[mode].border} ${LEVEL_TONES[mode].text}`}
          >
            <span className="sr-only">Niveau </span>
            {MODE_LABELS[mode]}
          </span>
        )}
        {aside}
      </header>
      {children}
      <footer className="grid gap-2 border-t border-line px-6 py-5 text-center text-[13px] text-muted sm:grid-cols-3 sm:px-10">
        <ExternalLink
          href="https://github.com/JulienMattiussi/defilmenaiguille"
          className="text-muted no-underline sm:col-start-2"
        >
          Made with{' '}
          <span role="img" aria-label="amour">
            ❤️
          </span>{' '}
          by YavaDeus
        </ExternalLink>
        <a href="#a-propos" className="text-muted sm:text-right">
          Données : TMDB, Wikidata et Wikipédia
        </a>
      </footer>
    </div>
  )
}

export function Nav() {
  return (
    <nav className="flex gap-3 text-sm sm:gap-6 sm:text-[15px]">
      <a href="#regles" className="no-underline">
        Règles
      </a>
      <a href="#a-propos" className="no-underline">
        À propos
      </a>
    </nav>
  )
}

export function Main({ wide, children }: { wide?: boolean; children: ReactNode }) {
  return (
    <main
      className={`mx-auto box-border flex w-full flex-1 flex-col gap-7 px-6 py-6 sm:px-10 ${wide ? 'max-w-[1200px]' : 'max-w-[1080px]'}`}
    >
      {children}
    </main>
  )
}

export function Pill({
  onClick,
  className = '',
  children,
}: {
  onClick: () => void
  className?: string
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border border-line-strong bg-transparent px-5 text-[15px] text-text hover:border-muted ${className}`}
    >
      {children}
    </button>
  )
}
