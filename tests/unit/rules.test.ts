import {
  type Candidate,
  type TmdbPerson,
  countFilms,
  isFilmActor,
  missingMonths,
  monthWindow,
  parseCandidates,
  parseCountries,
  pruneViews,
  rankPool,
  totalViews,
} from '../../scripts/lib/rules.ts'

const row = (qid: string, tmdb: string, title = qid, links = '40') => ({
  p: { value: `http://www.wikidata.org/entity/${qid}` },
  tmdb: { value: tmdb },
  title: { value: title },
  links: { value: links },
})

const person = (cast: TmdbPerson['movie_credits']['cast'], department = 'Acting'): TmdbPerson => ({
  name: 'Someone',
  adult: false,
  known_for_department: department,
  profile_path: null,
  gender: 2,
  birthday: null,
  deathday: null,
  movie_credits: { cast },
})

const films = (count: number, lastYear = 2010) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    character: `Role ${i}`,
    release_date: `${lastYear - i}-05-01`,
  }))

describe('parseCandidates', () => {
  it('keeps one candidate per person, with the first valid TMDB id', () => {
    const parsed = parseCandidates([row('Q1', '12', 'Omar Sy'), row('Q1', '99'), row('Q2', '7')])
    expect(parsed).toEqual([
      { qid: 'Q1', title: 'Omar Sy', tmdbId: 12, sitelinks: 40 },
      { qid: 'Q2', title: 'Q2', tmdbId: 7, sitelinks: 40 },
    ])
  })

  it('skips rows without a numeric TMDB id or a title', () => {
    expect(parseCandidates([row('Q1', 'nm123'), { p: row('Q2', '3').p }])).toEqual([])
  })
})

describe('countFilms', () => {
  it('counts distinct films with a named role', () => {
    const counted = countFilms(
      person([
        { id: 1, character: 'Driss' },
        { id: 1, character: 'Driss' },
        { id: 2, character: 'Bastien' },
      ]),
    )
    expect(counted).toBe(2)
  })

  it('ignores documentaries, concerts, videos and unnamed roles', () => {
    const counted = countFilms(
      person([
        { id: 1, character: 'Guide', genre_ids: [99] },
        { id: 2, character: 'Singer', genre_ids: [10402] },
        { id: 3, character: 'Driss', video: true },
        { id: 4, character: null },
        { id: 5, character: ' ' },
      ]),
    )
    expect(counted).toBe(0)
  })

  it('ignores appearances as oneself, in any language or under their own name', () => {
    const trump = { ...person([]), name: 'Donald Trump' }
    trump.movie_credits.cast = [
      { id: 1, character: 'Self (archive footage)' },
      { id: 2, character: 'Ele mesmo' },
      { id: 3, character: 'Kendisi' },
      { id: 4, character: 'Donald Trump' },
      { id: 5, character: 'VIP Patron' },
    ]
    expect(countFilms(trump)).toBe(1)
  })
})

describe('isFilmActor', () => {
  it('needs the Acting department and enough films', () => {
    expect(isFilmActor(person(films(15)))).toBe(true)
    expect(isFilmActor(person(films(14)))).toBe(false)
    expect(isFilmActor(person(films(30), 'Directing'))).toBe(false)
  })

  it('needs a role in 1980 or later, archive footage aside', () => {
    expect(isFilmActor(person(films(40, 1980)))).toBe(true)
    expect(isFilmActor(person(films(40, 1965)))).toBe(false)
    const archived = person([
      ...films(40, 1941),
      { id: 999, character: 'Self (archive footage)', release_date: '2005-01-01' },
    ])
    expect(isFilmActor(archived)).toBe(false)
  })

  it('leaves out the performers TMDB flags as adult', () => {
    expect(isFilmActor({ ...person(films(400)), adult: true })).toBe(false)
  })
})

describe('monthWindow', () => {
  it('lists the complete months before the given date, oldest first', () => {
    expect(monthWindow(new Date('2026-01-15T00:00:00Z'), 3)).toEqual([
      '2025-10',
      '2025-11',
      '2025-12',
    ])
  })
})

describe('views cache', () => {
  const window = ['2026-09', '2026-10', '2026-11']

  it('finds the months still to fetch', () => {
    expect(missingMonths({ '2026-09': 5, '2026-10': 0 }, window)).toEqual(['2026-11'])
    expect(missingMonths(undefined, window)).toEqual(window)
  })

  it('drops the months that left the window', () => {
    expect(pruneViews({ '2026-08': 1, '2026-09': 2 }, window)).toEqual({ '2026-09': 2 })
  })

  it('sums the window, missing months counting as zero', () => {
    expect(totalViews({ '2026-08': 100, '2026-09': 2, '2026-11': 3 }, window)).toBe(5)
  })
})

describe('rankPool', () => {
  const candidate = (qid: string, sitelinks: number): Candidate => ({
    qid,
    title: qid,
    tmdbId: Number(qid.slice(1)),
    sitelinks,
  })
  const entries = [
    { candidate: candidate('Q1', 90), person: person([]), views: { '2026-11': 10 } },
    { candidate: candidate('Q2', 30), person: person([]), views: { '2026-11': 500 } },
    { candidate: candidate('Q3', 30), person: person([]), views: { '2026-11': 500 } },
  ]

  it('ranks by views, ties broken by qid, and cuts to the pool size', () => {
    const ids = rankPool(entries, 'pageviews', ['2026-11'], 2).map((a) => a.tmdbId)
    expect(ids).toEqual([2, 3])
  })

  it('falls back to sitelinks', () => {
    const ids = rankPool(entries, 'sitelinks', ['2026-11']).map((a) => a.tmdbId)
    expect(ids).toEqual([1, 2, 3])
  })
})

describe('parseCountries', () => {
  const country = (qid: string, label: string, old = false, iso?: string) => ({
    p: { value: `http://www.wikidata.org/entity/${qid}` },
    label: { value: label },
    old: { value: String(old) },
    iso: iso ? { value: iso } : undefined,
  })

  it('prefers current countries, keeps historical ones only as a fallback', () => {
    expect(
      parseCountries([
        country('Q1', 'Empire allemand', true),
        country('Q1', 'Allemagne', false, 'DE'),
        country('Q1', 'États-Unis', false, 'US'),
        country('Q1', 'Allemagne', false, 'DE'),
        country('Q2', 'Union soviétique', true),
      ]),
    ).toEqual({
      Q1: [
        { name: 'Allemagne', code: 'de' },
        { name: 'États-Unis', code: 'us' },
      ],
      Q2: [{ name: 'Union soviétique', code: null }],
    })
  })
})

it('rankPool carries the card details', () => {
  const [actor] = rankPool(
    [
      {
        candidate: { qid: 'Q1', title: 'Q1', tmdbId: 1, sitelinks: 30 },
        person: { ...person(films(12)), birthday: '1978-01-20' },
        countries: [{ name: 'France', code: 'fr' }],
      },
    ],
    'sitelinks',
    [],
  )
  expect(actor).toMatchObject({
    gender: 2,
    birthday: '1978-01-20',
    countries: [{ name: 'France', code: 'fr' }],
    films: 12,
  })
})
