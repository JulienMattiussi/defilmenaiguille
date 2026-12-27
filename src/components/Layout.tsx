import type { ReactNode } from 'react'

export function Layout({ aside, children }: { aside?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-6 sm:px-10">
        <a href="#" className="flex items-center gap-3 text-text no-underline hover:text-text">
          <img src="/logo.svg" width="36" height="36" alt="" />
          <span className="font-display text-xl font-bold">De film en aiguille</span>
        </a>
        {aside}
      </header>
      {children}
      <footer className="flex flex-wrap justify-between gap-2 border-t border-line px-6 py-5 text-[13px] text-muted sm:px-10">
        <span>Jeu libre et gratuit, sans publicité ni inscription.</span>
        <a href="#a-propos" className="text-muted">
          Données films : TMDB
        </a>
      </footer>
    </div>
  )
}

export function Nav() {
  return (
    <nav className="flex gap-6 text-[15px]">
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
      className={`mx-auto box-border flex w-full flex-1 flex-col gap-9 px-6 py-10 sm:px-10 ${wide ? 'max-w-[1200px]' : 'max-w-[1080px]'}`}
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
