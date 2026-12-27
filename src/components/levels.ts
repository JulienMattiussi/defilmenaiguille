import type { Mode } from '@/lib/game.ts'

/** One color per level, from the level cards to the badge in the header */
export const LEVEL_TONES: Record<Mode, { text: string; border: string }> = {
  easy: { text: 'text-goal', border: 'border-goal' },
  medium: { text: 'text-start', border: 'border-start' },
  hard: { text: 'text-error', border: 'border-error' },
}
