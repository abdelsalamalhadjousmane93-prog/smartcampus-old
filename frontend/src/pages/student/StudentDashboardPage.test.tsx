import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as bookingsApi from '../../api/bookingsApi'
import * as meApi from '../../api/meApi'
import { makeBooking, makeFreeRoom, makeSummary, signInAs } from '../../test/fixtures'
import { renderWithProviders } from '../../test/renderWithProviders'
import StudentDashboardPage from './StudentDashboardPage'

beforeEach(() => signInAs('STUDENT'))

describe('StudentDashboardPage', () => {
  it('shows the quota, the monthly activity and the next bookings', async () => {
    vi.spyOn(meApi, 'fetchMySummary').mockResolvedValue(makeSummary())
    vi.spyOn(meApi, 'fetchFreeRooms').mockResolvedValue({ campusOpen: true, closesAt: null, rooms: [] })
    renderWithProviders(<StudentDashboardPage />)

    expect(await screen.findByText('1 / 3')).toBeInTheDocument()
    expect(screen.getByRole('meter', { name: 'Upcoming bookings' })).toHaveAttribute('aria-valuenow', '1')
    expect(screen.getByText('You can still make 2 booking(s).')).toBeInTheDocument()
    expect(screen.getByText('7.5 h')).toBeInTheDocument()
    expect(screen.getByText('Study Room 1')).toBeInTheDocument()
  })

  it('tells the student when the quota is reached', async () => {
    vi.spyOn(meApi, 'fetchMySummary').mockResolvedValue(makeSummary({ upcomingBookings: 3, remainingBookings: 0 }))
    vi.spyOn(meApi, 'fetchFreeRooms').mockResolvedValue({ campusOpen: true, closesAt: null, rooms: [] })
    renderWithProviders(<StudentDashboardPage />)
    expect(await screen.findByText('Quota reached: cancel a booking to make a new one.')).toBeInTheDocument()
  })

  it('lists the rooms free right now with a booking shortcut', async () => {
    vi.spyOn(meApi, 'fetchMySummary').mockResolvedValue(makeSummary())
    vi.spyOn(meApi, 'fetchFreeRooms').mockResolvedValue({ campusOpen: true, closesAt: null, rooms: [makeFreeRoom()] })
    renderWithProviders(<StudentDashboardPage />)

    const link = await screen.findByRole('link', { name: /Book this room/ })
    expect(link.getAttribute('href')).toMatch(/^\/app\/student\/rooms\/5(\?date=\d{4}-\d{2}-\d{2}&start=\d{2}:\d{2}&end=\d{2}:\d{2})?$/)
    expect(screen.getByText(/Free until/)).toBeInTheDocument()
  })

  it('explains that the campus is closed', async () => {
    vi.spyOn(meApi, 'fetchMySummary').mockResolvedValue(makeSummary())
    vi.spyOn(meApi, 'fetchFreeRooms').mockResolvedValue({ campusOpen: false, closesAt: null, rooms: [] })
    renderWithProviders(<StudentDashboardPage />)
    expect(await screen.findByText(/The campus is closed/)).toBeInTheDocument()
  })

  it('cancels a next booking after confirmation', async () => {
    vi.spyOn(meApi, 'fetchMySummary').mockResolvedValue(makeSummary())
    vi.spyOn(meApi, 'fetchFreeRooms').mockResolvedValue({ campusOpen: true, closesAt: null, rooms: [] })
    const cancel = vi.spyOn(bookingsApi, 'cancelBooking').mockResolvedValue(makeBooking({ status: 'CANCELLED' }))
    renderWithProviders(<StudentDashboardPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }))
    await userEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Yes, cancel it' }))
    expect(cancel).toHaveBeenCalledWith(11)
    expect(await screen.findByText('The booking has been cancelled.')).toBeInTheDocument()
  })

  it('shows an empty state without upcoming bookings', async () => {
    vi.spyOn(meApi, 'fetchMySummary').mockResolvedValue(makeSummary({ nextBookings: [], upcomingBookings: 0, remainingBookings: 3 }))
    vi.spyOn(meApi, 'fetchFreeRooms').mockResolvedValue({ campusOpen: true, closesAt: null, rooms: [] })
    renderWithProviders(<StudentDashboardPage />)
    expect(await screen.findByText('You have no upcoming booking.')).toBeInTheDocument()
  })
})
