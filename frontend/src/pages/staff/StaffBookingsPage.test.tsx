import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import * as bookingsApi from '../../api/bookingsApi'
import * as roomsApi from '../../api/roomsApi'
import { apiFailure, makeBooking, makeRoom, pageOf } from '../../test/fixtures'
import { renderWithProviders } from '../../test/renderWithProviders'
import StaffBookingsPage from './StaffBookingsPage'

function setup(bookings = [makeBooking(), makeBooking({ id: 2, status: 'CANCELLED', purpose: 'Old course' })]) {
  vi.spyOn(roomsApi, 'searchRooms').mockResolvedValue(pageOf([makeRoom()]))
  const list = vi.spyOn(bookingsApi, 'fetchMyBookings').mockResolvedValue(pageOf(bookings))
  renderWithProviders(<StaffBookingsPage />)
  return list
}

describe('StaffBookingsPage', () => {
  it('lists the bookings with their purpose and status', async () => {
    setup()
    expect((await screen.findAllByText('Databases - lecture')).length).toBeGreaterThan(0)
    expect(screen.getAllByText('Old course').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Confirmed', { selector: 'span' }).length).toBeGreaterThan(0)
    expect(screen.getAllByText('Cancelled', { selector: 'span' }).length).toBeGreaterThan(0)
  })

  it('offers cancellation for upcoming confirmed bookings only', async () => {
    setup()
    await screen.findAllByText('Databases - lecture')
    // one upcoming confirmed booking, rendered in the table and in the mobile list
    expect(screen.getAllByRole('button', { name: 'Cancel' })).toHaveLength(2)
  })

  it('asks for confirmation before cancelling, then cancels', async () => {
    setup()
    const cancel = vi.spyOn(bookingsApi, 'cancelBooking').mockResolvedValue(makeBooking({ status: 'CANCELLED' }))
    await screen.findAllByText('Databases - lecture')

    await userEvent.click(screen.getAllByRole('button', { name: 'Cancel' })[0])
    const dialog = await screen.findByRole('alertdialog')
    expect(within(dialog).getByText('Cancel this booking?')).toBeInTheDocument()
    expect(cancel).not.toHaveBeenCalled()

    await userEvent.click(within(dialog).getByRole('button', { name: 'Yes, cancel it' }))
    await waitFor(() => expect(cancel).toHaveBeenCalledWith(1))
    expect(await screen.findByText('The booking has been cancelled.')).toBeInTheDocument()
  })

  it('keeps the booking when the user changes their mind', async () => {
    setup()
    const cancel = vi.spyOn(bookingsApi, 'cancelBooking')
    await screen.findAllByText('Databases - lecture')

    await userEvent.click(screen.getAllByRole('button', { name: 'Cancel' })[0])
    await userEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Keep it' }))

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(cancel).not.toHaveBeenCalled()
  })

  it('explains why a cancellation was refused', async () => {
    setup()
    vi.spyOn(bookingsApi, 'cancelBooking').mockRejectedValue(apiFailure(422, 'BOOKING_CANCEL_TOO_LATE'))
    await screen.findAllByText('Databases - lecture')

    await userEvent.click(screen.getAllByRole('button', { name: 'Cancel' })[0])
    await userEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Yes, cancel it' }))

    expect(await screen.findByText(/too late to cancel/)).toBeInTheDocument()
  })

  it('sends the selected status filter to the API', async () => {
    const list = setup()
    await screen.findAllByText('Databases - lecture')

    await userEvent.selectOptions(screen.getByLabelText('Status'), 'CANCELLED')

    await waitFor(() => expect(list).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'CANCELLED', page: 0 })))
  })

  it('shows an empty state', async () => {
    setup([])
    expect(await screen.findByText('No booking found.')).toBeInTheDocument()
  })
})
