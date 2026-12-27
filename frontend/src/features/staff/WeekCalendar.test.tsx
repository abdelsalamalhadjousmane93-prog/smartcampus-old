import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { toInstant } from '../../lib/dates'
import { renderWithProviders } from '../../test/renderWithProviders'
import type { ScheduleEntry } from '../../types/booking'
import { WeekCalendar } from './WeekCalendar'

const monday = new Date(2026, 11, 21)

const entries: ScheduleEntry[] = [
  {
    id: 1,
    startTime: toInstant('2026-12-22', '10:00'),
    endTime: toInstant('2026-12-22', '12:00'),
    purpose: 'Databases - lecture',
    bookerName: 'Staff Demo',
    bookerEmail: 'staff@usms.ac.ma',
    mine: true,
  },
  {
    id: 2,
    startTime: toInstant('2026-12-24', '14:00'),
    endTime: toInstant('2026-12-24', '16:00'),
    purpose: 'DevOps - lecture',
    bookerName: 'Admin SmartCampus',
    bookerEmail: 'admin@usms.ac.ma',
    mine: false,
  },
]

describe('WeekCalendar', () => {
  it('shows the purpose and the booker of every booking', () => {
    renderWithProviders(<WeekCalendar weekStart={monday} entries={entries} />)

    expect(screen.getAllByText('Databases - lecture').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Staff Demo').length).toBeGreaterThan(0)
    expect(screen.getAllByText('DevOps - lecture').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Admin SmartCampus').length).toBeGreaterThan(0)
  })

  it('explains the colours with a legend', () => {
    renderWithProviders(<WeekCalendar weekStart={monday} entries={[]} />)

    expect(screen.getByText('Your bookings')).toBeInTheDocument()
    expect(screen.getByText('Other bookings')).toBeInTheDocument()
  })

  it('renders the seven days of the week', () => {
    renderWithProviders(<WeekCalendar weekStart={monday} entries={[]} />)

    expect(screen.getAllByRole('region').length).toBe(7)
  })
})
