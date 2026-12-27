import { drawTarget, giveUp, newGame, pickProposals, play, repeats, shareText } from '@/lib/game.ts'
import { filmCast, person, personFilms } from '../fixtures.ts'

const start = person(1, 'Omar Sy')
const target = person(9, 'Bérénice Bejo')
const fresh = () => newGame(start, target, 1000)

describe('play', () => {
  it('accepts a first film only when the start person is in it', () => {
    const refused = play(fresh(), filmCast(100, [2, 3], 'Brice de Nice'), 2000)
    expect(refused.refusal).toBe(
      "Brice de Nice (2011) refusé : Omar Sy n'est pas dans la distribution.",
    )
    expect(refused.game.refusals).toBe(1)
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

it('shareText lists the chain', () => {
  let game = play(fresh(), filmCast(100, [1, 2], 'Intouchables'), 2000).game
  game = play(game, filmCast(200, [2, 9], 'The Artist'), 3000).game
  expect(shareText(giveUp(game, 0), 'https://x.dev')).toBe(
    "De film en aiguille : d'Omar Sy à Bérénice Bejo en 2 films.\nIntouchables → The Artist\nhttps://x.dev",
  )
})
