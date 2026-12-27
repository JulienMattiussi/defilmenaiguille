import { useEffect, useState } from 'react'
import { Avatar } from '@/components/Avatar.tsx'
import { Main, Pill } from '@/components/Layout.tsx'
import { de } from '@/lib/format.ts'
import type { Person, PersonFilms } from '@/lib/types.ts'

const KNOWN_FOR = 3

export function ChooseScreen({
  proposals,
  fetchFilms,
  onChoose,
  onReroll,
}: {
  proposals: Person[]
  fetchFilms: (id: number) => Promise<PersonFilms>
  onChoose: (person: Person) => void
  onReroll: () => void
}) {
  return (
    <Main>
      <div className="flex max-w-[680px] flex-col gap-3">
        <p className="m-0 text-sm font-semibold tracking-[0.12em] text-start uppercase">
          Nouvelle partie
        </p>
        <h1 className="m-0 font-display text-4xl leading-[1.05] font-bold sm:text-[52px]">
          Avec qui commences-tu&nbsp;?
        </h1>
        <p className="m-0 text-lg leading-normal text-muted">
          Choisis ton acteur ou ton actrice de départ. Le jeu te désignera ensuite quelqu'un à
          rejoindre, de film en film.
        </p>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-6">
        {proposals.map((person) => (
          <Card
            key={person.id}
            person={person}
            fetchFilms={fetchFilms}
            onChoose={() => onChoose(person)}
          />
        ))}
      </div>
      <Pill onClick={onReroll} className="self-start">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 4v6h6M20 20v-6h-6" />
          <path d="M20 10a8 8 0 0 0-14.5-4.5L4 10M4 14a8 8 0 0 0 14.5 4.5L20 14" />
        </svg>
        Trois autres
      </Pill>
    </Main>
  )
}

function Card({
  person,
  fetchFilms,
  onChoose,
}: {
  person: Person
  fetchFilms: (id: number) => Promise<PersonFilms>
  onChoose: () => void
}) {
  const knownFor = useKnownFor(person.id, fetchFilms)
  return (
    <button
      type="button"
      onClick={onChoose}
      className="flex cursor-pointer flex-col gap-5 rounded-2xl border border-line bg-surface p-7 text-left text-text hover:border-start focus-visible:border-start"
    >
      <Avatar person={person} size={96} />
      <div className="flex flex-col gap-1.5">
        <span className="font-display text-[26px] font-bold">{person.name}</span>
        <span className="min-h-[1.5em] text-[15px] text-muted">{knownFor}</span>
      </div>
      <span className="mt-auto text-[15px] font-semibold text-start">
        Partir {de(person.name)} →
      </span>
    </button>
  )
}

function useKnownFor(id: number, fetchFilms: (id: number) => Promise<PersonFilms>): string {
  const [knownFor, setKnownFor] = useState<{ id: number; text: string } | null>(null)
  useEffect(() => {
    let live = true
    fetchFilms(id)
      .then((person) => {
        const titles = person.films.slice(0, KNOWN_FOR).map((film) => film.title)
        if (live) setKnownFor({ id, text: titles.join(', ') })
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [id, fetchFilms])
  return knownFor?.id === id ? knownFor.text : ''
}
