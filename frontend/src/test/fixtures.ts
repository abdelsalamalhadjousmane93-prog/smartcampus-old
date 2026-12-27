import { AxiosError } from 'axios'
import { saveSession } from '../lib/authStorage'
import type { Role } from '../types/api'
import type { Availability, Booking, PageResponse, Room } from '../types/booking'

export function makeRoom(overrides: Partial<Room> = {}): Room {
  return {
    id: 1,
    name: 'Amphitheater 1',
    building: 'Main Hall',
    floor: 0,
    capacity: 200,
    type: 'AMPHITHEATER',
    description: null,
    active: true,
    equipment: ['Projector', 'Microphone'],
    ...overrides,
  }
}

export function makeBooking(overrides: Partial<Booking> = {}): Booking {
  const start = new Date()
  start.setDate(start.getDate() + 3)
  start.setHours(10, 0, 0, 0)
  const end = new Date(start)
  end.setHours(12)
  return {
    id: 1,
    roomId: 1,
    roomName: 'Amphitheater 1',
    building: 'Main Hall',
    userId: 2,
    bookerName: 'Staff Demo',
    startTime: start.toISOString(),
    endTime: end.toISOString(),
    purpose: 'Databases - lecture',
    status: 'CONFIRMED',
    cancelReason: null,
    seriesId: null,
    createdAt: new Date().toISOString(),
    ...overrides,
  }
}

export function pageOf<T>(content: T[], overrides: Partial<PageResponse<T>> = {}): PageResponse<T> {
  return { content, page: 0, size: 10, totalElements: content.length, totalPages: 1, ...overrides }
}

export function emptyAvailability(roomId = 1, date = '2026-12-22'): Availability {
  return { roomId, date, opensAt: '08:00', closesAt: '20:00', timeZone: 'Africa/Casablanca', busy: [] }
}

/** An Axios error shaped like a failed API response. */
export function apiFailure(status: number, code: string) {
  return new AxiosError('failure', 'ERR_BAD_REQUEST', undefined, undefined, {
    status,
    statusText: '',
    headers: {},
    config: { headers: {} } as never,
    data: { status, code, message: 'x', path: '/api/x', timestamp: '', fieldErrors: [] },
  })
}

export function signInAs(role: Role) {
  saveSession({
    token: 'jwt',
    expiresAt: Date.now() + 60_000,
    user: { id: 2, firstName: 'Staff', lastName: 'Demo', email: 'staff@usms.ac.ma', role, active: true },
  })
}
