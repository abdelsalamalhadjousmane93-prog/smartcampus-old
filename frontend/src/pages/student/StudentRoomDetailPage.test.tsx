import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import * as bookingsApi from '../../api/bookingsApi'
import * as meApi from '../../api/meApi'
import * as roomsApi from '../../api/roomsApi'
import { addDays, toDateInput, toInstant } from '../../lib/dates'
import { apiFailure, emptyAvailability, makeBooking, makeRoom, makeSummary } from '../../test/fixtures'
import { renderWithProviders } from '../../test/renderWithProviders'
import StudentRoomDetailPage from './StudentRoomDetailPage'

const tomorrow = toDateInput(addDays(new Date(), 1))

function setup(room = makeRoom({ id: 5, name: 'Study Room 1', type: 'STUDY_ROOM', capacity: 8 }), summary = makeSummary(), search = '') {
  vi.spyOn(meApi, 'fetchMySummary').mockResolvedValue(summary)
  vi.spyOn(roomsApi, 'fetchRoom').mockResolvedValue(room)
  vi.spyOn(roomsApi, 'fetchAvailability').mockResolvedValue(emptyAvailability(room.id, tomorrow))
  renderWithProviders(
    <Routes>
      <Route path="/app/student/rooms/:id" element={<StudentRoomDetailPage />} />
    </Routes>,
    { route: `/app/student/rooms/${room.id}${search}` },
  )
}

function setTimes(start: string, end: string) {
  fireEvent.change(screen.getByLabelText('Start time'), { target: { value: start } })
  fireEvent.change(screen.getByLabelText('End time'), { target: { value: end } })
}

describe('StudentRoomDetailPage', () => {
  it('shows the room, its availability and the booking rules', async () => {
    setup()
    expect(await screen.findByRole('heading', { name: 'Study Room 1' })).toBeInTheDocument()
    expect(await screen.findByText('No booking yet: the room is free all day.')).toBeInTheDocument()
    expect(await screen.findByText('You can book: Study room, Lab.')).toBeInTheDocument()
    expect(screen.getByText('1 / 3 bookings used')).toBeInTheDocument()
  })

  it('offers neither recurrence nor a room selector, and the purpose is optional', async () => {
    setup()
    await screen.findByLabelText('Start time')
    expect(screen.queryByLabelText('Repeat every week')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Room')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Purpose (optional)')).toBeInTheDocument()
  })

  it('refuses a booking longer than the student maximum', async () => {
    setup()
    await screen.findByLabelText('Start time')
    setTimes('08:00', '11:00')
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }))
    expect(await screen.findByText('This duration exceeds the maximum allowed for your role.')).toBeInTheDocument()
  })

  it('books without a purpose', async () => {
    const create = vi.spyOn(bookingsApi, 'createBooking').mockResolvedValue(makeBooking())
    setup()
    await screen.findByLabelText('Start time')
    setTimes('10:00', '11:30')
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }))

    expect(await screen.findByText('Your booking is confirmed.')).toBeInTheDocument()
    expect(create).toHaveBeenCalledWith({
      roomId: 5,
      startTime: toInstant(tomorrow, '10:00'),
      endTime: toInstant(tomorrow, '11:30'),
      purpose: '',
    })
    expect(screen.getByRole('link', { name: 'View my bookings' })).toHaveAttribute('href', '/app/student/bookings')
  })

  it('explains that the booking limit is reached', async () => {
    vi.spyOn(bookingsApi, 'createBooking').mockRejectedValue(apiFailure(422, 'BOOKING_LIMIT_REACHED'))
    setup()
    await screen.findByLabelText('Start time')
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('maximum number of upcoming bookings')
  })

  it('warns when the quota is already used up', async () => {
    setup(undefined, makeSummary({ upcomingBookings: 3, remainingBookings: 0 }))
    expect(await screen.findByText(/already have 3 upcoming bookings/)).toBeInTheDocument()
  })

  it('preselects the slot suggested by the "free now" shortcut', async () => {
    setup(undefined, makeSummary(), `?date=${tomorrow}&start=14:15&end=15:15`)
    expect(await screen.findByLabelText('Start time')).toHaveValue('14:15')
    expect(screen.getByLabelText('End time')).toHaveValue('15:15')
    expect(screen.getByLabelText('Date')).toHaveValue(tomorrow)
  })

  it('only shows the availability of a room reserved for staff', async () => {
    setup(makeRoom({ id: 7, name: 'Amphitheater 1', type: 'AMPHITHEATER' }))
    expect(await screen.findByText(/cannot book this type of room, but you can check/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Confirm booking' })).not.toBeInTheDocument()
    expect(await screen.findByText('No booking yet: the room is free all day.')).toBeInTheDocument()
  })

  it('shows an error when the room does not exist', async () => {
    vi.spyOn(meApi, 'fetchMySummary').mockResolvedValue(makeSummary())
    vi.spyOn(roomsApi, 'fetchRoom').mockRejectedValue(apiFailure(404, 'ROOM_NOT_FOUND'))
    renderWithProviders(
      <Routes>
        <Route path="/app/student/rooms/:id" element={<StudentRoomDetailPage />} />
      </Routes>,
      { route: '/app/student/rooms/99' },
    )
    expect(await screen.findByRole('alert')).toBeInTheDocument()
  })
})
