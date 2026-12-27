import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fetchText, isJson } from './http.ts'
import type { Bindings } from './rules.ts'

const ENDPOINT = 'https://query.wikidata.org/sparql'

/**
 * Results are cached per query so that a run failing midway resumes where it stopped.
 * `fresh` ignores the cache (the monthly run needs current data).
 */
export async function sparql(query: string, cacheDir: URL, fresh: boolean): Promise<Bindings> {
  const key = createHash('sha256').update(query).digest('hex').slice(0, 16)
  const cacheFile = new URL(`${key}.json`, cacheDir)
  if (!fresh) {
    const cached = await readFile(cacheFile, 'utf8').catch(() => null)
    if (cached) return JSON.parse(cached)
  }
  const body = await fetchText(
    ENDPOINT,
    {
      method: 'POST',
      body: new URLSearchParams({ query, format: 'json' }),
      headers: {
        Accept: 'application/sparql-results+json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    },
    isJson,
  )
  const bindings: Bindings = JSON.parse(body).results.bindings
  await mkdir(cacheDir, { recursive: true })
  await writeFile(cacheFile, JSON.stringify(bindings))
  return bindings
}
