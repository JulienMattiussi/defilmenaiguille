import type { ReactNode } from 'react'
import { Layout, Main, Nav } from '@/components/Layout.tsx'

export function Page({
  title,
  wide = false,
  children,
}: {
  title: string
  /** Room for cards side by side */
  wide?: boolean
  children: ReactNode
}) {
  return (
    <Layout aside={<Nav />}>
      <Main>
        <div
          className={`flex flex-col gap-5 text-[17px] leading-relaxed ${wide ? 'max-w-[920px] gap-9' : 'max-w-[680px]'}`}
        >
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
      <h2 className="m-0 font-display text-2xl font-bold">Sources des données</h2>
      <ul className="m-0 flex flex-col gap-3 pl-5">
        <li>
          <a href="https://www.wikidata.org/">Wikidata</a> fournit la liste des acteurs et actrices
          candidats et leur nationalité (données sous licence CC0).
        </li>
        <li>
          Les statistiques de consultation de{' '}
          <a href="https://fr.wikipedia.org/">Wikipédia en français</a> (API Wikimedia) classent ces
          candidats : le jeu propose les plus consultés des douze derniers mois.
        </li>
        <li>
          <a href="https://www.themoviedb.org/">TMDB</a> fournit les films, les distributions, les
          filmographies, les dates de naissance et les images.
        </li>
      </ul>
      <div className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-6">
        <a href="https://www.themoviedb.org/" aria-label="The Movie Database (TMDB)">
          <img src="/tmdb-logo.svg" alt="The Movie Database (TMDB)" className="h-6" />
        </a>
        <p className="m-0 text-muted">
          This website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise
          approved by TMDB.
        </p>
      </div>
    </Page>
  )
}
