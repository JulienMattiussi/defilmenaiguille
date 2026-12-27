import type { Actor, Film, FilmCast, Person, PersonFilms } from '@/lib/types.ts'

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
  mode: Mode
  start: Person
  target: Person
  steps: Step[]
  /** Refused films, oldest first: they end up in the bin */
  rejected: Film[]
  /** Paid helps, each counted once per link of the chain */
  helps: Record<Help, number>
  /** Helps bought and still shown: link helps until the next film, the target's for good */
  bought: Help[]
  startedAt: number
  endedAt: number | null
  outcome: 'playing' | 'won' | 'gave-up'
}

type Random = () => number

export type Mode = 'easy' | 'medium' | 'hard'

export const MODES: Mode[] = ['easy', 'medium', 'hard']

/**
 * films: only the valid films are offered; cast: the last film's cast is shown;
 * target: the target's films are shown
 */
export type Help = 'films' | 'cast' | 'target'

/** Their answer changes with the last film: paid again at each link of the chain */
const LINK_HELPS: Help[] = ['films', 'cast']

export const MODE_LABELS: Record<Mode, string> = {
  easy: 'Facile',
  medium: 'Moyen',
  hard: 'Difficile',
}

/** Prolific actors are easier to link: more films, more partners */
const EASY_MIN_FILMS = 50

/** The people a mode draws from, for the start as for the target */
export function poolFor(pool: readonly Actor[], mode: Mode): Actor[] {
  return pool.filter((actor) => (actor.films ?? 0) >= EASY_MIN_FILMS === (mode !== 'hard'))
}

/** Hollywood casts these countries' actors together: one sphere for them all */
const ANGLOPHONE = new Set(['us', 'gb', 'ca', 'au', 'ie', 'nz'])
/** Below this, a sphere is too small to draw a target from: anyone will do */
const MIN_SPHERE = 10

function spheres(actor: Actor): string[] {
  return (actor.countries ?? []).map((country) =>
    country.code && ANGLOPHONE.has(country.code) ? 'anglophone' : (country.code ?? country.name),
  )
}

/**
 * Who the target is drawn from. In easy mode, people from the start's sphere: linking a
 * French actor to a Hollywood one is hard even with prolific actors.
 */
export function targetPool(pool: readonly Actor[], start: Actor, mode: Mode): Actor[] {
  if (mode !== 'easy') return [...pool]
  const own = new Set(spheres(start))
  const near = pool.filter(
    (actor) => actor.id !== start.id && spheres(actor).some((sphere) => own.has(sphere)),
  )
  return near.length >= MIN_SPHERE ? near : [...pool]
}

function shuffle<T>(items: readonly T[], random: Random): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j] as T, copy[i] as T]
  }
  return copy
}

export function pickProposals<T>(pool: readonly T[], random: Random, count = 3): T[] {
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

export function newGame(start: Person, target: Person, mode: Mode, now: number): Game {
  return {
    mode,
    start,
    target,
    steps: [],
    rejected: [],
    helps: { films: 0, cast: 0, target: 0 },
    bought: [],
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
      game: { ...game, rejected: [...game.rejected, film] },
      refusal: `${filmLabel(film)} refusé : ${reason}.`,
    }
  }
  const repeat = game.steps.some((step) => step.film.id === film.id)
  const won = cast.some((person) => person.id === game.target.id)
  return {
    game: {
      ...game,
      steps: [...game.steps, { film, cast, links, repeat }],
      bought: game.bought.filter((help) => !LINK_HELPS.includes(help)),
      outcome: won ? 'won' : 'playing',
      endedAt: won ? now : null,
    },
    refusal: null,
  }
}

/** Paid for once per link of the chain, or once per game for the target's films */
export function buyHelp(game: Game, help: Help): Game {
  if (game.bought.includes(help)) return game
  return {
    ...game,
    helps: { ...game.helps, [help]: game.helps[help] + 1 },
    bought: [...game.bought, help],
  }
}

/** Filmographies asked at once, not to flood the API with a big cast */
const HINT_BATCH = 8

/**
 * Every film that can come next: the start's films, then those of anyone in the last film.
 * Each filmography is sorted best known first, so taking them in turns keeps famous films on top.
 */
export async function validFilms(
  game: Game,
  fetchFilms: (id: number) => Promise<PersonFilms>,
): Promise<Film[]> {
  const last = game.steps.at(-1)
  const people = last?.cast ?? [game.start]
  const lists: Film[][] = []
  for (let i = 0; i < people.length; i += HINT_BATCH) {
    const batch = people.slice(i, i + HINT_BATCH).map((person) => fetchFilms(person.id))
    for (const result of await Promise.allSettled(batch)) {
      if (result.status === 'fulfilled') lists.push(result.value.films)
    }
  }
  if (lists.length === 0) throw new Error('No filmography available')
  const seen = new Map<number, Film | null>()
  // Every actor of the last film played in it: offering it again would make no progress
  if (last) seen.set(last.film.id, null)
  const longest = Math.max(...lists.map((films) => films.length))
  for (let rank = 0; rank < longest; rank++) {
    for (const films of lists) {
      const film = films[rank]
      if (film && !seen.has(film.id)) seen.set(film.id, film)
    }
  }
  return [...seen.values()].filter((film) => film !== null)
}

export function giveUp(game: Game, now: number): Game {
  return { ...game, outcome: 'gave-up', endedAt: now }
}

export function repeats(game: Game): number {
  return game.steps.filter((step) => step.repeat).length
}

/** Oldest first, films without a year at the end */
export function byYear(films: readonly Film[]): Film[] {
  return [...films].sort((a, b) => (a.year ?? '9999').localeCompare(b.year ?? '9999'))
}

export function filmLabel(film: Film): string {
  return film.year ? `${film.title} (${film.year})` : film.title
}
