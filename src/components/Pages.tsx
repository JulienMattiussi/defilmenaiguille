import type { ReactNode } from 'react'
import { Points } from '@/components/Points.tsx'
import { BIN_POINTS, FILM_POINTS, HELP_POINTS, REPEAT_POINTS } from '@/lib/score.ts'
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
        <li>
          Choisis ton niveau : en facile et en moyen, tous les acteurs ont tourné au moins 50 films,
          et en facile la personne à rejoindre vient du même cinéma que ton départ (Hollywood et les
          pays anglophones, la France, l'Italie...) ; en difficile, moins de 50 films.
        </li>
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
      <h2 className="m-0 font-display text-2xl font-bold">Score</h2>
      <p className="m-0">
        Le plus petit score gagne. Chaque film de la frise vaut <Points value={FILM_POINTS.easy} />{' '}
        en facile, <Points value={FILM_POINTS.medium} /> en moyen et{' '}
        <Points value={FILM_POINTS.hard} /> en difficile, un doublon coûte{' '}
        <Points value={REPEAT_POINTS} /> de plus, et chaque film refusé, qui part à la corbeille,
        coûte <Points value={BIN_POINTS} />. Coincé ? Pour <Points value={HELP_POINTS.cast} />, le
        jeu te montre la distribution du dernier film ; pour <Points value={HELP_POINTS.films} />,
        il ne te propose plus que les films valides pour le maillon en cours. Ces deux aides se
        paient à chaque maillon. Enfin, pour <Points value={HELP_POINTS.target} />, une seule fois
        par partie, il te montre les films de la personne à rejoindre.
      </p>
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
