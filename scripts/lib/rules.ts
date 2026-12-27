/** Pure rules of the pool builder: no network, no file system. */

export type Bindings = Record<string, { value: string } | undefined>[]

export type Candidate = {
  qid: string
  /** Title of the fr.wikipedia article, used to fetch its pageviews. */
  title: string
  tmdbId: number
  sitelinks: number
}

/** The part of TMDB's `/person/{id}?append_to_response=movie_credits` the pool reads. */
export type TmdbPerson = {
  name: string
  /** TMDB flags pornographic performers; mainstream explicit cinema is never flagged */
  adult: boolean
  known_for_department: string | null
  profile_path: string | null
  /** TMDB codes: 1 female, 2 male, 3 non-binary, 0 unknown */
  gender: number
  birthday: string | null
  deathday: string | null
  movie_credits: { cast: TmdbCastCredit[] }
}

export type TmdbCastCredit = {
  id: number
  character?: string | null
  genre_ids?: number[]
  video?: boolean
  /** `1999-06-30`, or empty when unknown */
  release_date?: string
}

/** Monthly fr.wikipedia views, keyed by month (`2026-11`). */
export type MonthlyViews = Record<string, number>

export type PoolActor = {
  tmdbId: number
  name: string
  profilePath: string | null
  gender: number
  birthday: string | null
  deathday: string | null
  /** Countries of citizenship, current ones first */
  countries: Country[]
  films: number
}

/** A country of citizenship; historical states have no ISO code */
export type Country = { name: string; code: string | null }

export type RankedBy = 'pageviews' | 'sitelinks'

/** Sitelink ranges queried one at a time: a single query times the endpoint out. */
export const SITELINK_SLICES: [number, number][] = [
  [100, 100_000],
  [50, 100],
  [35, 50],
  [25, 35],
]

const MIN_FILMS = 15
/**
 * Links across distant eras need films nobody knows: the pool keeps actors still filming
 * in 1980 or later (the dead before 1980 and the early retired, like Greta Garbo, are out).
 */
const MIN_LAST_FILM_YEAR = 1980
const POOL_SIZE = 2000
const WINDOW_MONTHS = 12

/** Documentaries and music films (concerts, filmed operas) are not acting. */
const EXCLUDED_GENRES = [99, 10402]
/**
 * Appearances as oneself are not acting. TMDB writes them in many languages, and
 * celebrities (Trump, Rihanna, Pelé) have dozens of them: without this filter they pass
 * for actors.
 */
const SELF_ROLE =
  /^(self|himself|herself|themselves|lui-même|elle-même|ele mesmo|ela mesma|él mismo|ella misma|kendisi|sich selbst|se stess[oa]|zichzelf)\b/i

export function candidatesQuery([min, max]: [number, number]): string {
  return `SELECT DISTINCT ?p ?links ?tmdb ?title WHERE {
  ?p wdt:P106 wd:Q33999; wikibase:sitelinks ?links.
  FILTER(?links >= ${min} && ?links < ${max})
  ?p wdt:P4985 ?tmdb.
  ?article schema:about ?p; schema:isPartOf <https://fr.wikipedia.org/>; schema:name ?title.
}`
}

/** Citizenships of a batch of people, with their French labels. */
export function countriesQuery(qids: string[]): string {
  return `SELECT ?p ?label ?iso ?old WHERE {
  VALUES ?p { ${qids.map((qid) => `wd:${qid}`).join(' ')} }
  ?p wdt:P27 ?c.
  ?c rdfs:label ?label. FILTER(LANG(?label) = "fr")
  OPTIONAL { ?c wdt:P297 ?iso }
  BIND(EXISTS { ?c wdt:P31 wd:Q3024240 } AS ?old)
}`
}

const MAX_COUNTRIES = 2

/**
 * Current countries first: Wikidata also lists historical states (Empire allemand,
 * Union soviétique), kept only when nothing else is known.
 */
export function parseCountries(bindings: Bindings): Record<string, Country[]> {
  const byQid: Record<string, { current: Country[]; old: Country[] }> = {}
  for (const row of bindings) {
    const qid = row.p?.value.split('/').pop()
    const name = row.label?.value
    if (!qid || !name) continue
    const entry = (byQid[qid] ??= { current: [], old: [] })
    const list = row.old?.value === 'true' ? entry.old : entry.current
    if (!list.some((country) => country.name === name)) {
      list.push({ name, code: row.iso?.value.toLowerCase() ?? null })
    }
  }
  return Object.fromEntries(
    Object.entries(byQid).map(([qid, { current, old }]) => [
      qid,
      (current.length > 0 ? current : old).slice(0, MAX_COUNTRIES),
    ]),
  )
}

