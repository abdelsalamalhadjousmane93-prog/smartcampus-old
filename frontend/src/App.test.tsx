import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'
import { signInAs } from './test/fixtures'
import { renderWithProviders } from './test/renderWithProviders'

describe('public site', () => {
  it('renders the home page with its header and footer', () => {
    renderWithProviders(<App />, { route: '/' })
    expect(screen.getByRole('heading', { level: 1, name: 'Find and book your campus space in seconds' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Sign in' }).length).toBeGreaterThan(0)
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })

  it('navigates to the about page', async () => {
    renderWithProviders(<App />, { route: '/' })
    await userEvent.click(screen.getAllByRole('link', { name: 'About us' })[0])
    expect(await screen.findByRole('heading', { level: 1, name: 'About SmartCampus' })).toBeInTheDocument()
  })

  it('switches the interface to French', async () => {
    renderWithProviders(<App />, { route: '/' })
    await userEvent.click(screen.getByRole('button', { name: 'fr' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Trouvez et réservez votre salle en quelques secondes' })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('fr')
  })

  it('shows the not found page for unknown routes', () => {
    renderWithProviders(<App />, { route: '/does-not-exist' })
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument()
  })

  it('redirects a visitor away from the private area', () => {
    renderWithProviders(<App />, { route: '/app' })
    expect(screen.getByRole('heading', { level: 1, name: 'Welcome back' })).toBeInTheDocument()
  })
})

describe('staff space routing', () => {
  it('shows the staff quick actions on the dashboard', async () => {
    signInAs('STAFF')
    renderWithProviders(<App />, { route: '/app' })
    expect(await screen.findByRole('heading', { name: 'Quick actions' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /Weekly schedule/ }).length).toBeGreaterThan(0)
  })

  it('keeps students out of the staff pages', async () => {
    signInAs('STUDENT')
    renderWithProviders(<App />, { route: '/app/staff/rooms' })
    expect(await screen.findByRole('heading', { level: 1, name: /Welcome/ })).toBeInTheDocument()
  })
})
