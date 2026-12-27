import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import * as adminApi from '../../api/adminApi'
import type { Occupancy, Overview } from '../../types/admin'
import { pageOf, signInAs } from '../../test/fixtures'
import { renderWithProviders } from '../../test/renderWithProviders'
import AdminDashboardPage from './AdminDashboardPage'

const overview: Overview = {
  rooms: { total: 12, active: 11, inactive: 1 },
  users: { total: 40, byRole: { STUDENT: 30, STAFF: 8, ADMIN: 2 }, deactivated: 3, locked: 1 },
  bookings: { today: 5, next7Days: 21, upcoming: 34, created30d: 100, cancelled30d: 12, cancellationRate30d: 0.12 },
  security: { failedLogins24h: 4, lockouts24h: 1 },
}

const occupancy: Occupancy = {
  from: '2026-12-14',
  to: '2026-12-27',
  days: 14,
  openHoursPerDay: 12,
  overallRate: 0.35,
  bookedHours: 50,
  bookings: 20,
  cancelledBookings: 2,
  byRoom: [],
  topRooms: [{ roomId: 1, name: 'Amphitheater 1', building: 'Main Hall', type: 'AMPHITHEATER', capacity: 200, bookings: 9, bookedHours: 18, rate: 0.5 }],
  byBuilding: [],
  byType: [],
  daily: [{ date: '2026-12-26', bookings: 2, bookedHours: 4, rate: 0.2 }, { date: '2026-12-27', bookings: 3, bookedHours: 6, rate: 0.3 }],
  byHour: [{ hour: 9, bookedHours: 3 }, { hour: 10, bookedHours: 5 }],
  heatmap: [{ weekday: 1, hour: 9, bookedHours: 3 }],
}

describe('AdminDashboardPage', () => {
  it('shows the key figures, the charts and the latest security events', async () => {
    signInAs('ADMIN')
    vi.spyOn(adminApi, 'fetchOverview').mockResolvedValue(overview)
    vi.spyOn(adminApi, 'fetchOccupancy').mockResolvedValue(occupancy)
    vi.spyOn(adminApi, 'fetchSecurityEvents').mockResolvedValue(
      pageOf([{ id: 1, userEmail: 'omar@usms.ac.ma', type: 'ACCOUNT_LOCKED', message: 'locked', createdAt: new Date().toISOString() }]),
    )
    renderWithProviders(<AdminDashboardPage />)

    expect(await screen.findByText('11 / 12')).toBeInTheDocument()
    expect(screen.getByText('Active rooms')).toBeInTheDocument()
    expect(await screen.findByText('35%')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Daily occupancy rate' })).toBeInTheDocument()
    expect(screen.getByText('Top 5 most booked rooms')).toBeInTheDocument()
    expect(screen.getByText('9 bookings')).toBeInTheDocument()
    expect(await screen.findByText('omar@usms.ac.ma')).toBeInTheDocument()
    expect(screen.getByText('Account locked')).toBeInTheDocument()
  })
})
