import { useState } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GameScreen } from '@/components/GameScreen.tsx'
import { newGame, type Game } from '@/lib/game.ts'
import { film, filmCast, person } from '../fixtures.ts'

vi.mock('@/lib/api.ts', () => ({
  imageUrl: (path: string) => path,
  personUrl: (id: number) => `/person/${id}`,
  filmUrl: (id: number) => `/movie/${id}`,
  searchFilms: async () => [film(100, 'Intouchables'), film(200, 'Brice de Nice', '2005')],
  getPersonFilms: async (id: number) => ({
    ...person(id),
    films: [film(100, 'Intouchables'), film(300, 'Lupin')],
  }),
  getFilmCast: async (id: number) =>
    id === 100 ? filmCast(100, [1, 2], 'Intouchables') : filmCast(200, [3], 'Brice de Nice'),
}))

function Harness() {
  const [game, setGame] = useState<Game>(
    newGame(person(1, 'Omar Sy'), person(9, 'Bérénice Bejo'), 'easy', 0),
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
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  const bin = await screen.findByRole('region', { name: 'Corbeille' }, { timeout: 3000 })
  expect(bin).toHaveTextContent('Brice de Nice')
  expect(screen.getByText((_, element) => element?.textContent === '1 refus')).toBeInTheDocument()

  await user.clear(screen.getByRole('combobox'))
  await user.type(screen.getByRole('combobox'), 'int')
  await screen.findByRole('option', { name: /Intouchables/ })
  await user.keyboard('{Enter}')
  expect(await screen.findByText('Distribution de Intouchables')).toBeInTheDocument()
  expect(screen.getByRole('combobox')).toHaveValue('')
  expect(screen.getByText(/Un film avec au moins un acteur de/)).toBeInTheDocument()

  // The cast of the last film costs a point
  expect(screen.queryByText('Person 2')).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: /Débloquer : Distribution/ }))
  expect(screen.getByText('Person 2')).toBeInTheDocument()
  expect(
    screen.getByText(
      (_, element) => element?.tagName === 'STRONG' && element.textContent === '7 points',
    ),
  ).toBeInTheDocument()
}, 10_000) // waits for the reject animation: slow when the whole suite runs

it('offers only the valid films, even before typing, for two points', async () => {
  const user = userEvent.setup()
  render(<Harness />)
  await user.click(screen.getByRole('button', { name: /Films valides/ }))
  expect(await screen.findByRole('option', { name: /Lupin/ })).toBeInTheDocument()
  expect(screen.getByRole('option', { name: /Intouchables/ })).toBeInTheDocument()
  expect(
    screen.getByText(
      (_, element) => element?.tagName === 'STRONG' && element.textContent === '2 points',
    ),
  ).toBeInTheDocument()

  await user.type(screen.getByRole('combobox'), 'lup')
  expect(screen.queryByRole('option', { name: /Intouchables/ })).not.toBeInTheDocument()
})

it("shows the target's films for two points, for the rest of the game", async () => {
  const user = userEvent.setup()
  render(<Harness />)
  await user.click(screen.getByRole('button', { name: /Films de Bérénice Bejo/ }))
  const card = screen.getByRole('region', { name: 'Films de Bérénice Bejo' })
  expect(await within(card).findByText('Lupin (2011)')).toBeInTheDocument()
})
