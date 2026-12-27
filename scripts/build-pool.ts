/**
 * Builds public/pool.json, the actors the game draws from. Run monthly (see
 * .github/workflows/pool.yml), and at least every 6 months to honour TMDB's terms.
 *
 *   node --env-file-if-exists=.env.local scripts/build-pool.ts [--sample N] [--fresh]
 *
 * --sample N  keep only the N most sitelinked candidates (quick local try)
 * --fresh     ignore the cached Wikidata answers
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import { sleep } from './lib/http.ts'
import { fetchMonthlyViews } from './lib/pageviews.ts'
import {
  type Candidate,
  type Country,
  type MonthlyViews,
  type RankedBy,
  type TmdbPerson,
  SITELINK_SLICES,
  candidatesQuery,
  countriesQuery,
  isFilmActor,
  missingMonths,
  monthWindow,
  parseCandidates,
  parseCountries,
  pruneViews,
  rankPool,
} from './lib/rules.ts'
import { fetchPerson } from './lib/tmdb.ts'
import { sparql } from './lib/wikidata.ts'

const ROOT = new URL('../', import.meta.url)
const CACHE = new URL('scripts/.cache/', ROOT)
const VIEWS_FILE = new URL('data/pageviews.json', ROOT)
const POOL_FILE = new URL('public/pool.json', ROOT)
const TMDB_WORKERS = 8
/** About 3 requests a second: well below what Wikimedia tolerates from an identified client. */
const PAGEVIEWS_GAP_MS = 300
/** Batches small enough for a VALUES clause the endpoint answers quickly */
const COUNTRY_BATCH = 300

const { values } = parseArgs({
  options: { sample: { type: 'string' }, fresh: { type: 'boolean', default: false } },
})

const token = process.env.TMDB_READ_TOKEN
if (!token) throw new Error('TMDB_READ_TOKEN is missing (.env.local or environment)')

const window = monthWindow(new Date())
const month = new Date().toISOString().slice(0, 7)

const candidates = await loadCandidates()
console.log(`${candidates.length} candidates from Wikidata`)

const actors = await keepFilmActors(candidates)
console.log(`${actors.length} film actors after the TMDB filter`)

const { views, rankedBy } = await updateViews(actors)
const countries = await loadCountries(actors.map((a) => a.candidate.qid))
const pool = rankPool(
  actors.map((a) => ({
    ...a,
    views: views[a.candidate.qid],
    countries: countries[a.candidate.qid],
  })),
  rankedBy,
  window,
)
await mkdir(new URL('public/', ROOT), { recursive: true })
await writeFile(
  POOL_FILE,
  JSON.stringify(
    { generatedOn: new Date().toISOString().slice(0, 10), rankedBy, window, actors: pool },
    null,
    1,
  ) + '\n',
)
console.log(`${pool.length} actors written to public/pool.json (ranked by ${rankedBy})`)

async function loadCandidates(): Promise<Candidate[]> {
  const all: Candidate[] = []
  for (const slice of SITELINK_SLICES) {
    all.push(...parseCandidates(await sparql(candidatesQuery(slice), CACHE, values.fresh)))
  }
  const unique = [...new Map(all.map((c) => [c.qid, c])).values()]
  const sample = Number(values.sample)
  return sample > 0 ? unique.sort((a, b) => b.sitelinks - a.sitelinks).slice(0, sample) : unique
}

async function loadCountries(qids: string[]): Promise<Record<string, Country[]>> {
  const all: Record<string, Country[]> = {}
  for (let i = 0; i < qids.length; i += COUNTRY_BATCH) {
    const batch = qids.slice(i, i + COUNTRY_BATCH).sort()
    Object.assign(all, parseCountries(await sparql(countriesQuery(batch), CACHE, values.fresh)))
  }
  return all
}

async function keepFilmActors(list: Candidate[]) {
  const tmdbCache = new URL(`tmdb-${month}/`, CACHE)
  const kept: { candidate: Candidate; person: TmdbPerson }[] = []
  let next = 0
  const worker = async () => {
    while (next < list.length) {
      const candidate = list[next++] as Candidate
      const person = await fetchPerson(candidate.tmdbId, token as string, tmdbCache)
      if (person && isFilmActor(person)) kept.push({ candidate, person })
      if (next % 500 === 0) console.log(`  TMDB ${next}/${list.length}`)
    }
  }
  await Promise.all(Array.from({ length: TMDB_WORKERS }, worker))
  return kept
}

/**
 * Fetches only the months missing from the committed cache, one article at a time.
 * If Wikimedia keeps refusing, the pool falls back to sitelinks for this run rather
 * than failing: the cache keeps what was fetched, and the next run completes it.
 */
async function updateViews(list: { candidate: Candidate }[]) {
  const views: Record<string, MonthlyViews> = JSON.parse(
    await readFile(VIEWS_FILE, 'utf8').catch(() => '{}'),
  )
  let rankedBy: RankedBy = 'pageviews'
  let done = 0
  for (const { candidate } of list) {
    const missing = missingMonths(views[candidate.qid], window)
    if (missing.length > 0) {
      try {
        const fetched = await fetchMonthlyViews(candidate.title, missing[0]!, missing.at(-1)!)
        views[candidate.qid] = { ...views[candidate.qid], ...fetched }
      } catch (error) {
        console.warn(`Wikimedia pageviews unavailable, ranking by sitelinks: ${error}`)
        rankedBy = 'sitelinks'
        break
      }
      await sleep(PAGEVIEWS_GAP_MS)
    }
    if (++done % 250 === 0) {
      console.log(`  pageviews ${done}/${list.length}`)
      await saveViews(views)
    }
  }
  await saveViews(views)
  return { views, rankedBy }
}

async function saveViews(views: Record<string, MonthlyViews>) {
  const pruned = Object.fromEntries(
    Object.keys(views)
      .sort()
      .map((qid) => [qid, pruneViews(views[qid] as MonthlyViews, window)] as const)
      .filter(([, kept]) => Object.keys(kept).length > 0),
  )
  await mkdir(new URL('data/', ROOT), { recursive: true })
  await writeFile(VIEWS_FILE, JSON.stringify(pruned) + '\n')
}
