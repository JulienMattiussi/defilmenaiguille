import { counted, de } from '@/lib/format.ts'
import { MODE_LABELS, type Game } from '@/lib/game.ts'
import { score } from '@/lib/score.ts'

export function shareText(game: Game, url: string): string {
  const chain = game.steps.map((step) => step.film.title).join(' → ')
  const points = counted(score(game), 'point')
  return [
    `De film en aiguille (${MODE_LABELS[game.mode].toLowerCase()}) : ${de(game.start.name)} à ${game.target.name} en ${counted(game.steps.length, 'film')}, ${points}.`,
    chain,
    url,
  ].join('\n')
}
