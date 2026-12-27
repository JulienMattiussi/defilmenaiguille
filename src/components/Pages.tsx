import type { ReactNode } from 'react'
import { Layout, Main, Nav } from '@/components/Layout.tsx'

function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Layout aside={<Nav />}>
      <Main>
        <div className="flex max-w-[680px] flex-col gap-5 text-[17px] leading-relaxed">
          <h1 className="m-0 font-display text-4xl font-bold">{title}</h1>
          {children}
          <a href="#" className="font-semibold">
            ← Retour au jeu
          </a>
        </div>
      </Main>
    </Layout>
  )
}

export function RulesPage() {
  return (
    <Page title="Règles">
      <ol className="m-0 flex flex-col gap-3 pl-5">
        <li>Choisis ton acteur ou ton actrice de départ parmi les trois proposés.</li>
        <li>
          Le jeu tire au sort quelqu'un à rejoindre, qui n'a jamais tourné dans le même film que ton
          point de départ.
        </li>
        <li>Propose un premier film où joue ton acteur ou ton actrice de départ.</li>
        <li>
          Chaque film suivant doit avoir au moins un acteur ou une actrice en commun avec le film
          précédent.
        </li>
        <li>Tu as gagné dès qu'un film contient la personne à rejoindre.</li>
      </ol>
      <p className="m-0 text-muted">
        Tous les films sont acceptés, même les plus confidentiels, du moment qu'ils respectent la
        règle. On ne revient pas en arrière : pour repartir d'un film déjà joué, propose-le à
        nouveau, il compte comme un doublon.
      </p>
    </Page>
  )
}

export function AboutPage() {
  return (
    <Page title="À propos">
      <p className="m-0">
        De film en aiguille est un jeu libre et gratuit, sans publicité ni inscription. Son code est
        ouvert :{' '}
        <a href="https://github.com/JulienMattiussi/defilmenaiguille">
          github.com/JulienMattiussi/defilmenaiguille
        </a>
        .
      </p>
      <p className="m-0">
        Les acteurs proposés sont choisis parmi les plus consultés sur Wikipédia en français ces
        douze derniers mois.
      </p>
      <div className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-6">
        <a href="https://www.themoviedb.org/" aria-label="The Movie Database (TMDB)">
          <img src="/tmdb-logo.svg" alt="The Movie Database (TMDB)" className="h-6" />
        </a>
        <p className="m-0 text-muted">
          Les films, les distributions et les images viennent de TMDB.
          <br />
          This website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise
          approved by TMDB.
        </p>
      </div>
    </Page>
  )
}
