import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import * as bookingsApi from '../../api/bookingsApi'
import * as meApi from '../../api/meApi'
import { apiFailure, makeBooking, makeSummary, pageOf } from '../../test/fixtures'
import { renderWithProviders } from '../../test/renderWithProviders'
import StudentBookingsPage from './StudentBookingsPage'

function setup() {
  vi.spyOn(meApi, 'fetchMySummary').mockResolvedValue(makeSummary())
  const upcoming = [makeBooking({ id: 1, purpose: 'Revision' })]
  const past = [makeBooking({ id: 2, purpose: 'Old session', status: 'CANCELLED' })]
  const list = vi.spyOn(bookingsApi, 'fetchMyBookings').mockImplementation(async (filters) =>
    pageOf(filters?.scope === 'PAST' ? past : upcoming),
  )
  renderWithProviders(<StudentBookingsPage />)
  return list
}

describe('StudentBookingsPage', () => {
  it('shows the upcoming bookings first', async () => {
    const list = setup()
    expect((await screen.findAllByText('Revision')).length).toBeGreaterThan(0)
    expect(list).toHaveBeenCalledWith(expect.objectContaining({ scope: 'UPCOMING', page: 0 }))
    expect(screen.getByRole('tab', { name: 'Upcoming' })).toHaveAttribute('aria-selected', 'true')
  })

  it('switches to the past bookings', async () => {
    const list = setup()
    await screen.findAllByText('Revision')
    await userEvent.click(screen.getByRole('tab', { name: 'Past' }))

    expect((await screen.findAllByText('Old session')).length).toBeGreaterThan(0)
    expect(list).toHaveBeenLastCalledWith(expect.objectContaining({ scope: 'PAST' }))
    expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument()
  })

  it('invites the student to find a room when nothing is upcoming', async () => {
    vi.spyOn(meApi, 'fetchMySummary').mockResolvedValue(makeSummary())
    vi.spyOn(bookingsApi, 'fetchMyBookings').mockResolvedValue(pageOf([]))
    renderWithProviders(<StudentBookingsPage />)
    expect(await screen.findByText('You have no upcoming booking.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Find a room' })).toHaveAttribute('href', '/app/student/rooms')
  })

  it('does not offer cancellation less than one hour before the start', async () => {
    vi.spyOn(meApi, 'fetchMySummary').mockResolvedValue(makeSummary())
    const soon = new Date(Date.now() + 30 * 60_000)
    vi.spyOn(bookingsApi, 'fetchMyBookings').mockResolvedValue(
      pageOf([makeBooking({ purpose: 'Starting soon', startTime: soon.toISOString(), endTime: new Date(soon.getTime() + 3_600_000).toISOString() })]),
    )
    renderWithProviders(<StudentBookingsPage />)
    await screen.findAllByText('Starting soon')
    expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument()
  })

  it('cancels after confirmation', async () => {
    setup()
    const cancel = vi.spyOn(bookingsApi, 'cancelBooking').mockResolvedValue(makeBooking({ status: 'CANCELLED' }))
    await screen.findAllByText('Revision')

    await userEvent.click(screen.getAllByRole('button', { name: 'Cancel' })[0])
    const dialog = await screen.findByRole('alertdialog')
    expect(cancel).not.toHaveBeenCalled()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Yes, cancel it' }))

    await waitFor(() => expect(cancel).toHaveBeenCalledWith(1))
    expect(await screen.findByText('The booking has been cancelled.')).toBeInTheDocument()
  })

  it('shows why a cancellation was refused', async () => {
    setup()
    vi.spyOn(bookingsApi, 'cancelBooking').mockRejectedValue(apiFailure(422, 'BOOKING_CANCEL_TOO_LATE'))
    await screen.findAllByText('Revision')
    await userEvent.click(screen.getAllByRole('button', { name: 'Cancel' })[0])
    await userEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Yes, cancel it' }))
    expect(await screen.findByText(/too late to cancel/)).toBeInTheDocument()
  })

  it('exports the calendar', async () => {
    setup()
    const download = vi.spyOn(meApi, 'downloadCalendar').mockResolvedValue()
    await screen.findAllByText('Revision')
    await userEvent.click(screen.getByRole('button', { name: 'Add to my calendar (.ics)' }))
    await waitFor(() => expect(download).toHaveBeenCalled())
  })
})
