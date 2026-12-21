import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError } from 'axios'
import { Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import * as authApi from '../../api/authApi'
import { renderWithProviders } from '../../test/renderWithProviders'
import RegisterPage from './RegisterPage'

const created = { id: 5, firstName: 'Amina', lastName: 'Benali', email: 'amina@usms.ac.ma', role: 'STUDENT' as const, active: true }

function renderRegister() {
  return renderWithProviders(
    <Routes>
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<p>login page</p>} />
    </Routes>,
    { route: '/register' },
  )
}

async function fillForm(password = 'Passw0rdOK', confirmation = password) {
  await userEvent.type(screen.getByLabelText('First name'), 'Amina')
  await userEvent.type(screen.getByLabelText('Last name'), 'Benali')
  await userEvent.type(screen.getByLabelText('Institutional email'), 'amina@usms.ac.ma')
  await userEvent.type(screen.getByLabelText('Password'), password)
  await userEvent.type(screen.getByLabelText('Confirm password'), confirmation)
}

describe('RegisterPage', () => {
  it('refuses a weak password', async () => {
    renderRegister()
    await fillForm('abc')
    await userEvent.click(screen.getByRole('button', { name: 'Create my account' }))
    expect(await screen.findByText('Use at least 8 characters.')).toBeInTheDocument()
  })

  it('refuses a password without digit', async () => {
    renderRegister()
    await fillForm('OnlyLetters')
    await userEvent.click(screen.getByRole('button', { name: 'Create my account' }))
    expect(await screen.findByText('Include at least one digit.')).toBeInTheDocument()
  })

  it('refuses mismatching confirmation', async () => {
    renderRegister()
    await fillForm('Passw0rdOK', 'Passw0rdKO')
    await userEvent.click(screen.getByRole('button', { name: 'Create my account' }))
    expect(await screen.findByText('Passwords do not match.')).toBeInTheDocument()
  })

  it('registers and redirects to the login page', async () => {
    const register = vi.spyOn(authApi, 'register').mockResolvedValue(created)
    renderRegister()
    await fillForm()
    await userEvent.click(screen.getByRole('button', { name: 'Create my account' }))

    await waitFor(() => expect(screen.getByText('login page')).toBeInTheDocument())
    expect(register).toHaveBeenCalledWith({
      firstName: 'Amina',
      lastName: 'Benali',
      email: 'amina@usms.ac.ma',
      password: 'Passw0rdOK',
    })
  })

  it('shows the duplicate email error under the email field', async () => {
    vi.spyOn(authApi, 'register').mockRejectedValue(
      new AxiosError('failure', 'ERR_BAD_REQUEST', undefined, undefined, {
        status: 409,
        statusText: '',
        headers: {},
        config: { headers: {} } as never,
        data: { status: 409, code: 'EMAIL_ALREADY_REGISTERED', message: 'x', path: '/', timestamp: '', fieldErrors: [] },
      }),
    )
    renderRegister()
    await fillForm()
    await userEvent.click(screen.getByRole('button', { name: 'Create my account' }))

    expect(await screen.findByText('An account already exists with this email address.')).toBeInTheDocument()
  })
})
