import { parseRequest, tmdbPath, toFilmCast, toPersonFilms, toSearch } from '../../server/tmdb.ts'

const params = (query: string) => new URLSearchParams(query)

describe('parseRequest', () => {
  it('reads one of the three requests', () => {
    expect(parseRequest(params('search=%20the%20art%20'))).toEqual({
      kind: 'search',
      query: 'the art',
    })
    expect(parseRequest(params('movie=77338'))).toEqual({ kind: 'movie', id: 77338 })
    expect(parseRequest(params('person=1'))).toEqual({ kind: 'person', id: 1 })
  })

  it('refuses anything else', () => {
    expect(parseRequest(params(''))).toBeNull()
    expect(parseRequest(params('movie=12/credits'))).toBeNull()
    expect(parseRequest(params('person=-1'))).toBeNull()
    expect(parseRequest(params(`search=${'a'.repeat(101)}`))).toBeNull()
  })

  it('encodes the search query', () => {
    expect(tmdbPath({ kind: 'search', query: 'a&b' })).toContain('query=a%26b')
  })
})

describe('shapes', () => {
  it('keeps title, year and poster of search results', () => {
    expect(
      toSearch({
        results: [
          { id: 1, title: 'The Artist', release_date: '2011-10-12', poster_path: '/a.jpg' },
          { id: 2, title: 'Sans date', release_date: '' },
        ],
      }),
    ).toEqual([
      { id: 1, title: 'The Artist', year: '2011', posterPath: '/a.jpg' },
      { id: 2, title: 'Sans date', year: null, posterPath: null },
    ])
  })

  it('lists each cast member once', () => {
    const cast = toFilmCast({
      id: 1,
      title: 'Intouchables',
      credits: {
        cast: [
          { id: 5, name: 'Omar Sy' },
          { id: 5, name: 'Omar Sy' },
          { id: 6, name: 'François Cluzet', profile_path: '/f.jpg' },
        ],
      },
    }).cast
    expect(cast).toEqual([
      { id: 5, name: 'Omar Sy', profilePath: null },
      { id: 6, name: 'François Cluzet', profilePath: '/f.jpg' },
    ])
  })

  it('puts the best known films first', () => {
    const person = toPersonFilms({
      id: 5,
      name: 'Omar Sy',
      movie_credits: {
        cast: [
          { id: 1, title: 'Small', vote_count: 3 },
          { id: 2, title: 'Big', vote_count: 900 },
          { id: 2, title: 'Big', vote_count: 900 },
        ],
      },
    })
    expect(person.films.map((film) => film.title)).toEqual(['Big', 'Small'])
  })
})
