import { counted, de, deBefore, duration, initials } from '@/lib/format.ts'

it('elides "de" before a vowel', () => {
  expect(de('Omar Sy')).toBe("d'Omar Sy")
  expect(de('Élodie Bouchez')).toBe("d'Élodie Bouchez")
  expect(de('Jean Reno')).toBe('de Jean Reno')
  expect(deBefore('Jean Reno', true)).toBe('De ')
  expect(deBefore('Isabelle Huppert', true)).toBe("D'")
})

it('formats counts and durations', () => {
  expect(counted(1, 'film')).toBe('1 film')
  expect(counted(3, 'film')).toBe('3 films')
  expect(duration(45_000)).toBe('45 s')
  expect(duration(134_000)).toBe('2 min 14')
  expect(duration(61_000)).toBe('1 min 01')
})

it('keeps the first and last initials', () => {
  expect(initials('Omar Sy')).toBe('OS')
  expect(initials('Jean-Paul Belmondo')).toBe('JB')
  expect(initials('Madonna')).toBe('M')
  expect(initials('Gael García Bernal')).toBe('GB')
})
