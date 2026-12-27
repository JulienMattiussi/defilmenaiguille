import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '@/App.tsx'
import { personFilms } from '../fixtures.ts'

const pool = [1, 2, 3, 4, 5].map((id) => ({
  id,
  name: `Actor ${id}`,
  profilePath: null,
  films: 80,
}))

vi.mock('@/lib/api.ts', () => ({
  imageUrl: (path: string) => path,
  personUrl: (id: number) => `/person/${id}`,
  filmUrl: (id: number) => `/movie/${id}`,
  loadPool: async () => pool,
  getPersonFilms: async (id: number) => personFilms(id, [id * 100]),
  searchFilms: async () => [],
  getFilmCast: async () => ({
    film: { id: 1, title: 'F', year: null, posterPath: null },
    cast: [],
  }),
}))

// The target draw animates for several seconds otherwise
beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduce') }))
})
afterEach(() => vi.unstubAllGlobals())

it('asks before leaving a game for the home page', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.click(await screen.findByRole('button', { name: /Jouer$/ }))
  await user.click(screen.getByRole('button', { name: /Facile/ }))
  await user.click(screen.getAllByRole('button', { name: /Jouer avec/ })[0]!)
  await screen.findByRole('combobox')

  await user.click(screen.getByRole('link', { name: 'De film en aiguille' }))
  expect(screen.getByText('Quitter la partie ?')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Continuer la partie' }))
  expect(screen.getByRole('combobox')).toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'De film en aiguille' }))
  await user.click(screen.getByRole('button', { name: 'Quitter' }))
  expect(await screen.findByRole('button', { name: /Jouer$/ })).toBeInTheDocument()
})
