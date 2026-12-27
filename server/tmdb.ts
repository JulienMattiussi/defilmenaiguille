import type { Film, FilmCast, Person, PersonFilms } from '../src/lib/types.ts'

/** The only code that knows TMDB: requests and the mapping of its answers onto the game's shapes. */

export type TmdbRequest =
  { kind: 'search'; query: string } | { kind: 'movie'; id: number } | { kind: 'person'; id: number }

const MAX_QUERY = 100
const MAX_RESULTS = 8

export function parseRequest(params: URLSearchParams): TmdbRequest | null {
  const query = params.get('search')?.trim()
  if (query) return query.length <= MAX_QUERY ? { kind: 'search', query } : null
  for (const kind of ['movie', 'person'] as const) {
    const raw = params.get(kind)
    if (raw !== null) return /^\d{1,9}$/.test(raw) ? { kind, id: Number(raw) } : null
  }
  return null
}

export function tmdbPath(request: TmdbRequest): string {
  switch (request.kind) {
    case 'search':
      return `/search/movie?query=${encodeURIComponent(request.query)}&include_adult=false&language=fr-FR`
    case 'movie':
      return `/movie/${request.id}?append_to_response=credits&language=fr-FR`
    case 'person':
      return `/person/${request.id}?append_to_response=movie_credits&language=fr-FR`
  }
}

interface RawFilm {
  id: number
  title?: string
  release_date?: string
  poster_path?: string | null
  vote_count?: number
}

interface RawPerson {
  id: number
  name: string
  profile_path?: string | null
}

function toFilm(raw: RawFilm): Film {
  return {
    id: raw.id,
    title: raw.title ?? '',
    year: raw.release_date?.slice(0, 4) || null,
    posterPath: raw.poster_path ?? null,
  }
}

function toPerson(raw: RawPerson): Person {
  return { id: raw.id, name: raw.name, profilePath: raw.profile_path ?? null }
}

export function toSearch(raw: { results?: RawFilm[] }): Film[] {
  return (raw.results ?? []).slice(0, MAX_RESULTS).map(toFilm)
}

export function toFilmCast(raw: RawFilm & { credits?: { cast?: RawPerson[] } }): FilmCast {
  return { film: toFilm(raw), cast: unique(raw.credits?.cast ?? []).map(toPerson) }
}

export function toPersonFilms(
  raw: RawPerson & { movie_credits?: { cast?: RawFilm[] } },
): PersonFilms {
  const films = unique(raw.movie_credits?.cast ?? []).sort(
    (a, b) => (b.vote_count ?? 0) - (a.vote_count ?? 0),
  )
  return { ...toPerson(raw), films: films.map(toFilm) }
}

/** TMDB lists a person once per role: keep the first */
function unique<T extends { id: number }>(items: T[]): T[] {
  const seen = new Set<number>()
  return items.filter((item) => !seen.has(item.id) && seen.add(item.id))
}

export function shape(request: TmdbRequest, raw: unknown): Film[] | FilmCast | PersonFilms {
  switch (request.kind) {
    case 'search':
      return toSearch(raw as { results?: RawFilm[] })
    case 'movie':
      return toFilmCast(raw as RawFilm)
    case 'person':
      return toPersonFilms(raw as RawPerson)
  }
}
