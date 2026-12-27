import userEvent from '@testing-library/user-event'
import { render, screen } from '@testing-library/react'
import { EndScreen } from '@/components/EndScreen.tsx'
import { newGame, play } from '@/lib/game.ts'
import { filmCast, person } from '../fixtures.ts'

vi.mock('@/lib/api.ts', () => ({
  imageUrl: (path: string) => path,
  personUrl: (id: number) => `/person/${id}`,
  filmUrl: (id: number) => `/movie/${id}`,
}))

it('tallies the points before offering a new game', async () => {
  let game = newGame(person(1, 'Omar Sy'), person(9, 'Bérénice Bejo'), 'easy', 0)
  game = play(game, filmCast(500, [7]), 1).game
  game = play(game, filmCast(100, [1, 9], 'The Artist'), 2).game
  const user = userEvent.setup()
  render(<EndScreen game={game} onReplay={() => {}} />)
  expect(screen.getByText('Gagné !')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Voir le score' }))

  expect(screen.queryByRole('button', { name: 'Rejouer' })).not.toBeInTheDocument()
  const replay = await screen.findByRole('button', { name: 'Rejouer' }, { timeout: 8000 })
  expect(replay).toBeInTheDocument()
  const tally = screen.getByRole('region', { name: 'Décompte des points' })
  expect(tally).toHaveTextContent('1 film dans la frise')
  expect(tally).toHaveTextContent('1 film à la corbeille')
  expect(tally).toHaveTextContent('5 points')
}, 10_000) // plays the whole tally animation
