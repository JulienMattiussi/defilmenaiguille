import { counted, plural } from '@/lib/format.ts'
import { repeats, type Game, type Help } from '@/lib/game.ts'

/** The lower the better: every film costs, refused and repeated films cost more */
const FILM_POINTS = { easy: 2, hard: 1 }
const REPEAT_POINTS = 1
const BIN_POINTS = 3
/** Seeing the valid films does more of the work than seeing the cast */
export const HELP_POINTS: Record<Help, number> = { films: 2, cast: 1 }

export interface ScoreLine {
  label: string
  count: number
  each: number
  points: number
}

export function scoreLines(game: Game): ScoreLine[] {
  const films = game.steps.length
  const doubles = repeats(game)
  const binned = game.rejected.length
  return [
    {
      label: `${counted(films, 'film')} dans la frise`,
      count: films,
      each: FILM_POINTS[game.mode],
    },
    { label: counted(doubles, 'doublon'), count: doubles, each: REPEAT_POINTS },
    { label: `${counted(binned, 'film')} à la corbeille`, count: binned, each: BIN_POINTS },
    {
      label: `${counted(game.helps.films, 'liste')} de films valides ${plural(game.helps.films, 'utilisée')}`,
      count: game.helps.films,
      each: HELP_POINTS.films,
    },
    {
      label: `${counted(game.helps.cast, 'distribution')} ${plural(game.helps.cast, 'consultée')}`,
      count: game.helps.cast,
      each: HELP_POINTS.cast,
    },
  ].map((line) => ({ ...line, points: line.count * line.each }))
}

export function score(game: Game): number {
  return scoreLines(game).reduce((sum, line) => sum + line.points, 0)
}
