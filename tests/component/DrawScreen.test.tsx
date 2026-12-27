import { act, render, screen } from '@testing-library/react'
import { DrawScreen } from '@/components/DrawScreen.tsx'

vi.mock('@/lib/api.ts', () => ({ imageUrl: (path: string) => path }))

const person = (id: number) => ({ id, name: `Actor ${id}`, profilePath: null })
const faces = [2, 3, 4].map(person)

beforeEach(() => vi.useFakeTimers())

// Each tick schedules the next one after a render: advance step by step
function wait(ms: number) {
  for (let t = 0; t < ms; t += 10) act(() => vi.advanceTimersByTime(10))
}
afterEach(() => vi.useRealTimers())

it('spins through faces, then lands on the target before starting the game', () => {
  const onDone = vi.fn()
  const props = { start: person(1), faces, onDone }
  const { rerender } = render(<DrawScreen {...props} target={null} />)
  expect(screen.getByText('Qui vas-tu rejoindre ?')).toBeInTheDocument()
  wait(500)

  rerender(<DrawScreen {...props} target={person(9)} />)
  wait(3000)
  expect(screen.getByText('Actor 9')).toBeInTheDocument()
  expect(screen.getByText('À rejoindre')).toBeInTheDocument()
  expect(onDone).not.toHaveBeenCalled()

  wait(1500)
  expect(onDone).toHaveBeenCalledOnce()
})
