import { buyHelp, newGame, play, type Mode } from '@/lib/game.ts'
import { score, scoreLines } from '@/lib/score.ts'
import { shareText } from '@/lib/share.ts'
import { filmCast, person } from '../fixtures.ts'

function sample(mode: Mode) {
  let game = newGame(person(1), person(9), mode, 0)
  game = play(game, filmCast(100, [1, 2]), 1).game
  game = play(game, filmCast(500, [7]), 2).game // refused
  game = play(game, filmCast(200, [2, 3]), 3).game
  game = play(game, filmCast(100, [1, 2, 9]), 4).game // repeat, wins
  return game
}

it('counts films, repeats and the bin', () => {
  expect(scoreLines(sample('easy')).map((line) => [line.count, line.each, line.points])).toEqual([
    [3, 3, 9],
    [1, 1, 1],
    [1, 3, 3],
    [0, 2, 0],
    [0, 1, 0],
    [0, 2, 0],
  ])
  expect(score(sample('easy'))).toBe(13)
})

it('charges a point for each help, once per link of the chain', () => {
  const game = buyHelp(buyHelp(newGame(person(1), person(9), 'easy', 0), 'films'), 'films')
  expect(score(game)).toBe(2)
  const next = play(game, filmCast(100, [1, 2]), 1).game
  expect(score(buyHelp(buyHelp(next, 'films'), 'cast'))).toBe(8)
})

it('makes films cheaper in hard mode', () => {
  expect(score(sample('medium'))).toBe(10)
  expect(score(sample('hard'))).toBe(7)
})

it('shareText gives the level, the score and the chain', () => {
  const game = play(
    newGame(person(1, 'Omar Sy'), person(9, 'Bérénice Bejo'), 'easy', 0),
    filmCast(100, [1, 9], 'The Artist'),
    1,
  ).game
  expect(shareText(game, 'https://x.dev')).toBe(
    "De film en aiguille (facile) : d'Omar Sy à Bérénice Bejo en 1 film, 3 points.\nThe Artist\nhttps://x.dev",
  )
})

it('charges the target films once for the whole game', () => {
  const game = buyHelp(newGame(person(1), person(9), 'hard', 0), 'target')
  const next = buyHelp(play(game, filmCast(100, [1, 2]), 1).game, 'target')
  expect(score(next)).toBe(3)
  expect(next.bought).toEqual(['target'])
})
