/** Shapes the game sees. The server maps TMDB onto them, so the data source can change. */

export interface Person {
  id: number
  name: string
  profilePath: string | null
}

export interface Film {
  id: number
  title: string
  year: string | null
  posterPath: string | null
}

/** A country of citizenship; historical states have no ISO code, hence no flag */
interface Country {
  name: string
  code: string | null
}

/** A person of the pool, with what the start cards show (absent when unknown) */
export interface Actor extends Person {
  /** TMDB codes: 1 female, 2 male, 3 non-binary, 0 unknown */
  gender?: number
  birthday?: string | null
  deathday?: string | null
  countries?: Country[]
  films?: number
}

/** A person with their filmography, best known films first */
export interface PersonFilms extends Person {
  films: Film[]
}

export interface FilmCast {
  film: Film
  cast: Person[]
}
