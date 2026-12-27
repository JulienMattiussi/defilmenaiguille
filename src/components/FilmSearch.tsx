import { useEffect, useId, useState, type KeyboardEvent, type ReactNode } from 'react'
import { normalize } from '@/lib/format.ts'
import { byYear } from '@/lib/game.ts'
import type { Film } from '@/lib/types.ts'

const MIN_LENGTH = 2
const DEBOUNCE_MS = 250
/** A whole filmography can be long: typing narrows it */
const MAX_CHOICES = 60

/**
 * Title input with TMDB suggestions; the year tells homonyms apart.
 * Given `choices`, it suggests only among them, even before anything is typed.
 */
export function FilmSearch({
  label,
  search,
  onPick,
  busy,
  status,
  choices,
}: {
  label: ReactNode
  search: (query: string, signal: AbortSignal) => Promise<Film[]>
  onPick: (film: Film) => Promise<boolean>
  busy: boolean
  /** Shown right under the input, where the eye is after a pick */
  status: ReactNode
  choices?: Film[] | null
}) {
  const id = useId()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<{ query: string; films: Film[] }>({ query: '', films: [] })
  const [active, setActive] = useState(0)
  /** Closed after a pick, so the verdict is not hidden behind the suggestions */
  const [open, setOpen] = useState(true)
  const trimmed = query.trim()
  const films = !open
    ? []
    : choices
      ? matching(choices, trimmed)
      : trimmed.length >= MIN_LENGTH && results.query === trimmed
        ? results.films
        : []

  useEffect(() => {
    if (choices || trimmed.length < MIN_LENGTH) return
    const controller = new AbortController()
    const timer = setTimeout(() => {
      search(trimmed, controller.signal)
        .then((found) => {
          setResults({ query: trimmed, films: found })
          setActive(0)
        })
        .catch(() => {})
    }, DEBOUNCE_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [trimmed, search, choices])

  async function pick(film: Film | undefined) {
    if (!film || busy) return
    setOpen(false)
    if (await onPick(film)) setQuery('')
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) return setOpen(true)
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((current) => (current + step + films.length) % Math.max(films.length, 1))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      void pick(films[active])
    } else if (event.key === 'Escape') {
      setQuery('')
    }
  }

  const listId = `${id}-list`
  return (
    <div className="flex flex-col gap-2.5">
      <label htmlFor={id} className="text-[15px] text-muted">
        {label}
      </label>
      <input
        id={id}
        type="text"
        role="combobox"
        aria-expanded={films.length > 0}
        aria-controls={listId}
        aria-activedescendant={films.length > 0 ? `${id}-${active}` : undefined}
        aria-busy={busy}
        autoComplete="off"
        autoFocus
        value={query}
        onClick={() => setOpen(true)}
        onChange={(event) => {
          setQuery(event.target.value)
          setActive(0)
          setOpen(true)
        }}
        onKeyDown={onKeyDown}
        placeholder="Titre du film"
        className="box-border h-14 w-full rounded-xl border-2 border-line-strong bg-surface px-5 font-[inherit] text-lg text-text outline-none placeholder:text-faint focus:border-start"
      />
      <p role="status" className="m-0 min-h-5 text-sm text-error">
        {status}
      </p>
      {films.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Suggestions"
          className="m-0 flex max-h-[360px] list-none flex-col overflow-y-auto rounded-xl border border-line-strong bg-surface p-1.5"
        >
          {films.map((film, index) => (
            <li
              key={film.id}
              id={`${id}-${index}`}
              role="option"
              aria-selected={index === active}
              onMouseEnter={() => setActive(index)}
              onMouseDown={(event) => {
                event.preventDefault()
                void pick(film)
              }}
              className={`flex cursor-pointer justify-between gap-3 rounded-lg px-3.5 py-3 ${index === active ? 'bg-line font-semibold' : ''}`}
            >
              <span>{film.title}</span>
              <span className="font-normal text-muted">{film.year ?? ''}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function matching(choices: Film[], query: string): Film[] {
  const words = normalize(query).split(/\s+/).filter(Boolean)
  // The best known matches, shown in release order
  return byYear(
    choices
      .filter((film) => {
        const title = normalize(film.title)
        return words.every((word) => title.includes(word))
      })
      .slice(0, MAX_CHOICES),
  )
}
