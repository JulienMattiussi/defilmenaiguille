import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GameScreen } from '@/components/GameScreen.tsx'
import { newGame, type Game } from '@/lib/game.ts'
import { film, filmCast, person } from '../fixtures.ts'

vi.mock('@/lib/api.ts', () => ({
  imageUrl: (path: string) => path,
  searchFilms: async () => [film(100, 'Intouchables'), film(200, 'Brice de Nice', '2005')],
  getFilmCast: async (id: number) =>
    id === 100 ? filmCast(100, [1, 2], 'Intouchables') : filmCast(200, [3], 'Brice de Nice'),
}))

function Harness() {
  const [game, setGame] = useState<Game>(
    newGame(person(1, 'Omar Sy'), person(9, 'Bérénice Bejo'), 0),
  )
  return <GameScreen game={game} onChange={setGame} onGiveUp={() => {}} />
}

it('refuses a film without the start person, then accepts one with them', async () => {
  const user = userEvent.setup()
  render(<Harness />)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent("D'Omar Sy à Bérénice Bejo")

  await user.type(screen.getByRole('combobox'), 'in')
  await user.click(await screen.findByRole('option', { name: /Brice de Nice/ }))
  expect(await screen.findByText(/Brice de Nice \(2011\) refusé/)).toBeInTheDocument()
  expect(screen.getByText((_, element) => element?.textContent === '1 refus')).toBeInTheDocument()

  await user.clear(screen.getByRole('combobox'))
  await user.type(screen.getByRole('combobox'), 'int')
  await screen.findByRole('option', { name: /Intouchables/ })
  await user.keyboard('{Enter}')
  expect(await screen.findByText('Dans Intouchables')).toBeInTheDocument()
  expect(screen.getByRole('combobox')).toHaveValue('')
  expect(screen.getByText(/Un film avec au moins un acteur de/)).toBeInTheDocument()
})
