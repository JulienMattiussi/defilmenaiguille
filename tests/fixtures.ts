import type { Film, FilmCast, Person, PersonFilms } from '@/lib/types.ts'

export function person(id: number, name = `Person ${id}`): Person {
  return { id, name, profilePath: null }
}

export function film(id: number, title = `Film ${id}`, year: string | null = '2011'): Film {
  return { id, title, year, posterPath: null }
}

export function filmCast(id: number, castIds: number[], title?: string): FilmCast {
  return { film: film(id, title), cast: castIds.map((castId) => person(castId)) }
}

export function personFilms(id: number, filmIds: number[]): PersonFilms {
  return { ...person(id), films: filmIds.map((filmId) => film(filmId)) }
}