/** One candidate per person: a person may carry several TMDB ids, the first valid wins. */
export function parseCandidates(bindings: Bindings): Candidate[] {
  const byQid = new Map<string, Candidate>()
  for (const row of bindings) {
    const qid = row.p?.value.split('/').pop()
    const tmdbId = Number(row.tmdb?.value)
    const title = row.title?.value
    const sitelinks = Number(row.links?.value)
    if (!qid || !title || !Number.isInteger(tmdbId) || tmdbId <= 0 || byQid.has(qid)) continue
    byQid.set(qid, { qid, title, tmdbId, sitelinks })
  }
  return [...byQid.values()]
}

/**
 * Distinct feature films where the person plays a named role: not themselves (in any
 * language, or under their own name), not archive footage, not a documentary or a concert.
 */
export function countFilms(person: TmdbPerson): number {
  return new Set(actingCredits(person).map((credit) => credit.id)).size
}

/** Year of the last acting role, so archive footage does not keep the dead active */
function lastFilmYear(person: TmdbPerson): number | null {
  const years = actingCredits(person)
    .map((credit) => Number(credit.release_date?.slice(0, 4)))
    .filter((year) => year > 0)
  return years.length > 0 ? Math.max(...years) : null
}

function actingCredits(person: TmdbPerson): TmdbCastCredit[] {
  const surname = person.name.split(' ').at(-1)?.toLowerCase() ?? ''
  return person.movie_credits.cast.filter((credit) => {
    const role = credit.character?.trim().toLowerCase() ?? ''
    if (!role || credit.video) return false
    if (credit.genre_ids?.some((genre) => EXCLUDED_GENRES.includes(genre))) return false
    if (SELF_ROLE.test(role) || role.includes('archive')) return false
    return !(surname.length >= 3 && role.includes(surname))
  })
}

export function isFilmActor(person: TmdbPerson, minFilms = MIN_FILMS): boolean {
  return (
    !person.adult &&
    person.known_for_department === 'Acting' &&
    countFilms(person) >= minFilms &&
    (lastFilmYear(person) ?? 0) >= MIN_LAST_FILM_YEAR
  )
}

/** The last `count` complete months before `now`, oldest first (`2025-12` ... `2026-11`). */
export function monthWindow(now: Date, count = WINDOW_MONTHS): string[] {
  const months: string[] = []
  for (let back = count; back >= 1; back--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back, 1))
    months.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`)
  }
  return months
}

export function missingMonths(cached: MonthlyViews | undefined, window: string[]): string[] {
  return window.filter((month) => cached?.[month] === undefined)
}

/** Keeps only the months of the window, so the committed cache does not grow forever. */
export function pruneViews(views: MonthlyViews, window: string[]): MonthlyViews {
  return Object.fromEntries(window.filter((m) => m in views).map((m) => [m, views[m] as number]))
}

export function totalViews(views: MonthlyViews | undefined, window: string[]): number {
  return window.reduce((sum, month) => sum + (views?.[month] ?? 0), 0)
}

type Ranked = {
  candidate: Candidate
  person: TmdbPerson
  views?: MonthlyViews
  countries?: Country[]
}

/** Most viewed (or most sitelinked) first; ties broken by qid for a reproducible output. */
export function rankPool(
  entries: Ranked[],
  rankedBy: RankedBy,
  window: string[],
  size = POOL_SIZE,
): PoolActor[] {
  const score = (e: Ranked) =>
    rankedBy === 'pageviews' ? totalViews(e.views, window) : e.candidate.sitelinks
  return [...entries]
    .sort((a, b) => score(b) - score(a) || a.candidate.qid.localeCompare(b.candidate.qid))
    .slice(0, size)
    .map(({ candidate, person, countries }) => ({
      tmdbId: candidate.tmdbId,
      name: person.name,
      profilePath: person.profile_path,
      gender: person.gender,
      birthday: person.birthday,
      deathday: person.deathday,
      countries: countries ?? [],
      films: countFilms(person),
    }))
}
