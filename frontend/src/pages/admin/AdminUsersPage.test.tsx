import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import * as adminApi from '../../api/adminApi'
import { makeAdminUser, pageOf, signInAs } from '../../test/fixtures'
import { renderWithProviders } from '../../test/renderWithProviders'
import AdminUsersPage from './AdminUsersPage'

function setup() {
  signInAs('ADMIN') // the signed-in user has id 2
  const me = makeAdminUser({ id: 2, firstName: 'Staff', lastName: 'Demo', email: 'staff@usms.ac.ma', role: 'ADMIN' })
  const sara = makeAdminUser()
  const locked = makeAdminUser({ id: 6, firstName: 'Omar', lastName: 'Idrissi', email: 'omar@usms.ac.ma', locked: true })
  vi.spyOn(adminApi, 'fetchAdminUsers').mockResolvedValue(pageOf([me, sara, locked]))
  renderWithProviders(<AdminUsersPage />)
}

describe('AdminUsersPage', () => {
  it('prevents an administrator from changing or deactivating their own account', async () => {
    setup()
    await screen.findByText('sara@usms.ac.ma')
    expect(screen.getByLabelText('Role staff@usms.ac.ma')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Deactivate staff@usms.ac.ma' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Deactivate sara@usms.ac.ma' })).toBeEnabled()
  })

  it('changes a role after confirmation', async () => {
    setup()
    const change = vi.spyOn(adminApi, 'changeUserRole').mockResolvedValue(makeAdminUser({ role: 'STAFF' }))
    await screen.findByText('sara@usms.ac.ma')

    await userEvent.selectOptions(screen.getByLabelText('Role sara@usms.ac.ma'), 'STAFF')
    const dialog = await screen.findByRole('alertdialog')
    expect(within(dialog).getByText(/Student → Staff/)).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Confirm' }))

    await waitFor(() => expect(change).toHaveBeenCalledWith(5, 'STAFF'))
    expect(await screen.findByText('Role updated.')).toBeInTheDocument()
  })

  it('deactivates an account after confirmation', async () => {
    setup()
    const status = vi.spyOn(adminApi, 'setUserActive').mockResolvedValue(makeAdminUser({ active: false }))
    await screen.findByText('sara@usms.ac.ma')

    await userEvent.click(screen.getByRole('button', { name: 'Deactivate sara@usms.ac.ma' }))
    await userEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Confirm' }))

    await waitFor(() => expect(status).toHaveBeenCalledWith(5, false))
  })

  it('unlocks a locked account', async () => {
    setup()
    const unlock = vi.spyOn(adminApi, 'unlockUser').mockResolvedValue(makeAdminUser({ id: 6 }))
    await screen.findByText('omar@usms.ac.ma')

    await userEvent.click(screen.getByRole('button', { name: 'Unlock' }))

    await waitFor(() => expect(unlock).toHaveBeenCalledWith(6))
    expect(await screen.findByText('Account unlocked.')).toBeInTheDocument()
  })
})
