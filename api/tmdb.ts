import { parseRequest, shape, tmdbPath } from '../server/tmdb.js'

/** Films and castings barely change: the CDN keeps them, which spares TMDB and our quota */
const CDN_CACHE = {
  search: 'max-age=86400, stale-while-revalidate=604800',
  movie: 'max-age=604800, stale-while-revalidate=2592000',
  person: 'max-age=604800, stale-while-revalidate=2592000',
}

export async function GET(request: Request) {
  const tmdbRequest = parseRequest(new URL(request.url).searchParams)
  if (!tmdbRequest) return new Response(null, { status: 400 })
  const token = process.env.TMDB_READ_TOKEN
  if (!token) return new Response(null, { status: 503 })

  const response = await fetch(`https://api.themoviedb.org/3${tmdbPath(tmdbRequest)}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
  })
  if (response.status === 404) return new Response(null, { status: 404 })
  if (!response.ok) return new Response(null, { status: 502 })

  return Response.json(shape(tmdbRequest, await response.json()), {
    headers: {
      'Vercel-CDN-Cache-Control': CDN_CACHE[tmdbRequest.kind],
      'Cache-Control': 'max-age=3600',
    },
  })
}
