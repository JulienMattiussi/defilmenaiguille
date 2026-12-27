import type { Actor } from '@/lib/types.ts'

/** French wording helpers */

/** "d'" before "Omar Sy", "de " before "Jean Reno" */
export function deBefore(name: string, capital = false): string {
  const word = /^[aeiouyàâäéèêëîïôöûüœ]/i.test(name) ? "d'" : 'de '
  return capital ? word.charAt(0).toUpperCase() + word.slice(1) : word
}

/** "d'Omar Sy", "de Jean Reno" */
export function de(name: string): string {
  return deBefore(name) + name
}

export function plural(count: number, word: string): string {
  return count > 1 ? `${word}s` : word
}

/** "1 film", "3 films" */
export function counted(count: number, word: string): string {
  return `${count} ${plural(count, word)}`
}

/** "45 s", "2 min 05" */
export function duration(ms: number): string {
  const seconds = Math.max(0, Math.round(ms / 1000))
  if (seconds < 60) return `${seconds} s`
  return `${Math.floor(seconds / 60)} min ${String(seconds % 60).padStart(2, '0')}`
}

/** Full years between two ISO dates, or null when the start is unknown */
export function yearsBetween(from: string | null | undefined, to: Date): number | null {
  const birth = from ? new Date(from) : null
  if (!birth || Number.isNaN(birth.getTime())) return null
  const before =
    to.getUTCMonth() * 100 + to.getUTCDate() < birth.getUTCMonth() * 100 + birth.getUTCDate()
  return to.getUTCFullYear() - birth.getUTCFullYear() - (before ? 1 : 0)
}

/** The age block of a start card: "48 ans", or "91 ans" with "morte en 2025" below */
export function ageFact(
  actor: Actor,
  now: Date,
): { value: string; unit: string; note?: string } | null {
  const death = actor.deathday
  const age = yearsBetween(actor.birthday, death ? new Date(death) : now)
  if (!death) return age === null ? null : { value: String(age), unit: 'ans' }
  const died = actor.gender === 1 ? 'morte' : actor.gender === 2 ? 'mort' : 'décès'
  const year = death.slice(0, 4)
  return age === null
    ? { value: year, unit: died }
    : { value: String(age), unit: 'ans', note: `${died} en ${year}` }
}

export function initials(name: string): string {
  const words = name.split(/\s+/).filter(Boolean)
  const letters = words.length > 1 ? [words[0], words.at(-1)] : words
  return letters.map((word) => word?.charAt(0).toUpperCase()).join('')
}

/** For matching titles: no case, no accents */
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}
