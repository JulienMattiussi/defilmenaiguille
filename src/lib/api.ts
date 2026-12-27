import type { Actor, Film, FilmCast, PersonFilms } from '@/lib/types.ts'

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`${url}: ${response.status}`)
  return (await response.json()) as T
}

export function searchFilms(query: string, signal?: AbortSignal): Promise<Film[]> {
  return getJson(`/api/tmdb?search=${encodeURIComponent(query)}`, signal)
}

export function getFilmCast(id: number): Promise<FilmCast> {
  return getJson(`/api/tmdb?movie=${id}`)
}

const personFilms = new Map<number, Promise<PersonFilms>>()

/** Cached: the start card's filmography is asked again when the target is drawn */
export function getPersonFilms(id: number): Promise<PersonFilms> {
  const cached = personFilms.get(id)
  if (cached) return cached
  const request = getJson<PersonFilms>(`/api/tmdb?person=${id}`)
  request.catch(() => personFilms.delete(id))
  personFilms.set(id, request)
  return request
}

interface PoolFile {
  actors: (Omit<Actor, 'id'> & { tmdbId: number })[]
}

export async function loadPool(): Promise<Actor[]> {
  const pool = await getJson<PoolFile>('/pool.json')
  return pool.actors.map(({ tmdbId, ...actor }) => ({ id: tmdbId, ...actor }))
}

const IMAGE_CDN = 'https://image.tmdb.org/t/p'

export function filmUrl(id: number): string {
  return `https://www.themoviedb.org/movie/${id}`
}

export function personUrl(id: number): string {
  return `https://www.themoviedb.org/person/${id}`
}

export function imageUrl(path: string, width: 'w185' | 'w342'): string {
  return `${IMAGE_CDN}/${width}${path}`
}
