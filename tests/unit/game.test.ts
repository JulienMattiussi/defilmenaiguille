import {
  byYear,
  poolFor,
  drawTarget,
  newGame,
  pickProposals,
  play,
  repeats,
  targetPool,
  validFilms,
} from '@/lib/game.ts'
import { film, filmCast, person, personFilms } from '../fixtures.ts'

const start = person(1, 'Omar Sy')
const target = person(9, 'Bérénice Bejo')
const fresh = () => newGame(start, target, 'easy', 1000)

describe('play', () => {
  it('accepts a first film only when the start person is in it', () => {
    const refused = play(fresh(), filmCast(100, [2, 3], 'Brice de Nice'), 2000)
    expect(refused.refusal).toBe(
      "Brice de Nice (2011) refusé : Omar Sy n'est pas dans la distribution.",
    )
    expect(refused.game.rejected.map((film) => film.id)).toEqual([100])
    expect(refused.game.steps).toHaveLength(0)

    const accepted = play(fresh(), filmCast(100, [2, 1]), 2000)
    expect(accepted.refusal).toBeNull()
    expect(accepted.game.steps[0]?.links.map((p) => p.id)).toEqual([start.id])
  })

  it('needs someone in common with the previous film', () => {
    const first = play(fresh(), filmCast(100, [1, 2, 3], 'Intouchables'), 2000).game
    const refused = play(first, filmCast(200, [4]), 3000)
    expect(refused.refusal).toMatch(/aucun acteur en commun avec Intouchables/)

    const next = play(first, filmCast(200, [3, 4, 2]), 3000).game
    expect(next.steps[1]?.links.map((p) => p.id)).toEqual([3, 2])
    expect(next.outcome).toBe('playing')
  })

  it('wins when the film contains the target', () => {
    const first = play(fresh(), filmCast(100, [1, 2]), 2000).game
    const won = play(first, filmCast(200, [2, 9]), 5000).game
    expect(won.outcome).toBe('won')
    expect(won.endedAt).toBe(5000)
  })

  it('appends a film played again and counts it as a repeat', () => {
    let game = play(fresh(), filmCast(100, [1, 2]), 2000).game
    game = play(game, filmCast(200, [2, 3]), 3000).game
    game = play(game, filmCast(100, [1, 2]), 4000).game
    expect(game.steps.map((step) => step.repeat)).toEqual([false, false, true])
    expect(repeats(game)).toBe(1)
  })
})

describe('drawTarget', () => {
  const pool = [1, 2, 3, 4].map((id) => person(id))

  it('skips the proposals and anyone sharing a film with the start', async () => {
    const films: Record<number, number[]> = { 3: [500], 4: [700] }
    const fetchFilms = async (id: number) => personFilms(id, films[id] ?? [])
    const drawn = await drawTarget(
      pool,
      personFilms(1, [500, 600]),
      [person(1), person(2)],
      fetchFilms,
      () => 0,
    )
    expect(drawn.id).toBe(4)
  })

  it('fails when nobody fits', async () => {
    const fetchFilms = async (id: number) => personFilms(id, [500])
    await expect(drawTarget(pool, personFilms(1, [500]), [], fetchFilms, () => 0)).rejects.toThrow()
  })
})

it('pickProposals returns distinct people from the pool', () => {
  const pool = [1, 2, 3, 4, 5].map((id) => person(id))
  const picked = pickProposals(pool, Math.random)
  expect(new Set(picked.map((p) => p.id)).size).toBe(3)
})

it('poolFor splits the pool at 50 films', () => {
  const pool = [10, 49, 50, 300].map((films, id) => ({ ...person(id), films }))
  expect(poolFor(pool, 'easy').map((a) => a.films)).toEqual([50, 300])
  expect(poolFor(pool, 'medium').map((a) => a.films)).toEqual([50, 300])
  expect(poolFor(pool, 'hard').map((a) => a.films)).toEqual([10, 49])
})

describe('validFilms', () => {
  const fetchFilms = async (id: number) => {
    if (id === 3) throw new Error('down')
    return personFilms(id, id === 1 ? [10, 11] : [id * 10, 10, id * 10 + 1])
  }

  it("lists the start person's films before the first link", async () => {
    expect(await validFilms(fresh(), fetchFilms)).toEqual([film(10), film(11)])
  })

  it('merges the films of the last cast, best known first, without the last film', async () => {
    const game = play(fresh(), filmCast(10, [1, 2, 3]), 2000).game
    const ids = (await validFilms(game, fetchFilms)).map((found) => found.id)
    expect(ids).toEqual([20, 11, 21])
  })
})

it('byYear puts the oldest films first and unknown years last', () => {
  const films = [film(1, 'A', '2010'), film(2, 'B', null), film(3, 'C', '1988')]
  expect(byYear(films).map((found) => found.id)).toEqual([3, 1, 2])
})

describe('targetPool', () => {
  const actor = (id: number, ...codes: string[]) => ({
    ...person(id),
    countries: codes.map((code) => ({ name: code, code })),
  })
  const french = Array.from({ length: 10 }, (_, i) => actor(100 + i, 'fr'))
  const anglo = Array.from({ length: 10 }, (_, i) => actor(200 + i, i % 2 ? 'us' : 'gb'))
  const pool = [...french, ...anglo, actor(300, 'it')]

  it('keeps the start sphere in easy mode, all English-speaking countries together', () => {
    const start = actor(1, 'us')
    expect(targetPool(pool, start, 'easy')).toEqual(anglo)
    expect(targetPool(pool, actor(2, 'fr', 'ca'), 'easy')).toHaveLength(20)
  })

  it('draws from anyone when the sphere is too small, or in other modes', () => {
    expect(targetPool(pool, actor(3, 'it'), 'easy')).toHaveLength(pool.length)
    expect(targetPool(pool, actor(1, 'us'), 'medium')).toHaveLength(pool.length)
  })
})
