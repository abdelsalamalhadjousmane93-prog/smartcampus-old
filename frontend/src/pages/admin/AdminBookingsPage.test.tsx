import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import * as adminApi from '../../api/adminApi'
import * as roomsApi from '../../api/roomsApi'
import { makeAdminBooking, makeRoom, pageOf, signInAs } from '../../test/fixtures'
import { renderWithProviders } from '../../test/renderWithProviders'
import AdminBookingsPage from './AdminBookingsPage'

function setup() {
  signInAs('ADMIN')
  vi.spyOn(roomsApi, 'searchRooms').mockResolvedValue(pageOf([makeRoom()]))
  vi.spyOn(adminApi, 'fetchAdminBookings').mockResolvedValue(
    pageOf([makeAdminBooking(), makeAdminBooking({ id: 2, status: 'CANCELLED', cancelReason: 'Room flooded', purpose: 'Old' })]),
  )
  renderWithProviders(<AdminBookingsPage />)
}

describe('AdminBookingsPage', () => {
  it('shows who booked each slot and the cancellation reason', async () => {
    setup()
    expect(await screen.findByText('Databases - lecture')).toBeInTheDocument()
    expect(screen.getAllByText(/staff@usms.ac.ma/).length).toBeGreaterThan(0)
    expect(screen.getByText('Room flooded')).toBeInTheDocument()
  })

  it('requires a reason before cancelling a booking', async () => {
    setup()
    const cancel = vi.spyOn(adminApi, 'cancelBookingAsAdmin').mockResolvedValue(makeAdminBooking({ status: 'CANCELLED' }))
    await screen.findByText('Databases - lecture')

    await userEvent.click(screen.getByRole('button', { name: 'Cancel #1' }))
    const dialog = await screen.findByRole('dialog', { name: 'Cancel this booking' })
    const confirm = within(dialog).getByRole('button', { name: 'Cancel the booking' })
    expect(confirm).toBeDisabled()

    await userEvent.type(within(dialog).getByLabelText('Reason (required)'), 'Maintenance')
    await userEvent.click(confirm)

    await waitFor(() => expect(cancel).toHaveBeenCalledWith(1, 'Maintenance'))
    expect(await screen.findByText('Booking cancelled.')).toBeInTheDocument()
  })

  it('only offers cancellation for confirmed bookings that have not ended', async () => {
    setup()
    await screen.findByText('Databases - lecture')
    expect(screen.getAllByRole('button', { name: /^Cancel #/ })).toHaveLength(1)
  })

  it('exports the filtered bookings to CSV', async () => {
    setup()
    const exportCsv = vi.spyOn(adminApi, 'downloadBookingsCsv').mockResolvedValue()
    await screen.findByText('Databases - lecture')

    await userEvent.click(screen.getByRole('button', { name: 'Export CSV' }))

    await waitFor(() => expect(exportCsv).toHaveBeenCalled())
  })
})
