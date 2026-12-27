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

export function initials(name: string): string {
  const words = name.split(/\s+/).filter(Boolean)
  const letters = words.length > 1 ? [words[0], words.at(-1)] : words
  return letters.map((word) => word?.charAt(0).toUpperCase()).join('')
}
