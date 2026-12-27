import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fetchText, HttpError } from './http.ts'
import type { TmdbCastCredit, TmdbPerson } from './rules.ts'

const API = 'https://api.themoviedb.org/3'

/**
 * Fetches a person with their film credits, or null when TMDB no longer knows the id
 * (Wikidata sometimes points to a merged or deleted person). Answers are cached in
 * `cacheDir` so that an interrupted run resumes; the caller picks a cache per month.
 */
export async function fetchPerson(
  id: number,
  token: string,
  cacheDir: URL,
): Promise<TmdbPerson | null> {
  const cacheFile = new URL(`${id}.json`, cacheDir)
  const cached = await readFile(cacheFile, 'utf8').catch(() => null)
  if (cached) return JSON.parse(cached)
  let body: string
  try {
    body = await fetchText(`${API}/person/${id}?language=fr-FR&append_to_response=movie_credits`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    })
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) return null
    throw error
  }
  const json = JSON.parse(body)
  const person: TmdbPerson = {
    name: json.name,
    adult: json.adult === true,
    known_for_department: json.known_for_department ?? null,
    profile_path: json.profile_path ?? null,
    gender: json.gender ?? 0,
    birthday: json.birthday || null,
    deathday: json.deathday || null,
    movie_credits: {
      cast: (json.movie_credits?.cast ?? []).map((c: TmdbCastCredit) => ({
        id: c.id,
        character: c.character,
        genre_ids: c.genre_ids,
        video: c.video,
        release_date: c.release_date,
      })),
    },
  }
  await mkdir(cacheDir, { recursive: true })
  await writeFile(cacheFile, JSON.stringify(person))
  return person
}
