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

/** A person with their filmography, best known films first */
export interface PersonFilms extends Person {
  films: Film[]
}

export interface FilmCast {
  film: Film
  cast: Person[]
}
