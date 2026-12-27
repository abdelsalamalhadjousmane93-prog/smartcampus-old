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

// ---- administrator space fixtures
export function makeAdminRoom(overrides: Partial<import('../types/admin').AdminRoom> = {}): import('../types/admin').AdminRoom {
  return {
    id: 1,
    name: 'Amphitheater 1',
    building: 'Main Hall',
    floor: 0,
    capacity: 200,
    type: 'AMPHITHEATER',
    description: null,
    active: true,
    equipment: [{ id: 1, name: 'Projector' }],
    upcomingBookings: 0,
    ...overrides,
  }
}

export function makeAdminUser(overrides: Partial<import('../types/admin').AdminUser> = {}): import('../types/admin').AdminUser {
  return {
    id: 5,
    firstName: 'Sara',
    lastName: 'Benali',
    email: 'sara@usms.ac.ma',
    role: 'STUDENT',
    active: true,
    locked: false,
    failedAttempts: 0,
    createdAt: new Date().toISOString(),
    ...overrides,
  }
}

export function makeAdminBooking(overrides: Partial<import('../types/admin').AdminBooking> = {}): import('../types/admin').AdminBooking {
  const base = makeBooking()
  return {
    id: base.id,
    roomId: base.roomId,
    roomName: base.roomName,
    building: base.building,
    userId: base.userId,
    bookerName: base.bookerName,
    bookerEmail: 'staff@usms.ac.ma',
    bookerRole: 'STAFF',
    startTime: base.startTime,
    endTime: base.endTime,
    purpose: base.purpose,
    status: 'CONFIRMED',
    cancelReason: null,
    createdAt: base.createdAt,
    ...overrides,
  }
}

// ---- student space fixtures
export function makeSummary(overrides: Partial<import('../types/me').MySummary> = {}): import('../types/me').MySummary {
  return {
    role: 'STUDENT',
    upcomingBookings: 1,
    maxActiveBookings: 3,
    remainingBookings: 2,
    nextBookings: [makeBooking({ id: 11, roomName: 'Study Room 1', purpose: 'Revision' })],
    bookingsThisMonth: 4,
    hoursThisMonth: 7.5,
    rules: {
      allowedTypes: ['STUDY_ROOM', 'LAB'],
      minDurationMinutes: 30,
      maxDurationMinutes: 120,
      opensAt: '08:00',
      closesAt: '20:00',
      maxAdvanceDays: 14,
      cancelDeadlineHours: 1,
    },
    ...overrides,
  }
}

export function makeFreeRoom(overrides: Partial<import('../types/me').FreeRoom> = {}): import('../types/me').FreeRoom {
  const until = new Date()
  until.setHours(until.getHours() + 3)
  return {
    room: makeRoom({ id: 5, name: 'Study Room 1', type: 'STUDY_ROOM', capacity: 8, equipment: [] }),
    freeUntil: until.toISOString(),
    freeMinutes: 180,
    ...overrides,
  }
}
