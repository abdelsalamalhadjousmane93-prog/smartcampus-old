import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { saveSession } from '../lib/authStorage'
import { renderWithProviders } from '../test/renderWithProviders'
import { ProtectedRoute } from './ProtectedRoute'

function renderRoutes(route: string) {
  return renderWithProviders(
    <Routes>
      <Route path="/login" element={<p>login page</p>} />
      <Route path="/app" element={<p>dashboard</p>} />
      <Route element={<ProtectedRoute />}>
        <Route path="/private" element={<p>private page</p>} />
      </Route>
      <Route element={<ProtectedRoute roles={['ADMIN']} />}>
        <Route path="/admin" element={<p>admin page</p>} />
      </Route>
    </Routes>,
    { route },
  )
}

function signInAs(role: 'STUDENT' | 'ADMIN') {
  saveSession({
    token: 'jwt',
    expiresAt: Date.now() + 60_000,
    user: { id: 1, firstName: 'A', lastName: 'B', email: 'a@usms.ac.ma', role, active: true },
  })
}

describe('ProtectedRoute', () => {
  it('redirects visitors to the login page', () => {
    renderRoutes('/private')
    expect(screen.getByText('login page')).toBeInTheDocument()
  })

  it('lets a signed-in user through', () => {
    signInAs('STUDENT')
    renderRoutes('/private')
    expect(screen.getByText('private page')).toBeInTheDocument()
  })

  it('sends a user without the required role back to the dashboard', () => {
    signInAs('STUDENT')
    renderRoutes('/admin')
    expect(screen.getByText('dashboard')).toBeInTheDocument()
  })

  it('allows the required role', () => {
    signInAs('ADMIN')
    renderRoutes('/admin')
    expect(screen.getByText('admin page')).toBeInTheDocument()
  })
})
