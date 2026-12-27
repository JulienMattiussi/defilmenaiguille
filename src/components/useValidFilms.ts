import { useEffect, useState } from 'react'
import { getPersonFilms } from '@/lib/api.ts'
import { validFilms, type Game } from '@/lib/game.ts'
import type { Film } from '@/lib/types.ts'

export type ValidFilms = { films: Film[] | null; failed: boolean }

/** The films that can come next, once paid for, for the current link of the chain */
export function useValidFilms(game: Game): ValidFilms {
  const [found, setFound] = useState<{ link: number; films: Film[] | null } | null>(null)
  const link = game.steps.length
  const hinted = game.bought.includes('films')
  const current = hinted && found?.link === link ? found : null

  useEffect(() => {
    if (!hinted) return
    let live = true
    validFilms(game, getPersonFilms)
      .then((films) => live && setFound({ link, films }))
      .catch(() => live && setFound({ link, films: null }))
    return () => {
      live = false
    }
    // Only a new link of the chain changes the valid films
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hinted, link])

  return { films: current?.films ?? null, failed: current !== null && current.films === null }
}
