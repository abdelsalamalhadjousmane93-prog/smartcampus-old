import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../context/AuthProvider'
import { I18nProvider } from '../i18n/I18nProvider'

interface Options {
  route?: string
  /** Language stored before rendering (default: English, to keep assertions readable). */
  language?: 'fr' | 'en'
}

/** Renders a component with router, query client, i18n and auth providers. */
export function renderWithProviders(ui: ReactElement, { route = '/', language = 'en' }: Options = {}) {
  localStorage.setItem('smartcampus.language', language)
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } })
  return render(
    <MemoryRouter initialEntries={[route]}>
      <QueryClientProvider client={queryClient}>
        <I18nProvider>
          <AuthProvider>{ui}</AuthProvider>
        </I18nProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  )
}
