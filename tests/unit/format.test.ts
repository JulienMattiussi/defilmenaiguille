import { ageFact, counted, de, deBefore, duration, initials, yearsBetween } from '@/lib/format.ts'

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

describe('ageFact', () => {
  const now = new Date('2026-12-27')
  const base = { id: 1, name: 'X', profilePath: null }

  it('gives the age of a living person', () => {
    expect(ageFact({ ...base, birthday: '1978-01-20' }, now)).toEqual({ value: '48', unit: 'ans' })
  })

  it('counts birthdays not reached yet this year', () => {
    expect(yearsBetween('1960-12-28', now)).toBe(65)
    expect(yearsBetween('1960-12-27', now)).toBe(66)
  })

  it('gives the age at death, in the right gender', () => {
    const dead = { ...base, birthday: '1934-09-28', deathday: '2025-12-28' }
    expect(ageFact({ ...dead, gender: 1 }, now)).toEqual({
      value: '91',
      unit: 'ans',
      note: 'morte en 2025',
    })
    expect(ageFact({ ...dead, gender: 0 }, now)?.note).toBe('décès en 2025')
    expect(ageFact({ ...dead, gender: 2, birthday: null }, now)).toEqual({
      value: '2025',
      unit: 'mort',
    })
  })

  it('is absent when nothing is known', () => {
    expect(ageFact(base, now)).toBeNull()
  })
})
