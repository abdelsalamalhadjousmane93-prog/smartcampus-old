import { createContext } from 'react'
import type { TranslationKey } from './en'

export type Language = 'fr' | 'en'

export interface I18nContextValue {
  language: Language
  setLanguage: (language: Language) => void
  t: (key: TranslationKey) => string
}

export const I18nContext = createContext<I18nContextValue | null>(null)
