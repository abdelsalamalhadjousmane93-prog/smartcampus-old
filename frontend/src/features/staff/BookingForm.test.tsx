import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import * as bookingsApi from '../../api/bookingsApi'
import * as roomsApi from '../../api/roomsApi'
import { toDateInput, addDays, toInstant } from '../../lib/dates'
import { apiFailure, emptyAvailability, makeBooking, makeRoom } from '../../test/fixtures'
import { renderWithProviders } from '../../test/renderWithProviders'
import { BookingForm } from './BookingForm'

const rooms = [makeRoom(), makeRoom({ id: 2, name: 'Classroom A101', type: 'CLASSROOM', capacity: 40 })]
const tomorrow = toDateInput(addDays(new Date(), 1))

function renderForm() {
  vi.spyOn(roomsApi, 'fetchAvailability').mockResolvedValue(emptyAvailability(1, tomorrow))
  return renderWithProviders(<BookingForm rooms={rooms} initialRoomId={1} />)
}

function setTimes(start: string, end: string) {
  fireEvent.change(screen.getByLabelText('Start time'), { target: { value: start } })
  fireEvent.change(screen.getByLabelText('End time'), { target: { value: end } })
}

describe('BookingForm', () => {
  it('preselects the requested room and shows its availability', async () => {
    renderForm()
    expect(screen.getByLabelText('Room')).toHaveValue('1')
    expect(await screen.findByText('No booking yet: the room is free all day.')).toBeInTheDocument()
  })

  it('requires a purpose', async () => {
    renderForm()
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }))
    expect(await screen.findByText('This field is required.')).toBeInTheDocument()
  })

  it('refuses an end time before the start time', async () => {
    renderForm()
    setTimes('14:00', '12:00')
    await userEvent.type(screen.getByLabelText('Course or purpose'), 'Databases')
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }))
    expect(await screen.findByText('The end time must be after the start time.')).toBeInTheDocument()
  })

  it('refuses a booking longer than four hours', async () => {
    renderForm()
    setTimes('08:00', '13:00')
    await userEvent.type(screen.getByLabelText('Course or purpose'), 'Databases')
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }))
    expect(await screen.findByText('A booking lasts at most 4 hours.')).toBeInTheDocument()
  })

  it('refuses a booking shorter than thirty minutes', async () => {
    renderForm()
    setTimes('10:00', '10:15')
    await userEvent.type(screen.getByLabelText('Course or purpose'), 'Databases')
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }))
    expect(await screen.findByText('A booking lasts at least 30 minutes.')).toBeInTheDocument()
  })

  it('submits a single booking with ISO instants and shows the confirmation', async () => {
    const create = vi.spyOn(bookingsApi, 'createBooking').mockResolvedValue(makeBooking())
    renderForm()
    setTimes('10:00', '12:00')
    await userEvent.type(screen.getByLabelText('Course or purpose'), '  Software Engineering ')
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }))

    expect(await screen.findByText('Your booking is confirmed.')).toBeInTheDocument()
    expect(create).toHaveBeenCalledWith({
      roomId: 1,
      startTime: toInstant(tomorrow, '10:00'),
      endTime: toInstant(tomorrow, '12:00'),
      purpose: 'Software Engineering',
    })
  })

  it('creates a weekly series and lists the skipped dates', async () => {
    const created = [makeBooking({ id: 1, seriesId: 's1' }), makeBooking({ id: 2, seriesId: 's1' })]
    const skipped = [{ startTime: makeBooking().startTime, endTime: makeBooking().endTime, reason: 'BOOKING_CONFLICT' }]
    const recurring = vi
      .spyOn(bookingsApi, 'createRecurringBooking')
      .mockResolvedValue({ seriesId: 's1', created, skipped })
    renderForm()
    await userEvent.type(screen.getByLabelText('Course or purpose'), 'Databases')
    await userEvent.click(screen.getByLabelText('Repeat every week'))
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }))

    expect(await screen.findByText('Your series is confirmed. Bookings created:')).toBeInTheDocument()
    expect(screen.getByText('These dates were skipped because the room is already booked:')).toBeInTheDocument()
    expect(recurring).toHaveBeenCalledWith(expect.objectContaining({ roomId: 1, weeks: 4 }))
  })

  it('refuses a number of weeks outside 1 to 8', async () => {
    renderForm()
    await userEvent.type(screen.getByLabelText('Course or purpose'), 'Databases')
    await userEvent.click(screen.getByLabelText('Repeat every week'))
    fireEvent.change(screen.getByLabelText('Number of weeks'), { target: { value: '12' } })
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }))
    expect(await screen.findByText('Choose between 1 and 8 weeks.')).toBeInTheDocument()
  })

  it('explains a booking conflict', async () => {
    vi.spyOn(bookingsApi, 'createBooking').mockRejectedValue(apiFailure(409, 'BOOKING_CONFLICT'))
    renderForm()
    await userEvent.type(screen.getByLabelText('Course or purpose'), 'Databases')
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('already booked for this slot')
  })

  it('lets the user start a new booking after a success', async () => {
    vi.spyOn(bookingsApi, 'createBooking').mockResolvedValue(makeBooking())
    renderForm()
    await userEvent.type(screen.getByLabelText('Course or purpose'), 'Databases')
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }))
    await screen.findByText('Your booking is confirmed.')

    await userEvent.click(screen.getByRole('button', { name: 'Make another booking' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Confirm booking' })).toBeInTheDocument())
  })
})
