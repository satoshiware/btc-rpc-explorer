import { createContext } from 'react'
import type { ThemeChoice } from './themeTypes'

export type ThemeContextValue = {
  theme: ThemeChoice
  setTheme: (t: ThemeChoice) => void
}

export const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)
