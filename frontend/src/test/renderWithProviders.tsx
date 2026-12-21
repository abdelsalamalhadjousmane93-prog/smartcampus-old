import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../context/AuthProvider'
import { I18nProvider } from '../i18n/I18nProvider'

interface Options {
  route?: string
  /** Language stored before rendering (default: French, like the app). */
  language?: 'fr' | 'en'
}

/** Renders a component with router, i18n and auth providers. */
export function renderWithProviders(ui: ReactElement, { route = '/', language = 'en' }: Options = {}) {
  localStorage.setItem('smartcampus.language', language)
  return render(
    <MemoryRouter initialEntries={[route]}>
      <I18nProvider>
        <AuthProvider>{ui}</AuthProvider>
      </I18nProvider>
    </MemoryRouter>,
  )
}
