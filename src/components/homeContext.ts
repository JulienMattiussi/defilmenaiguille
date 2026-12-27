import { createContext } from 'react'

/** What the title in the header does: back to the home page, asking first mid-game */
export const HomeContext = createContext<() => void>(() => {})
