import { counted, de } from '@/lib/format.ts'
import type { Film, FilmCast, Person, PersonFilms } from '@/lib/types.ts'

/** Rules of a game, with no React: who to start from, who to reach, which film is accepted */

export interface Step {
  film: Film
  cast: Person[]
  /** People the film shares with the previous one (the start person for the first film) */
  links: Person[]
  /** The film was already in the chain */
  repeat: boolean
}

export interface Game {
  start: Person
  target: Person
  steps: Step[]
  refusals: number
  startedAt: number
  endedAt: number | null
  outcome: 'playing' | 'won' | 'gave-up'
}

type Random = () => number

function shuffle<T>(items: readonly T[], random: Random): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j] as T, copy[i] as T]
  }
  return copy
}

export function pickProposals(pool: readonly Person[], random: Random, count = 3): Person[] {
  return shuffle(pool, random).slice(0, count)
}

function shareFilm(a: PersonFilms, b: PersonFilms): boolean {
  const ids = new Set(a.films.map((film) => film.id))
  return b.films.some((film) => ids.has(film.id))
}

const MAX_DRAWS = 10

/**
 * Draws the person to reach: outside the proposals, with no film in common with the start.
 * Filmographies come from TMDB, so the check is done one candidate at a time.
 */
export async function drawTarget(
  pool: readonly Person[],
  start: PersonFilms,
  excluded: readonly Person[],
  fetchFilms: (id: number) => Promise<PersonFilms>,
  random: Random,
): Promise<Person> {
  const excludedIds = new Set(excluded.map((person) => person.id))
  const candidates = shuffle(
    pool.filter((person) => !excludedIds.has(person.id)),
    random,
  ).slice(0, MAX_DRAWS)
  for (const candidate of candidates) {
    if (!shareFilm(start, await fetchFilms(candidate.id))) return candidate
  }
  throw new Error('No target without a film in common')
}

export function newGame(start: Person, target: Person, now: number): Game {
  return {
    start,
    target,
    steps: [],
    refusals: 0,
    startedAt: now,
    endedAt: null,
    outcome: 'playing',
  }
}

function sharedPeople(a: readonly Person[], b: readonly Person[]): Person[] {
  const ids = new Set(a.map((person) => person.id))
  return b.filter((person) => ids.has(person.id))
}

export type PlayResult = { game: Game; refusal: string | null }

export function play(game: Game, { film, cast }: FilmCast, now: number): PlayResult {
  const previous = game.steps.at(-1)
  const links = previous ? sharedPeople(previous.cast, cast) : sharedPeople([game.start], cast)
  if (links.length === 0) {
    const reason = previous
      ? `aucun acteur en commun avec ${previous.film.title}`
      : `${game.start.name} n'est pas dans la distribution`
    return {
      game: { ...game, refusals: game.refusals + 1 },
      refusal: `${filmLabel(film)} refusé : ${reason}.`,
    }
  }
  const repeat = game.steps.some((step) => step.film.id === film.id)
  const won = cast.some((person) => person.id === game.target.id)
  return {
    game: {
      ...game,
      steps: [...game.steps, { film, cast, links, repeat }],
      outcome: won ? 'won' : 'playing',
      endedAt: won ? now : null,
    },
    refusal: null,
  }
}

export function giveUp(game: Game, now: number): Game {
  return { ...game, outcome: 'gave-up', endedAt: now }
}

export function repeats(game: Game): number {
  return game.steps.filter((step) => step.repeat).length
}

function filmLabel(film: Film): string {
  return film.year ? `${film.title} (${film.year})` : film.title
}

export function shareText(game: Game, url: string): string {
  const chain = game.steps.map((step) => step.film.title).join(' → ')
  const films = counted(game.steps.length, 'film')
  return `De film en aiguille : ${de(game.start.name)} à ${game.target.name} en ${films}.\n${chain}\n${url}`
}
