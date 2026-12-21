import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError } from 'axios'
import { Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import * as authApi from '../../api/authApi'
import { renderWithProviders } from '../../test/renderWithProviders'
import LoginPage from './LoginPage'

const user = { id: 1, firstName: 'Student', lastName: 'Demo', email: 'student@usms.ac.ma', role: 'STUDENT' as const, active: true }

function renderLogin() {
  return renderWithProviders(
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/app" element={<p>dashboard reached</p>} />
    </Routes>,
    { route: '/login' },
  )
}

function failure(status: number, code: string) {
  return new AxiosError('failure', 'ERR_BAD_REQUEST', undefined, undefined, {
    status,
    statusText: '',
    headers: {},
    config: { headers: {} } as never,
    data: { status, code, message: 'x', path: '/api/auth/login', timestamp: '', fieldErrors: [] },
  })
}

describe('LoginPage', () => {
  it('shows validation messages when the form is empty', async () => {
    renderLogin()
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findAllByText('This field is required.')).toHaveLength(2)
  })

  it('rejects a malformed email', async () => {
    renderLogin()
    await userEvent.type(screen.getByLabelText('Email address'), 'not-an-email')
    await userEvent.type(screen.getByLabelText('Password'), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument()
  })

  it('signs in and goes to the dashboard', async () => {
    const login = vi.spyOn(authApi, 'login').mockResolvedValue({ accessToken: 'jwt', tokenType: 'Bearer', expiresIn: 7200, user })
    renderLogin()
    await userEvent.type(screen.getByLabelText('Email address'), 'student@usms.ac.ma')
    await userEvent.type(screen.getByLabelText('Password'), 'SmartCampus2026')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() => expect(screen.getByText('dashboard reached')).toBeInTheDocument())
    expect(login).toHaveBeenCalledWith('student@usms.ac.ma', 'SmartCampus2026')
  })

  it('shows the backend error when credentials are wrong', async () => {
    vi.spyOn(authApi, 'login').mockRejectedValue(failure(401, 'INVALID_CREDENTIALS'))
    renderLogin()
    await userEvent.type(screen.getByLabelText('Email address'), 'student@usms.ac.ma')
    await userEvent.type(screen.getByLabelText('Password'), 'wrong-pass1')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.')
  })

  it('shows the lock message when the account is locked', async () => {
    vi.spyOn(authApi, 'login').mockRejectedValue(failure(423, 'ACCOUNT_LOCKED'))
    renderLogin()
    await userEvent.type(screen.getByLabelText('Email address'), 'student@usms.ac.ma')
    await userEvent.type(screen.getByLabelText('Password'), 'wrong-pass1')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('temporarily locked')
  })

  it('toggles password visibility', async () => {
    renderLogin()
    const input = screen.getByLabelText('Password')
    expect(input).toHaveAttribute('type', 'password')
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(input).toHaveAttribute('type', 'text')
  })
})
